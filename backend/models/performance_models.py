import json
from pydantic import BaseModel, Field, field_validator
from typing import Optional


class SavePerformanceRequest(BaseModel):
    algorithm: str = Field(..., min_length=1, max_length=60)
    data_structure: str = Field(..., min_length=1, max_length=40)
    operation: str = Field(..., min_length=1, max_length=40)
    input_size: int = Field(..., ge=0, le=10000)
    execution_time_ms: float = Field(..., ge=0, le=600000)
    memory_usage_kb: float = Field(..., ge=0, le=10_000_000)
    operation_count: int = Field(..., ge=0, le=100_000_000)
    input_data: Optional[dict] = None

    @field_validator("input_data")
    @classmethod
    def small_input(cls, v):
        # Stored as-is in the database; keep a runaway client from filling it.
        if v is not None and len(json.dumps(v)) > 4000:
            raise ValueError("input_data is too large")
        return v


class RunRecord(BaseModel):
    id: int
    algorithm: str
    data_structure: str
    operation: str
    input_size: int
    execution_time_ms: float
    memory_usage_kb: float
    operation_count: int
    ran_at: str
