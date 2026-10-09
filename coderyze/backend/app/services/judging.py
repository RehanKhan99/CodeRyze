import asyncio
import time
from dataclasses import dataclass
from typing import Any

from app.services.judge0 import Judge0Error, judge0_service
from app.services.submissions import normalize_output


@dataclass(frozen=True)
class JudgeOutcome:
    verdict: str
    passed_count: int
    total_count: int
    failed_test_index: int | None
    runtime_ms: int | None
    memory_kb: int | None
    error_message: str | None


async def wait_for_results(
    tokens: list[str],
    *,
    timeout: float = 20,
    poll_interval: float = 0.5,
) -> list[dict[str, Any]]:
    """Poll Judge0 until every token is terminal, returning results in token order."""
    deadline = time.monotonic() + timeout
    results_by_token: dict[str, dict[str, Any]] = {}

    while len(results_by_token) < len(tokens) or any(
        _status_id(results_by_token.get(token, {})) is None
        or _status_id(results_by_token[token]) <= 2
        for token in tokens
        if token in results_by_token
    ):
        remaining = deadline - time.monotonic()
        if remaining <= 0:
            raise Judge0Error("Timed out waiting for Judge0 submissions to finish")

        try:
            results = await asyncio.wait_for(
                judge0_service.get_batch(tokens), timeout=remaining
            )
        except asyncio.TimeoutError as error:
            raise Judge0Error("Timed out waiting for Judge0 submissions to finish") from error

        results_by_token.update(
            {result["token"]: result for result in results if result.get("token") in tokens}
        )
        if all(
            token in results_by_token
            and (_status_id(results_by_token[token]) or 0) > 2
            for token in tokens
        ):
            break

        remaining = deadline - time.monotonic()
        if remaining > 0:
            await asyncio.sleep(min(poll_interval, remaining))

    return [results_by_token[token] for token in tokens]


async def judge_submission(
    language: str,
    code: str,
    tests: list[Any],
    time_limit_ms: int,
    memory_limit_kb: int,
) -> JudgeOutcome:
    total_count = len(tests)
    passed_count = 0
    runtimes: list[int] = []
    memories: list[int] = []
    chunk_sizes = (1, 4, 10)
    test_offset = 0
    chunk_index = 0

    while test_offset < total_count:
        if chunk_index < len(chunk_sizes):
            chunk_size = chunk_sizes[chunk_index]
        else:
            chunk_size = total_count - test_offset
        chunk = tests[test_offset : test_offset + chunk_size]
        items = [
            {
                "language": language,
                "source_code": code,
                "stdin": _test_value(test, "input"),
                "cpu_time_limit": time_limit_ms / 1000,
                "memory_limit": memory_limit_kb,
            }
            for test in chunk
        ]

        tokens = await judge0_service.create_batch(items)
        polled_results = await wait_for_results(tokens)
        results_by_token = {
            result["token"]: result
            for result in polled_results
            if result.get("token") in tokens
        }
        if any(token not in results_by_token for token in tokens):
            raise Judge0Error("Judge0 did not return a result for every submission token")
        results = [results_by_token[token] for token in tokens]

        for local_index, result in enumerate(results):
            test_index = test_offset + local_index
            status_id = _status_id(result)
            status = result.get("status")
            status_description = (
                status.get("description", "Unknown") if isinstance(status, dict) else "Unknown"
            )

            runtime_ms = _runtime_ms(result.get("time"))
            if runtime_ms is not None:
                runtimes.append(runtime_ms)
            memory_kb = result.get("memory")
            if memory_kb is not None:
                memories.append(int(memory_kb))

            if status_id == 13:
                raise Judge0Error("Judge0 reported an internal error")

            verdict: str | None = None
            error_message: str | None = None
            if status_id == 6:
                verdict = "Compilation Error"
                error_message = result.get("compile_output") or "Compilation failed"
            elif status_id == 5:
                verdict = "Time Limit Exceeded"
                error_message = f"Time limit exceeded on test {test_index + 1}"
            elif status_id in {7, 8, 9, 10, 11, 12, 14}:
                verdict = "Runtime Error"
                details = result.get("stderr") or status_description
                error_message = f"Test {test_index + 1}: {details}"
            elif normalize_output(result.get("stdout", "")) != normalize_output(
                _test_value(chunk[local_index], "expected_output")
            ):
                verdict = "Wrong Answer"

            if verdict is not None:
                return JudgeOutcome(
                    verdict=verdict,
                    passed_count=passed_count,
                    total_count=total_count,
                    failed_test_index=test_index,
                    runtime_ms=max(runtimes) if runtimes else None,
                    memory_kb=max(memories) if memories else None,
                    error_message=error_message[:2000] if error_message is not None else None,
                )

            passed_count += 1

        test_offset += len(chunk)
        chunk_index += 1

    return JudgeOutcome(
        verdict="Accepted",
        passed_count=passed_count,
        total_count=total_count,
        failed_test_index=None,
        runtime_ms=max(runtimes) if runtimes else None,
        memory_kb=max(memories) if memories else None,
        error_message=None,
    )


def _test_value(test: Any, key: str) -> str:
    if isinstance(test, dict):
        return test[key]
    return getattr(test, key)


def _status_id(result: dict[str, Any]) -> int | None:
    status = result.get("status")
    if isinstance(status, dict):
        return status.get("id")
    return None


def _runtime_ms(value: Any) -> int | None:
    if value is None:
        return None
    try:
        return round(float(value) * 1000)
    except (TypeError, ValueError):
        return None