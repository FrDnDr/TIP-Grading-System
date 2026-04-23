"use client";

import React, { useState } from "react";
import { GradeResponse, GradeDetail } from "@/lib/types";

interface ResultsPanelProps {
  results: GradeResponse;
}

function getRatingColor(rating: string): string {
  switch (rating) {
    case "Excellent":
    case "Superior":
      return "text-emerald-400";
    case "Meritorious":
    case "Very Good":
      return "text-sky-400";
    case "Good":
    case "Very Satisfactory":
      return "text-blue-400";
    case "Satisfactory":
    case "Fair":
      return "text-amber-400";
    case "Passing":
      return "text-orange-400";
    case "Failed":
      return "text-red-400";
    default:
      return "text-surface-200";
  }
}

function getEquivBadgeClasses(equiv: number): string {
  if (equiv <= 1.25) return "from-emerald-500/20 to-emerald-500/5 border-emerald-500/30 text-emerald-300";
  if (equiv <= 1.75) return "from-sky-500/20 to-sky-500/5 border-sky-500/30 text-sky-300";
  if (equiv <= 2.25) return "from-blue-500/20 to-blue-500/5 border-blue-500/30 text-blue-300";
  if (equiv <= 2.75) return "from-amber-500/20 to-amber-500/5 border-amber-500/30 text-amber-300";
  if (equiv <= 3.0) return "from-orange-500/20 to-orange-500/5 border-orange-500/30 text-orange-300";
  return "from-red-500/20 to-red-500/5 border-red-500/30 text-red-300";
}

function GradeCard({
  title,
  icon,
  detail,
  delay,
}: {
  title: string;
  icon: string;
  detail: GradeDetail | null;
  delay: number;
}) {
  if (!detail) {
    return (
      <div
        className="glass-light p-4 opacity-50 border-dashed border-surface-700 animate-slide-up"
        style={{ animationDelay: `${delay}ms` }}
      >
        <div className="flex items-center gap-2.5 mb-1">
          <span className="text-xl grayscale">{icon}</span>
          <h3 className="text-xs font-semibold text-surface-400 uppercase tracking-wider">
            {title}
          </h3>
        </div>
        <p className="text-[10px] text-surface-500 italic">Not yet computed</p>
      </div>
    );
  }

  const ratingColor = getRatingColor(detail.descriptive_rating);
  const badgeClasses = getEquivBadgeClasses(detail.equivalent);

  return (
    <div
      className="glass-light p-4 animate-slide-up"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-center gap-2.5 mb-3">
        <span className="text-lg">{icon}</span>
        <h3 className="text-xs font-semibold text-surface-200 uppercase tracking-wider">
          {title}
        </h3>
      </div>

      <div className="flex items-end justify-between">
        <div>
          <div className="text-2xl font-bold text-white tracking-tight" style={{ fontFamily: "Outfit, sans-serif" }}>
            {detail.percentage.toFixed(2)}%
          </div>
          <div className={`text-[11px] font-semibold mt-0.5 ${ratingColor}`}>
            {detail.descriptive_rating}
          </div>
        </div>
        <div
          className={`px-2 py-1 rounded-lg bg-gradient-to-b border ${badgeClasses} text-base font-bold`}
          style={{ fontFamily: "Outfit, sans-serif" }}
        >
          {detail.equivalent.toFixed(2)}
        </div>
      </div>
    </div>
  );
}

export default function ResultsPanel({ results }: ResultsPanelProps) {
  const [breakdownOpen, setBreakdownOpen] = useState(false);

  const { breakdown } = results;

  // Determine the "Latest Overall Grade"
  const latestGrade = results.final_grade || results.midterm_grade || results.prelim_grade;
  const latestLabel = results.final_grade ? "Final Grade" : results.midterm_grade ? "Midterm Grade" : "Prelim Grade";

  const resolvedPercentages = [
    { label: "PCS", value: breakdown.pcs },
    { label: "PE", value: breakdown.pe },
    { label: "MCS", value: breakdown.mcs },
    { label: "ME", value: breakdown.me },
    { label: "FCS", value: breakdown.fcs },
    { label: "FE", value: breakdown.fe },
  ].filter(item => item.value !== null && item.value !== undefined) as { label: string, value: number }[];

  const formulas = [
    { label: "Prelim", formula: breakdown.prelim_formula },
    { label: "Midterm", formula: breakdown.midterm_formula },
    { label: "Final", formula: breakdown.final_formula },
  ].filter(item => item.formula !== null && item.formula !== undefined) as { label: string, formula: string }[];

  return (
    <div className="space-y-4 animate-slide-up">
      {/* Summary Section - The "Number" the user wants */}
      {latestGrade && (
        <div className="gradient-border glass p-5 mb-2 glow-primary">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-bold text-primary-400 uppercase tracking-[0.2em]">
              Current Standing ({latestLabel})
            </span>
            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
               latestGrade.equivalent <= 3.0 ? "bg-emerald-500/20 text-emerald-400" : "bg-red-500/20 text-red-400"
            }`}>
              {latestGrade.equivalent <= 3.0 ? "Passing" : "Failed"}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
             <div>
                <div className="text-4xl font-black text-white" style={{ fontFamily: "Outfit, sans-serif" }}>
                  {latestGrade.percentage.toFixed(2)}%
                </div>
                <div className={`text-sm font-bold mt-1 ${getRatingColor(latestGrade.descriptive_rating)}`}>
                  {latestGrade.descriptive_rating}
                </div>
             </div>
             <div className="text-center">
                <div className="text-xs text-surface-400 mb-1 font-medium">EQUIVALENT</div>
                <div className={`text-3xl font-black px-4 py-2 rounded-xl bg-surface-900/50 border border-surface-700/50 ${getEquivBadgeClasses(latestGrade.equivalent).split(' ').pop()}`}>
                   {latestGrade.equivalent.toFixed(2)}
                </div>
             </div>
          </div>
        </div>
      )}

      {/* Grade cards grid */}
      <div className="grid gap-3">
        <GradeCard title="Prelim" icon="📘" detail={results.prelim_grade} delay={0} />
        <GradeCard title="Midterm" icon="📗" detail={results.midterm_grade} delay={100} />
        <GradeCard title="Final" icon="📕" detail={results.final_grade} delay={200} />
      </div>

      {/* Breakdown toggle */}
      <button
        onClick={() => setBreakdownOpen(!breakdownOpen)}
        className="w-full glass-light px-4 py-3 flex items-center justify-between 
          text-sm font-medium text-surface-200 hover:text-white 
          transition-colors cursor-pointer group"
      >
        <div className="flex items-center gap-2">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-primary-400">
            <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2" />
            <rect x="9" y="3" width="6" height="4" rx="1" />
            <path d="M9 14l2 2 4-4" />
          </svg>
          Computation Breakdown
        </div>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={`transition-transform duration-300 ${breakdownOpen ? "rotate-180" : ""}`}>
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {/* Breakdown content */}
      {breakdownOpen && (
        <div className="glass-light p-4 space-y-4 animate-slide-up" style={{ animationDelay: "50ms" }}>
          {resolvedPercentages.length > 0 && (
            <div>
              <h4 className="text-[10px] font-bold text-primary-400 uppercase tracking-widest mb-2">Resolved %</h4>
              <div className="grid grid-cols-2 gap-2">
                {resolvedPercentages.map(({ label, value }) => (
                  <div key={label} className="flex items-center justify-between bg-surface-900/50 rounded-lg px-2.5 py-1.5">
                    <span className="text-[10px] text-surface-400 font-medium">{label}</span>
                    <span className="text-xs font-bold text-white">{value.toFixed(2)}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {formulas.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-[10px] font-bold text-accent-400 uppercase tracking-widest">Formulas</h4>
              {formulas.map(({ label, formula }) => (
                <div key={label} className="bg-surface-900/50 rounded-lg px-2.5 py-2">
                  <div className="text-[9px] text-accent-400 font-bold mb-0.5 uppercase">{label}</div>
                  <code className="text-[10px] text-surface-200 leading-relaxed block overflow-x-auto whitespace-nowrap scrollbar-hide">
                    {formula}
                  </code>
                </div>
              ))}
            </div>
          )}

          <div>
            <h4 className="text-[10px] font-bold text-primary-400 uppercase tracking-widest mb-2">Equivalent Table</h4>
            <div className="overflow-hidden rounded-lg border border-surface-700/50">
              <table className="w-full text-[10px]">
                <thead>
                  <tr className="bg-surface-800/80 text-surface-400 uppercase font-bold">
                    <th className="text-left px-2 py-1.5">Range</th>
                    <th className="text-center px-2 py-1.5">Eq</th>
                    <th className="text-right px-2 py-1.5">Rating</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { range: "99–100", equiv: "1.00", rating: "Excellent" },
                    { range: "96–98", equiv: "1.25", rating: "Superior" },
                    { range: "93–95", equiv: "1.50", rating: "Meritorious" },
                    { range: "90–92", equiv: "1.75", rating: "Very Good" },
                    { range: "87–89", equiv: "2.00", rating: "Good" },
                    { range: "84–86", equiv: "2.25", rating: "Very Sat." },
                    { range: "81–83", equiv: "2.50", rating: "Satisfactory" },
                    { range: "78–80", equiv: "2.75", rating: "Fair" },
                    { range: "75–77", equiv: "3.00", rating: "Passing" },
                    { range: "<75", equiv: "5.00", rating: "Failed" },
                  ].map(({ range, equiv, rating }, i) => (
                    <tr key={range} className={`${i % 2 === 0 ? "bg-surface-900/30" : "bg-surface-900/10"} border-t border-surface-700/30`}>
                      <td className="px-2 py-1.5 text-surface-300">{range}</td>
                      <td className="px-2 py-1.5 text-center font-bold text-white">{equiv}</td>
                      <td className={`px-2 py-1.5 text-right font-bold ${getRatingColor(rating)}`}>{rating}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
