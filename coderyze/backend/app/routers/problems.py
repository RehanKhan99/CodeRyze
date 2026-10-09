import asyncio
import logging
import time
from typing import Annotated, Any

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Query, Request, status
from sqlalchemy import Float, case, cast, func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.database import get_db
from app.dependencies import get_current_user, user_rate_limit_key
from app.models import Difficulty, Problem, Submission, User
from app.schemas import (
	ExampleResponse,
	ProblemDetail,
	ProblemListResponse,
	ProblemSummary,
	RunCaseResult,
	RunRequest,
	RunResponse,
	SampleTestCaseResponse,
	SubmissionCreated,
	SubmissionHistoryResponse,
	SubmissionRequest,
)
from app.services.judge0 import Judge0Error, Judge0Service, judge0_service
from app.routers.submissions import process_submission
from app.rate_limit import limiter


router = APIRouter(prefix="/problems", tags=["problems"])
logger = logging.getLogger(__name__)

DatabaseSession = Annotated[AsyncSession, Depends(get_db)]
CurrentUser = Annotated[User, Depends(get_current_user)]


def _is_finished(result: dict[str, Any]) -> bool:

	status = result.get("status")
	return isinstance(status, dict) and status.get("id", 0) > 2


def _status_description(result: dict[str, Any]) -> str:
	status = result.get("status")
	if isinstance(status, dict):
		return str(status.get("description", "Unknown"))
	return str(status or "Unknown")


def _status_id(result: dict[str, Any]) -> int | None:
	status = result.get("status")
	return status.get("id") if isinstance(status, dict) else None


def _matches_expected(stdout: str, expected_output: str, result: dict[str, Any]) -> bool:
	return _status_description(result) == "Accepted" and stdout.strip() == expected_output.strip()


async def _poll_batch(service: Judge0Service, tokens: list[str]) -> dict[str, dict[str, Any]]:
	results: dict[str, dict[str, Any]] = {}
	deadline = time.monotonic() + 10

	while time.monotonic() < deadline:
		batch = await service.get_batch(tokens)
		results.update({result["token"]: result for result in batch if result.get("token")})
		if len(results) == len(tokens) and all(_is_finished(result) for result in results.values()):
			break

		remaining = deadline - time.monotonic()
		if remaining > 0:
			await asyncio.sleep(min(0.25, remaining))

	return results


@router.get("", response_model=ProblemListResponse)
async def list_problems(
	db: DatabaseSession,
	search: str | None = None,
	difficulty: Difficulty | None = None,
	topic: str | None = None,
	page: int = Query(default=1, ge=1),
	page_size: int = Query(default=20, ge=1, le=100),
) -> ProblemListResponse:
	filters = [Problem.is_published.is_(True)]
	if search:
		search_pattern = f"%{search}%"
		filters.append(or_(Problem.title.ilike(search_pattern), Problem.slug.ilike(search_pattern)))
	if difficulty:
		filters.append(Problem.difficulty == difficulty)
	if topic:
		filters.append(Problem.topic == topic)

	total = await db.scalar(select(func.count(Problem.id)).where(*filters)) or 0
	accepted_count = func.sum(case((Submission.verdict == "Accepted", 1), else_=0))
	acceptance_rate = func.coalesce(
		cast(accepted_count, Float) / func.nullif(cast(func.count(Submission.id), Float), 0),
		0.0,
	).label("acceptance_rate")

	statement = (
		select(Problem, acceptance_rate)
		.outerjoin(Submission, Submission.problem_id == Problem.id)
		.where(*filters)
		.group_by(Problem.id)
		.order_by(Problem.id)
		.offset((page - 1) * page_size)
		.limit(page_size)
	)
	rows = (await db.execute(statement)).all()

	return ProblemListResponse(
		items=[
			ProblemSummary(
				id=problem.id,
				slug=problem.slug,
				title=problem.title,
				difficulty=problem.difficulty,
				topic=problem.topic,
				acceptance_rate=float(rate),
			)
			for problem, rate in rows
		],
		total=total,
	)


@router.get("/{slug}", response_model=ProblemDetail)
async def get_problem(slug: str, db: DatabaseSession) -> ProblemDetail:
	statement = (
		select(Problem)
		.options(
			selectinload(Problem.examples),
			selectinload(Problem.test_cases),
			selectinload(Problem.code_templates),
		)
		.where(Problem.slug == slug, Problem.is_published.is_(True))
	)
	problem = (await db.execute(statement)).scalar_one_or_none()
	if problem is None:
		raise HTTPException(status_code=404, detail="Problem not found")

	return ProblemDetail(
		id=problem.id,
		slug=problem.slug,
		title=problem.title,
		difficulty=problem.difficulty,
		topic=problem.topic,
		description=problem.description,
		constraints=problem.constraints,
		hints=problem.hints,
		examples=[ExampleResponse.model_validate(example) for example in problem.examples],
		test_cases=[
			SampleTestCaseResponse.model_validate(test_case)
			for test_case in problem.test_cases
			if test_case.is_sample
		],
		templates={template.language: template.starter_code for template in problem.code_templates},
	)


@router.get("/{slug}/submissions", response_model=list[SubmissionHistoryResponse])
async def get_problem_submissions(
	slug: str,
	db: DatabaseSession,
	current_user: CurrentUser,
) -> list[SubmissionHistoryResponse]:
	problem = await db.scalar(select(Problem).where(Problem.slug == slug, Problem.is_published.is_(True)))
	if problem is None:
		raise HTTPException(status_code=404, detail="Problem not found")
	submissions = (await db.execute(
		select(Submission).where(
			Submission.problem_id == problem.id,
			Submission.user_id == current_user.id,
		).order_by(Submission.created_at.desc())
	)).scalars().all()
	return [SubmissionHistoryResponse.model_validate(submission) for submission in submissions]


@router.post("/{slug}/run", response_model=RunResponse)
@limiter.limit("10/minute", key_func=user_rate_limit_key)
async def run_problem(
	request: Request,
	slug: str,
	body: RunRequest,
	db: DatabaseSession,
	current_user: CurrentUser,
) -> RunResponse:
	statement = (
		select(Problem)
		.options(selectinload(Problem.test_cases))
		.where(Problem.slug == slug, Problem.is_published.is_(True))
	)
	problem = (await db.execute(statement)).scalar_one_or_none()
	if problem is None:
		raise HTTPException(status_code=404, detail="Problem not found")

	if body.stdin is not None:
		cases = [{"stdin": body.stdin, "expected_output": None}]
	else:
		cases = [
			{"stdin": test_case.input, "expected_output": test_case.expected_output}
			for test_case in problem.test_cases
			if test_case.is_sample
		]

	if not cases:
		return RunResponse(results=[])

	def make_item(case: dict[str, Any]) -> dict[str, Any]:
		return {
			"language": body.language.value,
			"source_code": body.code,
			"stdin": case["stdin"],
			"cpu_time_limit": problem.time_limit_ms / 1000,
			"memory_limit": problem.memory_limit_kb,
		}

	def make_result(case: dict[str, Any], result: dict[str, Any]) -> RunCaseResult:
		stdout = result.get("stdout", "")
		expected_output = case["expected_output"]
		return RunCaseResult(
			status=_status_description(result) if result else "Execution timed out",
			stdout=stdout,
			stderr=result.get("stderr", ""),
			compile_output=result.get("compile_output", ""),
			time=result.get("time"),
			memory=result.get("memory"),
			expected_output=expected_output,
			passed=(
				_matches_expected(stdout, expected_output, result)
				if expected_output is not None
				else None
			),
		)

	try:
		first_tokens = await judge0_service.create_batch([make_item(cases[0])])
		first_results_by_token = await _poll_batch(judge0_service, first_tokens)
		first_judge_result = first_results_by_token.get(first_tokens[0], {})
		first_result = make_result(cases[0], first_judge_result)
		if _status_id(first_judge_result) == 6:
			return RunResponse(results=[first_result])

		results = [first_result]
		remaining_cases = cases[1:]
		if remaining_cases:
			tokens = await judge0_service.create_batch([make_item(case) for case in remaining_cases])
			results_by_token = await _poll_batch(judge0_service, tokens)
			results.extend(
				make_result(case, results_by_token.get(token, {}))
				for case, token in zip(remaining_cases, tokens, strict=True)
			)
	except Judge0Error as error:
		raise HTTPException(status_code=502, detail=str(error)) from error
	return RunResponse(results=results)


@router.post("/{slug}/submit", response_model=SubmissionCreated, status_code=status.HTTP_200_OK)
@limiter.limit("10/minute", key_func=user_rate_limit_key)
async def create_submission(
	request: Request,
	slug: str,
	body: SubmissionRequest,
	background_tasks: BackgroundTasks,
	db: DatabaseSession,
	current_user: CurrentUser,
) -> SubmissionCreated:
	problem = await db.scalar(
		select(Problem).where(Problem.slug == slug, Problem.is_published.is_(True))
	)
	if problem is None:
		raise HTTPException(status_code=404, detail="Problem not found")

	submission = Submission(
		user_id=current_user.id,
		problem_id=problem.id,
		language=body.language.value,
		code=body.code,
	)
	db.add(submission)
	try:
		await db.commit()
		await db.refresh(submission)
	except Exception:
		logger.exception("Failed to create submission for problem %s", slug)
		try:
			await db.rollback()
		except Exception:
			logger.exception("Failed to rollback submission creation for problem %s", slug)
		raise HTTPException(status_code=500, detail="Unable to create submission") from None
	background_tasks.add_task(process_submission, submission.id)
	return SubmissionCreated(submission_id=submission.id)