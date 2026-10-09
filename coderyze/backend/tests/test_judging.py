import pytest

from app.services import judging
from app.services.judge0 import Judge0Error


def judge_result(
    token: str,
    status_id: int = 3,
    stdout: str = "expected",
    *,
    stderr: str = "",
    compile_output: str = "",
    time: str | None = "0.01",
    memory: int | None = 64,
) -> dict:
    return {
        "token": token,
        "status": {"id": status_id, "description": "Accepted"},
        "stdout": stdout,
        "stderr": stderr,
        "compile_output": compile_output,
        "time": time,
        "memory": memory,
    }


@pytest.mark.asyncio
async def test_compile_error_on_first_test_stops_after_single_submission(monkeypatch):
    calls = []

    async def create_batch(items):
        calls.append(items)
        return ["compile-token"]

    async def poll(tokens):
        return [judge_result(tokens[0], 6, compile_output="compiler details")]

    monkeypatch.setattr(judging.judge0_service, "create_batch", create_batch)
    monkeypatch.setattr(judging, "wait_for_results", poll)

    outcome = await judging.judge_submission(
        "python", "bad code", [{"input": "hidden input", "expected_output": "hidden output"}] * 8, 2000, 128000
    )

    assert outcome.verdict == "Compilation Error"
    assert outcome.failed_test_index == 0
    assert outcome.error_message == "compiler details"
    assert [len(batch) for batch in calls] == [1]


@pytest.mark.asyncio
async def test_runtime_error_on_second_test_stops_before_later_chunks(monkeypatch):
    calls = []
    results_by_token = {}
    batch_number = 0

    async def create_batch(items):
        nonlocal batch_number
        batch_number += 1
        calls.append(items)
        tokens = [f"token-{batch_number}-{index}" for index in range(len(items))]
        for index, token in enumerate(tokens):
            results_by_token[token] = (
                judge_result(token, stdout="expected")
                if batch_number == 1 or index > 0
                else judge_result(token, 7, stderr="boom")
            )
        return tokens

    async def poll(tokens):
        return [results_by_token[token] for token in reversed(tokens)]

    monkeypatch.setattr(judging.judge0_service, "create_batch", create_batch)
    monkeypatch.setattr(judging, "wait_for_results", poll)

    tests = [{"input": str(index), "expected_output": "expected"} for index in range(30)]
    outcome = await judging.judge_submission("python", "code", tests, 2000, 128000)

    assert outcome.verdict == "Runtime Error"
    assert outcome.failed_test_index == 1
    assert outcome.passed_count == 1
    assert [len(batch) for batch in calls] == [1, 4]
    assert outcome.error_message == "Test 2: boom"


@pytest.mark.asyncio
async def test_all_tests_pass_across_chunks(monkeypatch):
    calls = []

    async def create_batch(items):
        calls.append(items)
        return [f"token-{len(calls)}-{index}" for index in range(len(items))]

    async def poll(tokens):
        return [judge_result(token, time=None if index == 0 else "0.01", memory=None if index == 0 else 64)
                for index, token in enumerate(tokens)]

    monkeypatch.setattr(judging.judge0_service, "create_batch", create_batch)
    monkeypatch.setattr(judging, "wait_for_results", poll)

    tests = [{"input": str(index), "expected_output": "expected"} for index in range(5)]
    outcome = await judging.judge_submission("python", "code", tests, 2000, 128000)

    assert [len(batch) for batch in calls] == [1, 4]
    assert outcome.verdict == "Accepted"
    assert outcome.passed_count == outcome.total_count == 5
    assert outcome.runtime_ms == 10
    assert outcome.memory_kb == 64


@pytest.mark.asyncio
async def test_wrong_answer_has_no_hidden_case_details(monkeypatch):
    async def create_batch(items):
        return ["wrong-token"]

    async def poll(tokens):
        return [judge_result(tokens[0], stdout="not expected")]

    monkeypatch.setattr(judging.judge0_service, "create_batch", create_batch)
    monkeypatch.setattr(judging, "wait_for_results", poll)

    outcome = await judging.judge_submission(
        "python",
        "code",
        [{"input": "SECRET_HIDDEN_INPUT", "expected_output": "SECRET_EXPECTED_OUTPUT"}],
        2000,
        128000,
    )

    assert outcome.verdict == "Wrong Answer"
    assert outcome.error_message is None
    assert "SECRET_HIDDEN_INPUT" not in repr(outcome)
    assert "SECRET_EXPECTED_OUTPUT" not in repr(outcome)


@pytest.mark.asyncio
async def test_judge0_internal_status_raises(monkeypatch):
    async def create_batch(items):
        return ["internal-token"]

    async def poll(tokens):
        return [judge_result(tokens[0], 13)]

    monkeypatch.setattr(judging.judge0_service, "create_batch", create_batch)
    monkeypatch.setattr(judging, "wait_for_results", poll)

    with pytest.raises(Judge0Error):
        await judging.judge_submission(
            "python", "code", [{"input": "secret", "expected_output": "secret"}], 2000, 128000
        )