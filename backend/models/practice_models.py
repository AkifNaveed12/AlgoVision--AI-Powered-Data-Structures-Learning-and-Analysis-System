from pydantic import BaseModel, Field
from typing import Optional, List, Any, Literal


class ProblemSummary(BaseModel):
    id: int
    title: str
    difficulty: str
    description: str
    hints: List[Any]


class ProblemDetail(BaseModel):
    id: int
    title: str
    difficulty: str
    description: str
    hints: List[Any]
    language_id: int


class SubmitRequest(BaseModel):
    problem_id: int = Field(..., ge=1)
    submitted_code: str = Field(..., min_length=1, max_length=10000)
    language_id: Literal[71, 54, 62, 63, 50] = 71


class SubmitResponse(BaseModel):
    status: str
    stdout: Optional[str] = None
    stderr: Optional[str] = None
    execution_time_ms: Optional[float] = None
    memory_usage_kb: Optional[float] = None
    message: str
