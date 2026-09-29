import asyncio
import json
from pathlib import Path
from typing import Any

from sqlalchemy import delete, select

from app.database import AsyncSessionLocal
from app.models import CodeTemplate, Difficulty, Example, Problem, TemplateLanguage, TestCase


PROBLEMS_DIR = Path(__file__).parent / "problems"


def load_problem_files() -> list[dict[str, Any]]:
    return [
        json.loads(path.read_text(encoding="utf-8"))
        for path in sorted(PROBLEMS_DIR.glob("*.json"))
    ]


async def seed_problem(session, data: dict[str, Any]) -> None:
    problem = await session.scalar(select(Problem).where(Problem.slug == data["slug"]))

    if problem is None:
        problem = Problem(slug=data["slug"])
        session.add(problem)

    problem.title = data["title"]
    problem.difficulty = Difficulty(data["difficulty"])
    problem.topic = data["topic"]
    problem.description = data["description"]
    problem.constraints = data.get("constraints", [])
    problem.hints = data.get("hints", [])
    problem.time_limit_ms = data.get("time_limit_ms", 2000)
    problem.memory_limit_kb = data.get("memory_limit_kb", 128000)
    problem.is_published = data.get("is_published", True)
    await session.flush()

    await session.execute(delete(Example).where(Example.problem_id == problem.id))
    await session.execute(delete(TestCase).where(TestCase.problem_id == problem.id))
    await session.execute(delete(CodeTemplate).where(CodeTemplate.problem_id == problem.id))

    session.add_all([
        Example(
            problem_id=problem.id,
            input=example["input"],
            output=example["output"],
            explanation=example.get("explanation"),
            order=index,
        )
        for index, example in enumerate(data.get("examples", []))
    ])
    session.add_all([
        TestCase(
            problem_id=problem.id,
            input=test_case["input"],
            expected_output=test_case["expected_output"],
            is_sample=test_case.get("is_sample", False),
            order=index,
        )
        for index, test_case in enumerate(data.get("test_cases", []))
    ])
    session.add_all([
        CodeTemplate(
            problem_id=problem.id,
            language=TemplateLanguage(language),
            starter_code=starter_code,
        )
        for language, starter_code in data.get("templates", {}).items()
    ])


async def seed() -> None:
    problem_files = load_problem_files()
    async with AsyncSessionLocal.begin() as session:
        for data in problem_files:
            await seed_problem(session, data)
    print(f"Seeded {len(problem_files)} problem(s).")


if __name__ == "__main__":
    asyncio.run(seed())
