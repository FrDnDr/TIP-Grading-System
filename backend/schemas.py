"""
Pydantic request/response models for the grading API.
Supports partial grade computation.
"""

from pydantic import BaseModel, model_validator
from typing import Optional


class ScoreField(BaseModel):
    """
    Represents a single score input that can be provided as either:
    - raw_score + highest_score (converted via PS formula)
    - percentage_score (used directly)
    """
    raw_score: Optional[float] = None
    highest_score: Optional[float] = None
    percentage_score: Optional[float] = None

    @model_validator(mode="after")
    def check_score_input(self):
        has_raw = self.raw_score is not None and self.highest_score is not None
        has_pct = self.percentage_score is not None

        # If absolutely nothing is provided, this field is considered "empty"
        # We handle the "requiredness" at the GradeRequest level or in logic.
        if not has_raw and not has_pct:
            # Check if any part of raw is provided without the other
            if self.raw_score is not None or self.highest_score is not None:
                raise ValueError(
                    "Both raw_score and highest_score must be provided together."
                )
            return self # Empty is fine here, we check logic later

        if has_raw and has_pct:
            raise ValueError(
                "Provide either (raw_score + highest_score) or percentage_score, not both."
            )

        if has_raw:
            if self.highest_score <= 0:
                raise ValueError("highest_score must be greater than 0.")
            if self.raw_score < 0:
                raise ValueError("raw_score cannot be negative.")
            if self.raw_score > self.highest_score:
                raise ValueError("raw_score cannot exceed highest_score.")

        if has_pct:
            if self.percentage_score < 0 or self.percentage_score > 100:
                raise ValueError("percentage_score must be between 0 and 100.")

        return self


class GradeRequest(BaseModel):
    """
    Full request body for the /api/calculate endpoint.
    All fields are optional to allow partial grade computation.
    """
    prelim_class_standing: Optional[ScoreField] = None
    prelim_exam: Optional[ScoreField] = None
    midterm_class_standing: Optional[ScoreField] = None
    midterm_exam: Optional[ScoreField] = None
    final_class_standing: Optional[ScoreField] = None
    final_exam: Optional[ScoreField] = None


class GradeDetail(BaseModel):
    """A single period's grade result."""
    percentage: float
    equivalent: float
    descriptive_rating: str


class ComputationBreakdown(BaseModel):
    """Step-by-step intermediate values for the computation."""
    # Resolved percentages (null if not provided)
    pcs: Optional[float] = None
    pe: Optional[float] = None
    mcs: Optional[float] = None
    me: Optional[float] = None
    fcs: Optional[float] = None
    fe: Optional[float] = None

    # Period computation details (null if not computable)
    prelim_formula: Optional[str] = None
    midterm_formula: Optional[str] = None
    final_formula: Optional[str] = None


class GradeResponse(BaseModel):
    """Full response from the /api/calculate endpoint."""
    prelim_grade: Optional[GradeDetail] = None
    midterm_grade: Optional[GradeDetail] = None
    final_grade: Optional[GradeDetail] = None
    breakdown: ComputationBreakdown
