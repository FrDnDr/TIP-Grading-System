"use client";

import React, { useState, FormEvent } from "react";
import ScoreInput from "@/components/ScoreInput";
import ResultsPanel from "@/components/ResultsPanel";
import { calculateGrades } from "@/lib/api";
import {
  FormState,
  FormFieldKey,
  ScoreInputState,
  ScoreField,
  GradeResponse,
} from "@/lib/types";

/* ── Helpers ────────────────────────────────────────── */

const emptyInput = (): ScoreInputState => ({
  mode: "percentage",
  rawScore: "",
  highestScore: "",
  percentageScore: "",
});

const initialForm = (): FormState => ({
  prelim_class_standing: emptyInput(),
  prelim_exam: emptyInput(),
  midterm_class_standing: emptyInput(),
  midterm_exam: emptyInput(),
  final_class_standing: emptyInput(),
  final_exam: emptyInput(),
});

function toScoreField(s: ScoreInputState): ScoreField {
  if (s.mode === "raw") {
    return {
      raw_score: s.rawScore === "" ? null : parseFloat(s.rawScore),
      highest_score: s.highestScore === "" ? null : parseFloat(s.highestScore),
      percentage_score: null,
    };
  }
  return {
    raw_score: null,
    highest_score: null,
    percentage_score:
      s.percentageScore === "" ? null : parseFloat(s.percentageScore),
  };
}

function validateField(
  s: ScoreInputState,
  label: string
): string | undefined {
  if (s.mode === "raw") {
    // Both empty is fine (partial input)
    if (s.rawScore === "" && s.highestScore === "") return undefined;
    
    // One empty but not the other is an error
    if (s.rawScore === "" || s.highestScore === "") {
      return `${label}: Enter both raw score and highest score.`;
    }
    
    const rw = parseFloat(s.rawScore);
    const hs = parseFloat(s.highestScore);
    if (isNaN(rw) || isNaN(hs)) return `${label}: Invalid numbers.`;
    if (hs <= 0) return `${label}: Highest score must be > 0.`;
    if (rw < 0) return `${label}: Raw score cannot be negative.`;
    if (rw > hs) return `${label}: Raw score cannot exceed highest score.`;
  } else {
    // Empty is fine (partial input)
    if (s.percentageScore === "") return undefined;
    
    const p = parseFloat(s.percentageScore);
    if (isNaN(p)) return `${label}: Invalid number.`;
    if (p < 0 || p > 100) return `${label}: Must be between 0 and 100.`;
  }
  return undefined;
}

/* ── Section config ─────────────────────────────────── */

interface SectionConfig {
  title: string;
  icon: string;
  accentClass: string;
  fields: { key: FormFieldKey; label: string }[];
}

const sections: SectionConfig[] = [
  {
    title: "Prelim",
    icon: "📘",
    accentClass: "from-blue-500 to-cyan-500",
    fields: [
      { key: "prelim_class_standing", label: "Class Standing (PCS)" },
      { key: "prelim_exam", label: "Exam (PE)" },
    ],
  },
  {
    title: "Midterm",
    icon: "📗",
    accentClass: "from-emerald-500 to-teal-500",
    fields: [
      { key: "midterm_class_standing", label: "Class Standing (MCS)" },
      { key: "midterm_exam", label: "Exam (ME)" },
    ],
  },
  {
    title: "Final",
    icon: "📕",
    accentClass: "from-rose-500 to-pink-500",
    fields: [
      { key: "final_class_standing", label: "Class Standing (FCS)" },
      { key: "final_exam", label: "Exam (FE)" },
    ],
  },
];

/* ── Labels for validation messages ─────────────────── */

const fieldLabels: Record<FormFieldKey, string> = {
  prelim_class_standing: "Prelim Class Standing",
  prelim_exam: "Prelim Exam",
  midterm_class_standing: "Midterm Class Standing",
  midterm_exam: "Midterm Exam",
  final_class_standing: "Final Class Standing",
  final_exam: "Final Exam",
};

/* ── Page component ─────────────────────────────────── */

export default function Home() {
  const [form, setForm] = useState<FormState>(initialForm());
  const [errors, setErrors] = useState<Partial<Record<FormFieldKey, string>>>(
    {}
  );
  const [apiError, setApiError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<GradeResponse | null>(null);

  const updateField = (key: FormFieldKey, value: ScoreInputState) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    // Clear error on change
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setApiError(null);
    setResults(null);

    // Client-side validation
    const newErrors: Partial<Record<FormFieldKey, string>> = {};
    const allKeys = Object.keys(form) as FormFieldKey[];

    for (const key of allKeys) {
      const err = validateField(form[key], fieldLabels[key]);
      if (err) newErrors[key] = err;
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Check if at least one field has data
    const hasAnyData = allKeys.some(key => {
      const s = form[key];
      return s.mode === "raw" ? (s.rawScore !== "" || s.highestScore !== "") : (s.percentageScore !== "");
    });

    if (!hasAnyData) {
      setApiError("Please enter at least one score.");
      return;
    }

    setErrors({});
    setLoading(true);

    try {
      const body = {
        prelim_class_standing: toScoreField(form.prelim_class_standing),
        prelim_exam: toScoreField(form.prelim_exam),
        midterm_class_standing: toScoreField(form.midterm_class_standing),
        midterm_exam: toScoreField(form.midterm_exam),
        final_class_standing: toScoreField(form.final_class_standing),
        final_exam: toScoreField(form.final_exam),
      };

      const data = await calculateGrades(body);
      setResults(data);
    } catch (err: unknown) {
      if (err instanceof TypeError && err.message === "Failed to fetch") {
        setApiError("Backend server unreachable. Please run 'python main.py' in the backend folder.");
      } else {
        setApiError(
          err instanceof Error ? err.message : "An unexpected error occurred."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setForm(initialForm());
    setErrors({});
    setApiError(null);
    setResults(null);
  };

  return (
    <main className="min-h-screen relative overflow-hidden">
      {/* Background decorations */}
      <div className="fixed inset-0 pointer-events-none" aria-hidden="true">
        <div className="absolute top-[-15%] left-[-10%] w-[500px] h-[500px] rounded-full bg-primary-600/5 blur-3xl float-slow" />
        <div className="absolute bottom-[-10%] right-[-8%] w-[400px] h-[400px] rounded-full bg-accent-500/5 blur-3xl float-medium" />
        <div className="absolute top-[40%] right-[15%] w-[250px] h-[250px] rounded-full bg-primary-500/3 blur-3xl float-fast" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-14">
        {/* Header */}
        <header className="text-center mb-10 sm:mb-14">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-500/10 border border-primary-500/20 text-primary-400 text-xs font-semibold tracking-wide mb-5 uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-primary-400 animate-pulse" />
            TIP Grading System
          </div>
          <h1
            className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight mb-3"
            style={{ fontFamily: "Outfit, sans-serif" }}
          >
            Grade{" "}
            <span className="bg-gradient-to-r from-primary-400 via-accent-400 to-primary-400 bg-clip-text text-transparent bg-[length:200%_auto] animate-[gradientShift_4s_ease_infinite]">
              Calculator
            </span>
          </h1>
          <p className="text-surface-300 max-w-md mx-auto text-sm sm:text-base leading-relaxed">
            Compute your Prelim, Midterm &amp; Final grades using the official
            Filipino university grading formula.
          </p>
        </header>

        <div className="grid lg:grid-cols-5 gap-6 lg:gap-8">
          {/* ── Form ──────────────────────────────── */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-3 space-y-5"
            noValidate
          >
            {sections.map((section) => (
              <section
                key={section.title}
                className="glass glow-primary p-5 sm:p-6 space-y-5"
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">{section.icon}</span>
                  <div>
                    <h2 className="text-base font-bold text-white" style={{ fontFamily: "Outfit, sans-serif" }}>
                      {section.title} Period
                    </h2>
                    <div className={`h-0.5 w-12 mt-1 rounded-full bg-gradient-to-r ${section.accentClass}`} />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-5">
                  {section.fields.map(({ key, label }) => (
                    <ScoreInput
                      key={key}
                      id={key}
                      label={label}
                      value={form[key]}
                      onChange={(v) => updateField(key, v)}
                      error={errors[key]}
                    />
                  ))}
                </div>
              </section>
            ))}

            {/* API Error */}
            {apiError && (
              <div className="flex items-start gap-3 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 animate-slide-up">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="text-red-400 shrink-0 mt-0.5"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="15" y1="9" x2="9" y2="15" />
                  <line x1="9" y1="9" x2="15" y2="15" />
                </svg>
                <div>
                  <p className="text-red-300 text-sm font-semibold">
                    Calculation Error
                  </p>
                  <p className="text-red-300/80 text-xs mt-0.5">{apiError}</p>
                </div>
              </div>
            )}

            {/* Buttons */}
            <div className="flex gap-3">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 relative px-6 py-3 rounded-xl font-semibold text-sm text-white
                  bg-gradient-to-r from-primary-600 to-accent-600
                  hover:from-primary-500 hover:to-accent-500
                  disabled:opacity-60 disabled:cursor-not-allowed
                  transition-all duration-300 shadow-lg shadow-primary-600/20
                  hover:shadow-primary-500/30 cursor-pointer
                  active:scale-[0.98]"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg
                      className="animate-spin h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                      />
                    </svg>
                    Computing…
                  </span>
                ) : (
                  "Calculate Grades"
                )}
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="px-5 py-3 rounded-xl font-semibold text-sm text-surface-300
                  bg-surface-800/50 border border-surface-700/50
                  hover:bg-surface-700/50 hover:text-white
                  transition-all duration-200 cursor-pointer
                  active:scale-[0.98]"
              >
                Reset
              </button>
            </div>
          </form>

          {/* ── Results ───────────────────────────── */}
          <aside className="lg:col-span-2">
            {results ? (
              <div className="glass glow-accent p-5 sm:p-6 sticky top-6">
                <ResultsPanel results={results} />
              </div>
            ) : (
              <div className="glass p-6 sm:p-8 text-center sticky top-6">
                <div className="text-4xl mb-4 opacity-40">🎓</div>
                <h3
                  className="text-base font-semibold text-surface-300 mb-2"
                  style={{ fontFamily: "Outfit, sans-serif" }}
                >
                  No results yet
                </h3>
                <p className="text-surface-400 text-xs leading-relaxed">
                  Fill in your scores across all three periods and click{" "}
                  <span className="text-primary-400 font-medium">
                    Calculate Grades
                  </span>{" "}
                  to see your results here.
                </p>

                {/* Mini formula reference */}
                <div className="mt-6 text-left space-y-2">
                  <p className="text-xs font-semibold text-surface-400 uppercase tracking-wider">
                    Formulas
                  </p>
                  {[
                    "PG = PCS(0.5) + PE(0.5)",
                    "MG = [MCS(0.5)+ME(0.5)]×⅔ + ⅓(PG)",
                    "FG = [FCS(0.5)+FE(0.5)]×⅔ + ⅓(MG)",
                  ].map((f) => (
                    <code
                      key={f}
                      className="block text-[11px] text-surface-400 bg-surface-900/50 rounded px-2.5 py-1.5 leading-relaxed"
                    >
                      {f}
                    </code>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>

        {/* Footer */}
        <footer className="text-center mt-14 text-xs text-surface-500">
          Built for the Filipino university grading system · TIP Grade Calculator
        </footer>
      </div>
    </main>
  );
}
