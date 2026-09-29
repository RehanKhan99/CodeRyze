from typing import Any

from pydantic import BaseModel, ConfigDict, Field

from app.models import Difficulty, TemplateLanguage


class APIModel(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class ProblemSummary(APIModel):
    id: int
    slug: str
    title: str
    difficulty: Difficulty
    topic: str
    acceptance_rate: float = Field(ge=0, le=1)


class ProblemListResponse(APIModel):
    items: list[ProblemSummary]
    total: int


class ExampleResponse(APIModel):
    id: int
    input: str
    output: str
    explanation: str | None = None
    order: int


class SampleTestCaseResponse(APIModel):
    id: int
    input: str
    expected_output: str
    is_sample: bool
    order: int


class ProblemDetail(APIModel):
    id: int
    slug: str
    title: str
    difficulty: Difficulty
    topic: str
    description: str
    constraints: list[Any]
    hints: list[Any]
    examples: list[ExampleResponse]
    test_cases: list[SampleTestCaseResponse]
    templates: dict[TemplateLanguage, str]


class RunRequest(BaseModel):
    language: TemplateLanguage
    code: str = Field(max_length=50_000)
    stdin: str | None = Field(default=None, max_length=10_000)


class RunCaseResult(BaseModel):
    status: str
    stdout: str
    stderr: str
    compile_output: str
    time: str | float | None = None
    memory: int | None = None
    expected_output: str | None = None
    passed: bool | None = None


class RunResponse(BaseModel):
    results: list[RunCaseResult]


class SubmissionCreated(BaseModel):
    submission_id: int


class SubmissionRequest(BaseModel):
    language: TemplateLanguage
    code: str = Field(max_length=50_000)


class SubmissionResponse(APIModel):
    id: int
    problem_id: int
    language: str
    verdict: str
    runtime_ms: int | None
    memory_kb: int | None
    passed_count: int
    total_count: int
    failed_test_index: int | None
    created_at: Any


class SubmissionHistoryResponse(SubmissionResponse):
    code: str


class LeaderboardEntry(BaseModel):
    rank: int
    name: str
    college: str
    solved: int
    score: int
    streak: int
    rating: int
    change: int


class LeaderboardResponse(BaseModel):
    global_entries: list[LeaderboardEntry]
    weekly_entries: list[LeaderboardEntry]


class RegisterRequest(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    email: str = Field(min_length=3, max_length=320)
    password: str = Field(min_length=8, max_length=128)


class LoginRequest(BaseModel):
    email: str = Field(min_length=3, max_length=320)
    password: str = Field(min_length=1, max_length=128)


class UserResponse(APIModel):
    id: int
    name: str
    email: str
    created_at: Any


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class DashboardProblem(BaseModel):
    id: int
    slug: str
    title: str
    difficulty: Difficulty
    topic: str
    acceptance_rate: float


class DashboardActivity(BaseModel):
    type: str
    problem: str
    time: str


class DashboardResponse(BaseModel):
    user: UserResponse
    streak: int
    problems_solved: int
    total_problems: int
    score: int
    current_level: str
    xp: int
    xp_to_next: int
    recommended_problems: list[DashboardProblem]
    recent_activity: list[DashboardActivity]


class LeaderboardEntry(BaseModel):
    rank: int
    name: str
    college: str
    solved: int
    streak: int
    rating: int
    change: int


class LeaderboardResponse(BaseModel):
    global_entries: list[LeaderboardEntry]
    weekly_entries: list[LeaderboardEntry]