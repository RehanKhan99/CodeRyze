from types import SimpleNamespace

import httpx
import pytest

from app.database import get_db
from app.dependencies import get_current_user
from app.main import app
from app.models import Problem, Submission, User, UserProblemStatus
from app.routers import submissions as submissions_router
from app.services.judge0 import Judge0Error
from app.services.judging import JudgeOutcome


class FakeDatabase:
    def __init__(self):
        self.problem = SimpleNamespace(
            id=23,
            time_limit_ms=2000,
            memory_limit_kb=128000,
            test_cases=[
                SimpleNamespace(input="input-one", expected_output="output-one"),
                SimpleNamespace(input="input-two", expected_output="output-two"),
            ],
        )
        self.submission = None

    def session(self):
        return FakeSession(self)

    def __call__(self):
        return self.session()

    def begin(self):
        return self.session()


class FakeSession:
    def __init__(self, database):
        self.database = database

    async def __aenter__(self):
        return self

    async def __aexit__(self, exc_type, exc_value, traceback):
        return False

    def begin(self):
        return self

    async def scalar(self, statement):
        return self.database.problem

    async def get(self, model, identity):
        if model is Submission:
            return self.database.submission
        if model is UserProblemStatus:
            return None
        return None

    def add(self, instance):
        if isinstance(instance, Submission):
            self.database.submission = instance

    async def commit(self):
        if self.database.submission is not None and self.database.submission.id is None:
            self.database.submission.id = 41

    async def refresh(self, instance):
        return None

    async def rollback(self):
        return None


async def post_submission(monkeypatch, judge_mock):
    database = FakeDatabase()
    user = User(id=7, name="Test User", email="test@example.com", password_hash="unused")

    async def override_db():
        yield database.session()

    app.dependency_overrides[get_db] = override_db
    app.dependency_overrides[get_current_user] = lambda: user
    monkeypatch.setattr(submissions_router, "AsyncSessionLocal", database)
    monkeypatch.setattr(submissions_router, "judge_submission", judge_mock)

    try:
        transport = httpx.ASGITransport(app=app)
        async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
            response = await client.post(
                "/api/problems/two-sum/submit",
                json={"language": "python", "code": "print('solution')"},
            )
        return response, database.submission
    finally:
        app.dependency_overrides.clear()


@pytest.mark.asyncio
async def test_submit_returns_id_and_processes_mocked_judging(monkeypatch):
    async def judge_mock(**kwargs):
        return JudgeOutcome(
            verdict="Accepted",
            passed_count=2,
            total_count=2,
            failed_test_index=None,
            runtime_ms=15,
            memory_kb=128,
            error_message=None,
        )

    response, submission = await post_submission(monkeypatch, judge_mock)

    assert response.status_code == 200
    assert response.json() == {"submission_id": 41}
    assert submission.verdict == "Accepted"
    assert submission.passed_count == 2


@pytest.mark.asyncio
async def test_judge0_error_is_saved_as_internal_error_not_pending(monkeypatch):
    async def judge_mock(**kwargs):
        raise Judge0Error("private Judge0 failure details")

    response, submission = await post_submission(monkeypatch, judge_mock)

    assert response.status_code == 200
    assert response.json() == {"submission_id": 41}
    assert submission.verdict == "Internal Error"
    assert submission.verdict != "Pending"
    assert submission.error_message == "The code execution service encountered an internal error."
    assert "private Judge0 failure details" not in response.text
