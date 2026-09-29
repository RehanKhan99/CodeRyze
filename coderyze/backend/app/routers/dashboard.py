from datetime import datetime, timezone
from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.dependencies import get_current_user
from app.models import Problem, ProblemStatus, Submission, User, UserProblemStatus
from app.schemas import DashboardActivity, DashboardProblem, DashboardResponse


router = APIRouter(prefix="/dashboard", tags=["dashboard"])
DatabaseSession = Annotated[AsyncSession, Depends(get_db)]
CurrentUser = Annotated[User, Depends(get_current_user)]


@router.get("", response_model=DashboardResponse)
async def get_dashboard(db: DatabaseSession, current_user: CurrentUser) -> DashboardResponse:
    solved_count = await db.scalar(
        select(func.count()).select_from(UserProblemStatus).where(
            UserProblemStatus.user_id == current_user.id,
            UserProblemStatus.status == ProblemStatus.SOLVED,
        )
    ) or 0
    total_problems = await db.scalar(
        select(func.count()).select_from(Problem).where(Problem.is_published.is_(True))
    ) or 0
    accepted_submissions = await db.scalar(
        select(func.count()).select_from(Submission).where(
            Submission.user_id == current_user.id,
            Submission.verdict == "Accepted",
        )
    ) or 0

    solved_ids = select(UserProblemStatus.problem_id).where(
        UserProblemStatus.user_id == current_user.id,
        UserProblemStatus.status == ProblemStatus.SOLVED,
    )
    recommendations = (await db.execute(
        select(Problem).where(
            Problem.is_published.is_(True),
            Problem.id.not_in(solved_ids),
        ).order_by(Problem.id).limit(4)
    )).scalars().all()
    recent = (await db.execute(
        select(Submission, Problem.title)
        .join(Problem, Problem.id == Submission.problem_id)
        .where(Submission.user_id == current_user.id)
        .order_by(Submission.created_at.desc())
        .limit(5)
    )).all()

    now = datetime.now(timezone.utc)
    activities = [
        DashboardActivity(
            type="solved" if submission.verdict == "Accepted" else "attempted",
            problem=title,
            time=f"{max(0, int((now - submission.created_at).total_seconds() // 3600))} hours ago",
        )
        for submission, title in recent
    ]

    return DashboardResponse(
        user=current_user,
        streak=0,
        problems_solved=solved_count,
        total_problems=total_problems,
        score=accepted_submissions * 100,
        current_level="Beginner" if solved_count < 10 else "Intermediate",
        xp=accepted_submissions * 100,
        xp_to_next=max(1000, (accepted_submissions + 1) * 1000),
        recommended_problems=[
            DashboardProblem(
                id=problem.id,
                slug=problem.slug,
                title=problem.title,
                difficulty=problem.difficulty,
                topic=problem.topic,
                acceptance_rate=0,
            )
            for problem in recommendations
        ],
        recent_activity=activities,
    )