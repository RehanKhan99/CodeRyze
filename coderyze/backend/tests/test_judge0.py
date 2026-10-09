import asyncio
import base64

import httpx

from app.services.judge0 import Judge0Service


def test_create_batch_uses_judge0_submissions_envelope_and_returns_tokens():
    captured: list[httpx.Request] = []

    async def handler(request: httpx.Request) -> httpx.Response:
        captured.append(request)
        return httpx.Response(201, json=[{"token": "token-123"}])

    async def run_test() -> list[str]:
        async with httpx.AsyncClient(transport=httpx.MockTransport(handler)) as client:
            service = Judge0Service(client=client)
            return await service.create_batch([
                {
                    "language": "python",
                    "source_code": 'print("ok")',
                    "stdin": "input",
                    "cpu_time_limit": 2,
                    "memory_limit": 128000,
                }
            ])

    tokens = asyncio.run(run_test())

    assert tokens == ["token-123"]
    request = captured[0]
    assert request.url.path == "/submissions/batch"
    assert request.url.params["base64_encoded"] == "true"
    payload = httpx.Request(request.method, request.url, content=request.content).read()
    import json

    body = json.loads(payload)
    assert len(body["submissions"]) == 1
    submission = body["submissions"][0]
    assert submission["language_id"] == 71
    assert base64.b64decode(submission["source_code"]).decode() == 'print("ok")'
    assert base64.b64decode(submission["stdin"]).decode() == "input"