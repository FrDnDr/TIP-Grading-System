"""
FastAPI entry point for the TIP Grading System backend.
Supports partial grade computation.
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import ValidationError

from schemas import GradeRequest, GradeResponse, GradeDetail, ComputationBreakdown
from grading import (
    resolve_percentage,
    compute_prelim_grade,
    compute_midterm_grade,
    compute_final_grade,
    get_grade_equivalent,
)

app = FastAPI(
    title="TIP Grading System API",
    description="Grade calculator for Filipino university grading system",
    version="1.1.0",
)

# CORS – allow the Next.js frontend to communicate
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    """Health check endpoint."""
    return {"status": "ok", "message": "TIP Grading System API is running."}


@app.post("/api/calculate", response_model=GradeResponse)
def calculate_grades(request: GradeRequest):
    """
    Calculate Prelim, Midterm, and Final grades from the provided scores.
    Supports partial inputs (e.g., only Prelim and Midterm).
    """
    try:
        # Step 1: Resolve all percentages
        pcs = resolve_percentage(
            request.prelim_class_standing.raw_score if request.prelim_class_standing else None,
            request.prelim_class_standing.highest_score if request.prelim_class_standing else None,
            request.prelim_class_standing.percentage_score if request.prelim_class_standing else None,
        )
        pe = resolve_percentage(
            request.prelim_exam.raw_score if request.prelim_exam else None,
            request.prelim_exam.highest_score if request.prelim_exam else None,
            request.prelim_exam.percentage_score if request.prelim_exam else None,
        )
        mcs = resolve_percentage(
            request.midterm_class_standing.raw_score if request.midterm_class_standing else None,
            request.midterm_class_standing.highest_score if request.midterm_class_standing else None,
            request.midterm_class_standing.percentage_score if request.midterm_class_standing else None,
        )
        me = resolve_percentage(
            request.midterm_exam.raw_score if request.midterm_exam else None,
            request.midterm_exam.highest_score if request.midterm_exam else None,
            request.midterm_exam.percentage_score if request.midterm_exam else None,
        )
        fcs = resolve_percentage(
            request.final_class_standing.raw_score if request.final_class_standing else None,
            request.final_class_standing.highest_score if request.final_class_standing else None,
            request.final_class_standing.percentage_score if request.final_class_standing else None,
        )
        fe = resolve_percentage(
            request.final_exam.raw_score if request.final_exam else None,
            request.final_exam.highest_score if request.final_exam else None,
            request.final_exam.percentage_score if request.final_exam else None,
        )

        # Initialize results
        prelim_grade = None
        midterm_grade = None
        final_grade = None
        
        prelim_formula = None
        midterm_formula = None
        final_formula = None

        # Step 2: Compute period grades sequentially
        
        # Prelim Grade
        if pcs is not None and pe is not None:
            pg = compute_prelim_grade(pcs, pe)
            pg_eq, pg_desc = get_grade_equivalent(pg)
            prelim_grade = GradeDetail(
                percentage=round(pg, 2),
                equivalent=pg_eq,
                descriptive_rating=pg_desc,
            )
            prelim_formula = (
                f"PG = PCS(0.5) + PE(0.5) = "
                f"{pcs:.2f}(0.5) + {pe:.2f}(0.5) = {pg:.2f}"
            )

            # Midterm Grade (requires PG)
            if mcs is not None and me is not None:
                mg = compute_midterm_grade(mcs, me, pg)
                mg_eq, mg_desc = get_grade_equivalent(mg)
                midterm_grade = GradeDetail(
                    percentage=round(mg, 2),
                    equivalent=mg_eq,
                    descriptive_rating=mg_desc,
                )
                midterm_raw = mcs * 0.5 + me * 0.5
                midterm_formula = (
                    f"MG = [MCS(0.5) + ME(0.5)] × (2/3) + (1/3)(PG) = "
                    f"[{mcs:.2f}(0.5) + {me:.2f}(0.5)] × (2/3) + (1/3)({pg:.2f}) = "
                    f"[{midterm_raw:.2f}] × 0.6667 + {pg:.2f} × 0.3333 = {mg:.2f}"
                )

                # Final Grade (requires MG)
                if fcs is not None and fe is not None:
                    fg = compute_final_grade(fcs, fe, mg)
                    fg_eq, fg_desc = get_grade_equivalent(fg)
                    final_grade = GradeDetail(
                        percentage=round(fg, 2),
                        equivalent=fg_eq,
                        descriptive_rating=fg_desc,
                    )
                    final_raw = fcs * 0.5 + fe * 0.5
                    final_formula = (
                        f"FG = [FCS(0.5) + FE(0.5)] × (2/3) + (1/3)(MG) = "
                        f"[{fcs:.2f}(0.5) + {fe:.2f}(0.5)] × (2/3) + (1/3)({mg:.2f}) = "
                        f"[{final_raw:.2f}] × 0.6667 + {mg:.2f} × 0.3333 = {fg:.2f}"
                    )

        return GradeResponse(
            prelim_grade=prelim_grade,
            midterm_grade=midterm_grade,
            final_grade=final_grade,
            breakdown=ComputationBreakdown(
                pcs=round(pcs, 2) if pcs is not None else None,
                pe=round(pe, 2) if pe is not None else None,
                mcs=round(mcs, 2) if mcs is not None else None,
                me=round(me, 2) if me is not None else None,
                fcs=round(fcs, 2) if fcs is not None else None,
                fe=round(fe, 2) if fe is not None else None,
                prelim_formula=prelim_formula,
                midterm_formula=midterm_formula,
                final_formula=final_formula,
            ),
        )

    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
