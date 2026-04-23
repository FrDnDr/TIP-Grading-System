"""
Pure grading logic functions for the Filipino university grading system.
All computation logic is contained here as reusable pure functions.
"""

from typing import Tuple


def percentage_score(raw_score: float, highest_score: float) -> float:
    """
    Step 1 – Percentage Score Conversion
    PS = (RW / HS) × 50 + 50

    Args:
        raw_score: The raw score obtained (RW)
        highest_score: The highest possible score (HS)

    Returns:
        The percentage score (PS)
    """
    if highest_score <= 0:
        raise ValueError("Highest score must be greater than 0.")
    if raw_score < 0:
        raise ValueError("Raw score cannot be negative.")
    if raw_score > highest_score:
        raise ValueError("Raw score cannot exceed the highest score.")
    return (raw_score / highest_score) * 50 + 50


def compute_prelim_grade(class_standing: float, exam: float) -> float:
    """
    Prelim Grade (PG):
    PG = PCS(0.5) + PE(0.5)

    Args:
        class_standing: Prelim Class Standing percentage (PCS)
        exam: Prelim Exam percentage (PE)

    Returns:
        Prelim Grade percentage
    """
    return class_standing * 0.5 + exam * 0.5


def compute_midterm_grade(class_standing: float, exam: float, prelim_grade: float) -> float:
    """
    Midterm Grade (MG):
    MG = [MCS(0.5) + ME(0.5)] × (2/3) + (1/3)(PG)

    Args:
        class_standing: Midterm Class Standing percentage (MCS)
        exam: Midterm Exam percentage (ME)
        prelim_grade: Previously computed Prelim Grade (PG)

    Returns:
        Midterm Grade percentage
    """
    midterm_component = class_standing * 0.5 + exam * 0.5
    return midterm_component * (2 / 3) + (1 / 3) * prelim_grade


def compute_final_grade(class_standing: float, exam: float, midterm_grade: float) -> float:
    """
    Final Grade (FG):
    FG = [FCS(0.5) + FE(0.5)] × (2/3) + (1/3)(MG)

    Args:
        class_standing: Final Class Standing percentage (FCS)
        exam: Final Exam percentage (FE)
        midterm_grade: Previously computed Midterm Grade (MG)

    Returns:
        Final Grade percentage
    """
    final_component = class_standing * 0.5 + exam * 0.5
    return final_component * (2 / 3) + (1 / 3) * midterm_grade


def get_grade_equivalent(percentage: float) -> Tuple[float, str]:
    """
    Step 3 – Grade Equivalent Mapping

    Args:
        percentage: The computed percentage grade

    Returns:
        A tuple of (equivalent, descriptive_rating)
    """
    # Round to 2 decimal places for consistent mapping
    p = round(percentage, 2)

    if p >= 99:
        return (1.00, "Excellent")
    elif p >= 96:
        return (1.25, "Superior")
    elif p >= 93:
        return (1.50, "Meritorious")
    elif p >= 90:
        return (1.75, "Very Good")
    elif p >= 87:
        return (2.00, "Good")
    elif p >= 84:
        return (2.25, "Very Satisfactory")
    elif p >= 81:
        return (2.50, "Satisfactory")
    elif p >= 78:
        return (2.75, "Fair")
    elif p >= 75:
        return (3.00, "Passing")
    else:
        return (5.00, "Failed")


def resolve_percentage(
    raw_score: float | None,
    highest_score: float | None,
    pct: float | None,
) -> float | None:
    """
    Resolve a field's percentage value from either raw scores or a direct percentage.

    Args:
        raw_score: Optional raw score
        highest_score: Optional highest possible score
        pct: Optional direct percentage score

    Returns:
        The resolved percentage score, or None if no score data is provided.
    """
    if pct is not None:
        if pct < 0 or pct > 100:
            raise ValueError("Percentage score must be between 0 and 100.")
        return pct
    elif raw_score is not None and highest_score is not None:
        return percentage_score(raw_score, highest_score)
    else:
        # If any part is provided but incomplete, it's an error (handled in schemas.py validation)
        # If everything is None, return None.
        return None
