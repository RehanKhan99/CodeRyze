import base64
from collections.abc import Mapping, Sequence
from typing import Any

import httpx

from app.config import settings


LANGUAGE_IDS = {"cpp": 54, "java": 62, "python": 71}


class Judge0Error(Exception):
    """Base exception for Judge0 client errors."""


class Judge0UnavailableError(Judge0Error):
    """Raised when Judge0 cannot be reached."""


class Judge0Service:
    def __init__(
        self,
        client: httpx.AsyncClient | None = None,
        *,
        timeout: httpx.Timeout | float = httpx.Timeout(15.0, connect=5.0),
    ) -> None:
        self.base_url = settings.judge0_url.rstrip("/")
        self.api_key = settings.judge0_api_key
        self.client = client
        self.timeout = timeout

    @property
    def headers(self) -> dict[str, str]:
        if self.api_key:
            return {"X-RapidAPI-Key": self.api_key}
        return {}

    async def create_batch(self, items: Sequence[Mapping[str, Any]]) -> list[str]:
        """Submit source files to Judge0 and return their submission tokens."""
        submissions = [self._submission_payload(item) for item in items]
        response = await self._request(
            "POST",
            "/submissions/batch",
            params={"base64_encoded": "true"},
            json={"submissions": submissions},
        )

        payload = response.json()
        return [submission["token"] for submission in payload]

    async def get_batch(self, tokens: Sequence[str]) -> list[dict[str, Any]]:
        """Fetch and decode the results for a batch of Judge0 tokens."""
        response = await self._request(
            "GET",
            "/submissions/batch",
            params={
                "tokens": ",".join(tokens),
                "base64_encoded": "true",
                "fields": "token,status,stdout,stderr,compile_output,time,memory",
            },
        )

        payload = response.json()
        return [self._decode_result(result) for result in payload.get("submissions", [])]

    def _submission_payload(self, item: Mapping[str, Any]) -> dict[str, Any]:
        language_id = item.get("language_id")
        if language_id is None:
            language = item.get("language")
            if language not in LANGUAGE_IDS:
                raise ValueError("Each Judge0 item needs a valid language_id or language")
            language_id = LANGUAGE_IDS[language]

        return {
            "source_code": self._encode(item["source_code"]),
            "stdin": self._encode(item.get("stdin", "")),
            "language_id": language_id,
            "cpu_time_limit": item.get("cpu_time_limit", 2),
            "memory_limit": item.get("memory_limit", 128000),
        }

    async def _request(self, method: str, path: str, **kwargs: Any) -> httpx.Response:
        kwargs.setdefault("headers", self.headers)
        kwargs.setdefault("timeout", self.timeout)
        url = f"{self.base_url}{path}"

        try:
            if self.client is not None:
                response = await self.client.request(method, url, **kwargs)
            else:
                async with httpx.AsyncClient(timeout=self.timeout) as client:
                    response = await client.request(method, url, **kwargs)
            response.raise_for_status()
            return response
        except (httpx.TimeoutException, httpx.NetworkError) as error:
            raise Judge0UnavailableError(
                f"Judge0 is unreachable at {self.base_url}: {error}"
            ) from error
        except httpx.HTTPStatusError as error:
            response_detail = error.response.text[:500]
            raise Judge0Error(
                f"Judge0 returned HTTP {error.response.status_code} for {method} {path}: "
                f"{response_detail}"
            ) from error

    @staticmethod
    def _encode(value: str) -> str:
        return base64.b64encode(value.encode("utf-8")).decode("ascii")

    @staticmethod
    def _decode(value: str | None) -> str:
        if not value:
            return ""
        return base64.b64decode(value).decode("utf-8", errors="replace")

    @classmethod
    def _decode_result(cls, result: Mapping[str, Any]) -> dict[str, Any]:
        decoded = dict(result)
        for field in ("stdout", "stderr", "compile_output"):
            decoded[field] = cls._decode(result.get(field))
        return decoded


judge0_service = Judge0Service()