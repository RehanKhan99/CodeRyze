import logging
from datetime import datetime, timezone
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.database import AsyncSessionLocal, get_db
from app.dependencies import get_current_user
from app.models import Problem, ProblemStatus, Submission, User, UserProblemStatus
from app.schemas import SubmissionHistoryResponse, SubmissionResponse
from app.services.judge0 import Judge0Error
from app.services.judging import judge_submission


router = APIRouter(prefix="/submissions", tags=["submissions"])

DatabaseSession = Annotated[AsyncSession, Depends(get_db)]
CurrentUser = Annotated[User, Depends(get_current_user)]

logger = logging.getLogger(__name__)
INTERNAL_ERROR_MESSAGE = "The code execution service encountered an internal error."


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
	try:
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
				raise RuntimeError("Problem for submission was not found")
			test_cases = list(problem.test_cases)
			language = submission.language
			code = submission.code
			time_limit_ms = problem.time_limit_ms
			memory_limit_kb = problem.memory_limit_kb

		outcome = await judge_submission(
			language=language,
			code=code,
			tests=test_cases,
			time_limit_ms=time_limit_ms,
			memory_limit_kb=memory_limit_kb,
		)
		async with AsyncSessionLocal.begin() as session:
			submission = await session.get(Submission, submission_id)
			if submission is None:
				return
			submission.verdict = outcome.verdict
			submission.passed_count = outcome.passed_count
			submission.total_count = outcome.total_count
			submission.failed_test_index = outcome.failed_test_index
			submission.runtime_ms = outcome.runtime_ms
			submission.memory_kb = outcome.memory_kb
			submission.error_message = outcome.error_message
			await _update_status(session, submission, outcome.verdict)
	except Judge0Error:
		logger.exception("Judge0 failed while processing submission %s", submission_id)
		await _save_internal_error(submission_id)
	except Exception:
		logger.exception("Unexpected error while processing submission %s", submission_id)
		await _save_internal_error(submission_id)


async def _save_internal_error(submission_id: int) -> None:
	try:
		async with AsyncSessionLocal.begin() as session:
			submission = await session.get(Submission, submission_id)
			if submission is None:
				return
			submission.verdict = "Internal Error"
			submission.error_message = INTERNAL_ERROR_MESSAGE
	except Exception:
		logger.exception("Failed to persist internal error for submission %s", submission_id)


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