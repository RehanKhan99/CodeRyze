from datetime import datetime
from enum import Enum
from typing import Any

from sqlalchemy import (
    JSON,
    Boolean,
    DateTime,
    Enum as SQLEnum,
    ForeignKey,
    Index,
    Integer,
    String,
    Text,
    UniqueConstraint,
    func,
)
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship


class Base(DeclarativeBase):
    pass


class Difficulty(str, Enum):
    EASY = "easy"
    MEDIUM = "medium"
    HARD = "hard"


class TemplateLanguage(str, Enum):
    CPP = "cpp"
    JAVA = "java"
    PYTHON = "python"


class ProblemStatus(str, Enum):
    ATTEMPTED = "attempted"
    SOLVED = "solved"


def enum_values(enum_class: type[Enum]) -> list[str]:
    return [member.value for member in enum_class]


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(255))
    email: Mapped[str] = mapped_column(String(320), unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(String(255))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    submissions: Mapped[list["Submission"]] = relationship(
        back_populates="user", cascade="all, delete-orphan"
    )
    problem_statuses: Mapped[list["UserProblemStatus"]] = relationship(
        back_populates="user", cascade="all, delete-orphan"
    )


class Problem(Base):
    __tablename__ = "problems"

    id: Mapped[int] = mapped_column(primary_key=True)
    slug: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    title: Mapped[str] = mapped_column(String(255))
    difficulty: Mapped[Difficulty] = mapped_column(
        SQLEnum(Difficulty, name="difficulty", values_callable=enum_values)
    )
    topic: Mapped[str] = mapped_column(String(255), index=True)
    description: Mapped[str] = mapped_column(Text)
    constraints: Mapped[list[Any]] = mapped_column(JSON, default=list)
    hints: Mapped[list[Any]] = mapped_column(JSON, default=list)
    time_limit_ms: Mapped[int] = mapped_column(Integer, default=2000, server_default="2000")
    memory_limit_kb: Mapped[int] = mapped_column(Integer, default=128000, server_default="128000")
    is_published: Mapped[bool] = mapped_column(Boolean, default=True, server_default="true")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    examples: Mapped[list["Example"]] = relationship(
        back_populates="problem", cascade="all, delete-orphan", order_by="Example.order"
    )
    test_cases: Mapped[list["TestCase"]] = relationship(
        back_populates="problem", cascade="all, delete-orphan", order_by="TestCase.order"
    )
    code_templates: Mapped[list["CodeTemplate"]] = relationship(
        back_populates="problem", cascade="all, delete-orphan"
    )
    submissions: Mapped[list["Submission"]] = relationship(
        back_populates="problem", cascade="all, delete-orphan"
    )
    user_statuses: Mapped[list["UserProblemStatus"]] = relationship(
        back_populates="problem", cascade="all, delete-orphan"
    )


class Example(Base):
    __tablename__ = "examples"

    id: Mapped[int] = mapped_column(primary_key=True)
    problem_id: Mapped[int] = mapped_column(ForeignKey("problems.id", ondelete="CASCADE"))
    input: Mapped[str] = mapped_column(Text)
    output: Mapped[str] = mapped_column(Text)
    explanation: Mapped[str | None] = mapped_column(Text, nullable=True)
    order: Mapped[int] = mapped_column(Integer)

    problem: Mapped["Problem"] = relationship(back_populates="examples")


class TestCase(Base):
    __tablename__ = "test_cases"
    __table_args__ = (Index("ix_test_cases_problem_id", "problem_id"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    problem_id: Mapped[int] = mapped_column(ForeignKey("problems.id", ondelete="CASCADE"))
    input: Mapped[str] = mapped_column(Text)
    expected_output: Mapped[str] = mapped_column(Text)
    is_sample: Mapped[bool] = mapped_column(Boolean, default=False, server_default="false")
    order: Mapped[int] = mapped_column(Integer)

    problem: Mapped["Problem"] = relationship(back_populates="test_cases")


class CodeTemplate(Base):
    __tablename__ = "code_templates"
    __table_args__ = (UniqueConstraint("problem_id", "language", name="uq_code_templates_problem_language"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    problem_id: Mapped[int] = mapped_column(ForeignKey("problems.id", ondelete="CASCADE"))
    language: Mapped[TemplateLanguage] = mapped_column(
        SQLEnum(TemplateLanguage, name="template_language", values_callable=enum_values)
    )
    starter_code: Mapped[str] = mapped_column(Text)

    problem: Mapped["Problem"] = relationship(back_populates="code_templates")


class Submission(Base):
    __tablename__ = "submissions"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"))
    problem_id: Mapped[int] = mapped_column(ForeignKey("problems.id", ondelete="CASCADE"))
    language: Mapped[str] = mapped_column(String(32))
    code: Mapped[str] = mapped_column(Text)
    verdict: Mapped[str] = mapped_column(String(64), default="Pending", server_default="Pending")
    runtime_ms: Mapped[int | None] = mapped_column(Integer, nullable=True)
    memory_kb: Mapped[int | None] = mapped_column(Integer, nullable=True)
    passed_count: Mapped[int] = mapped_column(Integer, default=0, server_default="0")
    total_count: Mapped[int] = mapped_column(Integer, default=0, server_default="0")
    failed_test_index: Mapped[int | None] = mapped_column(Integer, nullable=True)
    error_message: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    user: Mapped["User"] = relationship(back_populates="submissions")
    problem: Mapped["Problem"] = relationship(back_populates="submissions")


class UserProblemStatus(Base):
    __tablename__ = "user_problem_statuses"

    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    problem_id: Mapped[int] = mapped_column(ForeignKey("problems.id", ondelete="CASCADE"), primary_key=True)
    status: Mapped[ProblemStatus] = mapped_column(
        SQLEnum(ProblemStatus, name="problem_status", values_callable=enum_values)
    )
    solved_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    user: Mapped["User"] = relationship(back_populates="problem_statuses")
    problem: Mapped["Problem"] = relationship(back_populates="user_statuses")