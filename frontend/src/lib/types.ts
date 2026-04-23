/* ── Types ──────────────────────────────────────────── */

export interface ScoreField {
  raw_score: number | null;
  highest_score: number | null;
  percentage_score: number | null;
}

export interface GradeRequest {
  prelim_class_standing: ScoreField;
  prelim_exam: ScoreField;
  midterm_class_standing: ScoreField;
  midterm_exam: ScoreField;
  final_class_standing: ScoreField;
  final_exam: ScoreField;
}

export interface GradeDetail {
  percentage: number;
  equivalent: number;
  descriptive_rating: string;
}

export interface ComputationBreakdown {
  pcs: number | null;
  pe: number | null;
  mcs: number | null;
  me: number | null;
  fcs: number | null;
  fe: number | null;
  prelim_formula: string | null;
  midterm_formula: string | null;
  final_formula: string | null;
}

export interface GradeResponse {
  prelim_grade: GradeDetail | null;
  midterm_grade: GradeDetail | null;
  final_grade: GradeDetail | null;
  breakdown: ComputationBreakdown;
}

/* ── UI form state types ───────────────────────────── */

export interface ScoreInputState {
  mode: "raw" | "percentage";
  rawScore: string;
  highestScore: string;
  percentageScore: string;
}

export interface FormState {
  prelim_class_standing: ScoreInputState;
  prelim_exam: ScoreInputState;
  midterm_class_standing: ScoreInputState;
  midterm_exam: ScoreInputState;
  final_class_standing: ScoreInputState;
  final_exam: ScoreInputState;
}

export type FormFieldKey = keyof FormState;
