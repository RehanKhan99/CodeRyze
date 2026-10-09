from typing import Any


def normalize_output(value: str) -> str:
    """Remove trailing whitespace from every line and from the final output."""
    return "\n".join(line.rstrip() for line in value.splitlines()).rstrip()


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


def compute_verdict(
    results: list[dict[str, Any]], expected_outputs: list[str]
) -> tuple[str, int, int, int | None, int | None, int | None]:
    """Return verdict, passed count, total, failed index, max runtime, max memory."""
    passed_count = 0
    failed_test_index = None
    verdict = "Accepted"
    runtimes = [
        runtime
        for result in results
        if (runtime := _runtime_ms(result.get("time"))) is not None
    ]
    memories = [result.get("memory") for result in results if result.get("memory") is not None]

    for index, expected_output in enumerate(expected_outputs):
        result = results[index] if index < len(results) else {}
        status_id = _status_id(result)

        if status_id == 6:
            verdict = "Compilation Error"
        elif status_id == 5:
            verdict = "Time Limit Exceeded"
        elif status_id in {7, 8, 9, 10, 11, 12, 14}:
            verdict = "Runtime Error"
        elif status_id == 4 or normalize_output(result.get("stdout", "")) != normalize_output(expected_output):
            verdict = "Wrong Answer"
        else:
            passed_count += 1

        if verdict != "Accepted":
            failed_test_index = index
            break

    return (
        verdict,
        passed_count,
        len(expected_outputs),
        failed_test_index,
        max(runtimes, default=None),
        max(memories, default=None),
    )