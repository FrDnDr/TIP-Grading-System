"use client";

import React from "react";
import { ScoreInputState } from "@/lib/types";

interface ScoreInputProps {
  id: string;
  label: string;
  value: ScoreInputState;
  onChange: (value: ScoreInputState) => void;
  error?: string;
}

export default function ScoreInput({
  id,
  label,
  value,
  onChange,
  error,
}: ScoreInputProps) {
  const isRaw = value.mode === "raw";

  const toggleMode = () => {
    onChange({
      ...value,
      mode: isRaw ? "percentage" : "raw",
    });
  };

  return (
    <div className="space-y-2.5">
      {/* Label + toggle row */}
      <div className="flex items-center justify-between gap-3">
        <label
          htmlFor={`${id}-${isRaw ? "raw" : "pct"}`}
          className="text-sm font-medium text-surface-200 tracking-wide"
        >
          {label}
        </label>

        <button
          type="button"
          onClick={toggleMode}
          className="flex items-center gap-2 group"
          aria-label={`Switch to ${isRaw ? "percentage" : "raw score"} mode`}
        >
          <span
            className={`text-xs font-medium transition-colors ${
              !isRaw
                ? "text-primary-400"
                : "text-surface-400 group-hover:text-surface-300"
            }`}
          >
            %
          </span>
          <div className={`toggle-track ${isRaw ? "active" : ""}`}>
            <div className="toggle-knob" />
          </div>
          <span
            className={`text-xs font-medium transition-colors ${
              isRaw
                ? "text-primary-400"
                : "text-surface-400 group-hover:text-surface-300"
            }`}
          >
            Raw
          </span>
        </button>
      </div>

      {/* Input fields */}
      {isRaw ? (
        <div className="flex gap-2.5">
          <div className="flex-1">
            <input
              id={`${id}-raw`}
              type="number"
              min="0"
              step="any"
              placeholder="Raw Score"
              className="input-field"
              value={value.rawScore}
              onChange={(e) => onChange({ ...value, rawScore: e.target.value })}
            />
          </div>
          <div className="flex items-center text-surface-400 text-sm font-medium">
            /
          </div>
          <div className="flex-1">
            <input
              id={`${id}-hs`}
              type="number"
              min="1"
              step="any"
              placeholder="Highest Score"
              className="input-field"
              value={value.highestScore}
              onChange={(e) =>
                onChange({ ...value, highestScore: e.target.value })
              }
            />
          </div>
        </div>
      ) : (
        <input
          id={`${id}-pct`}
          type="number"
          min="0"
          max="100"
          step="any"
          placeholder="Percentage (0–100)"
          className="input-field"
          value={value.percentageScore}
          onChange={(e) =>
            onChange({ ...value, percentageScore: e.target.value })
          }
        />
      )}

      {/* Error */}
      {error && (
        <p className="text-danger-400 text-xs font-medium mt-1 flex items-center gap-1">
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="shrink-0"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          {error}
        </p>
      )}
    </div>
  );
}
