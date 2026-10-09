from app.services.submissions import compute_verdict, normalize_output


def result(status_id: int, stdout: str = "", time: str = "0.01", memory: int = 100) -> dict:
    return {
        "status": {"id": status_id, "description": "Accepted"},
        "stdout": stdout,
        "stderr": "",
        "compile_output": "",
        "time": time,
        "memory": memory,
    }


def test_normalize_output_removes_trailing_whitespace_only():
    assert normalize_output("  keep\t  \nsecond line  \n\n") == "  keep\nsecond line"


def test_compute_verdict_accepts_normalized_output_and_tracks_max_resources():
    verdict = compute_verdict(
        [result(3, "0 1   \n", "0.01", 100), result(3, "1 2\n", "0.25", 240)],
        ["0 1\n", "1 2"],
    )

    assert verdict == ("Accepted", 2, 2, None, 250, 240)


def test_compute_verdict_stops_at_first_wrong_answer():
    verdict = compute_verdict(
        [result(3, "0 1\n"), result(3, "wrong\n"), result(3, "1 2\n")],
        ["0 1", "1 2", "1 2"],
    )

    assert verdict[0:4] == ("Wrong Answer", 1, 3, 1)


def test_compute_verdict_maps_judge0_failure_statuses():
    expected = ["output"]
    assert compute_verdict([result(6)], expected)[0] == "Compilation Error"
    assert compute_verdict([result(5)], expected)[0] == "Time Limit Exceeded"
    assert compute_verdict([result(7)], expected)[0] == "Runtime Error"


def test_compute_verdict_ignores_missing_runtime_values():
    verdict = compute_verdict(
        [result(3, "ok", time=None), result(3, "ok", time="0.02")],
        ["ok", "ok"],
    )

    assert verdict[0] == "Accepted"
    assert verdict[4] == 20
