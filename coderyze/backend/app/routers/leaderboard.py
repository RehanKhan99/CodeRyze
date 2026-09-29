from datetime import datetime, timedelta, timezone
from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models import ProblemStatus, Submission, User, UserProblemStatus
from app.schemas import LeaderboardEntry, LeaderboardResponse


router = APIRouter(prefix="/leaderboard", tags=["leaderboard"])
DatabaseSession = Annotated[AsyncSession, Depends(get_db)]


async def _entries(db: AsyncSession, since: datetime | None = None) -> list[LeaderboardEntry]:
    solved_count = func.count(func.distinct(UserProblemStatus.problem_id)).filter(
        UserProblemStatus.status == ProblemStatus.SOLVED
    )
    accepted_count = func.count(Submission.id).filter(Submission.verdict == "Accepted")
    statement = (
        select(User, solved_count.label("solved"), accepted_count.label("accepted"))
        .outerjoin(UserProblemStatus, UserProblemStatus.user_id == User.id)
        .outerjoin(Submission, Submission.user_id == User.id)
        .group_by(User.id)
        .order_by(solved_count.desc(), accepted_count.desc(), User.id)
        .limit(100)
    )
    if since is not None:
        statement = statement.where(Submission.created_at >= since)

    rows = (await db.execute(statement)).all()
    return [
        LeaderboardEntry(
            rank=index,
            name=user.name,
            college="-",
            solved=int(solved),
            score=int(accepted) * 100,
            streak=0,
            rating=int(accepted) * 100,
            change=0,
        )
        for index, (user, solved, accepted) in enumerate(rows, start=1)
    ]


@router.get("", response_model=LeaderboardResponse)
async def get_leaderboard(db: DatabaseSession) -> LeaderboardResponse:
    weekly = await _entries(db, datetime.now(timezone.utc) - timedelta(days=7))
    return LeaderboardResponse(global_entries=await _entries(db), weekly_entries=weekly)