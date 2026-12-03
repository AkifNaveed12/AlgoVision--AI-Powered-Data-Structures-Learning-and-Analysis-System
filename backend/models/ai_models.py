from pydantic import BaseModel, Field, field_validator
from typing import Optional, List


class AIContext(BaseModel):
    # These reach the system prompt, so they are short labels only: no room for injected instructions.
    current_structure: Optional[str] = Field(None, max_length=40, pattern=r"^[A-Za-z0-9 _\-]*$")
    current_operation: Optional[str] = Field(None, max_length=40, pattern=r"^[A-Za-z0-9 _\-]*$")
    current_step: Optional[int] = Field(None, ge=0, le=10000)


class AIQueryRequest(BaseModel):
    question: str
    context: Optional[AIContext] = None

    @field_validator("question")
    @classmethod
    def sanitize_question(cls, v):
        v = v.strip()
        if len(v) < 3:
            raise ValueError("Question too short (minimum 3 characters)")
        return v[:500]


class AIQueryResponse(BaseModel):
    answer: str
    follow_up_questions: List[str]
