import asyncio
import time
from datetime import datetime, timezone
from typing import Annotated, Any

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.database import AsyncSessionLocal, get_db
from app.dependencies import get_current_user
from app.models import Problem, ProblemStatus, Submission, User, UserProblemStatus
from app.schemas import SubmissionHistoryResponse, SubmissionResponse
from app.services.judge0 import Judge0Error, judge0_service
from app.services.submissions import compute_verdict


router = APIRouter(prefix="/submissions", tags=["submissions"])

DatabaseSession = Annotated[AsyncSession, Depends(get_db)]
CurrentUser = Annotated[User, Depends(get_current_user)]


async def _poll_submission(tokens: list[str]) -> list[dict[str, Any]]:
	deadline = time.monotonic() + 10
	results_by_token: dict[str, dict[str, Any]] = {}

	while time.monotonic() < deadline:
		results = await judge0_service.get_batch(tokens)
		results_by_token.update({result["token"]: result for result in results if result.get("token")})
		if len(results_by_token) == len(tokens) and all(
			isinstance(result.get("status"), dict) and result["status"].get("id", 0) > 2
			for result in results_by_token.values()
		):
			break
		await asyncio.sleep(min(0.25, max(0, deadline - time.monotonic())))

	return [results_by_token.get(token, {}) for token in tokens]


async def _update_status(
	session: AsyncSession,
	submission: Submission,
	verdict: str,
) -> None:
	status = await session.get(
		UserProblemStatus,
		{"user_id": submission.user_id, "problem_id": submission.problem_id},
	)
	if status is None:
		status = UserProblemStatus(
			user_id=submission.user_id,
			problem_id=submission.problem_id,
			status=ProblemStatus.SOLVED if verdict == "Accepted" else ProblemStatus.ATTEMPTED,
			solved_at=datetime.now(timezone.utc) if verdict == "Accepted" else None,
		)
		session.add(status)
	elif status.status != ProblemStatus.SOLVED and verdict == "Accepted":
		status.status = ProblemStatus.SOLVED
		status.solved_at = datetime.now(timezone.utc)


async def process_submission(submission_id: int) -> None:
	async with AsyncSessionLocal() as session:
		submission = await session.get(Submission, submission_id)
		if submission is None:
			return
		problem = await session.scalar(
			select(Problem)
			.options(selectinload(Problem.test_cases))
			.where(Problem.id == submission.problem_id)
		)
		if problem is None:
			return
		test_cases = list(problem.test_cases)
		language = submission.language
		code = submission.code
		time_limit_ms = problem.time_limit_ms
		memory_limit_kb = problem.memory_limit_kb

	items = [
		{
			"language": language,
			"source_code": code,
			"stdin": test_case.input,
			"cpu_time_limit": time_limit_ms / 1000,
			"memory_limit": memory_limit_kb,
		}
		for test_case in test_cases
	]

	try:
		tokens = await judge0_service.create_batch(items)
		results = await _poll_submission(tokens)
		summary = compute_verdict(
			results,
			[test_case.expected_output for test_case in test_cases],
		)
		verdict, passed_count, total_count, failed_index, runtime_ms, memory_kb = summary
	except Judge0Error:
		verdict = "Runtime Error"
		passed_count = 0
		total_count = len(test_cases)
		failed_index = 0 if test_cases else None
		runtime_ms = None
		memory_kb = None

	async with AsyncSessionLocal.begin() as session:
		submission = await session.get(Submission, submission_id)
		if submission is None:
			return
		submission.verdict = verdict
		submission.passed_count = passed_count
		submission.total_count = total_count
		submission.failed_test_index = failed_index
		submission.runtime_ms = runtime_ms
		submission.memory_kb = memory_kb
		await _update_status(session, submission, verdict)


@router.get("/{submission_id}", response_model=SubmissionResponse)
async def get_submission(
	submission_id: int,
	db: DatabaseSession,
	current_user: CurrentUser,
) -> SubmissionResponse:
	submission = await db.scalar(
		select(Submission).where(
			Submission.id == submission_id,
			Submission.user_id == current_user.id,
		)
	)
	if submission is None:
		raise HTTPException(status_code=404, detail="Submission not found")
	return SubmissionResponse.model_validate(submission)