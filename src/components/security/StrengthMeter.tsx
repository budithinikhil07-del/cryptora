"use client";

import React from "react";
import { AlertOctagon, AlertTriangle, CheckCircle2, ShieldCheck } from "lucide-react";
import type { PasswordAnalysis } from "@/lib/security/passwordAnalyzer";

interface StrengthMeterProps {
  analysis: PasswordAnalysis;
  compact?: boolean;
}

export function getToneStyles(tone: PasswordAnalysis["tone"]) {
  switch (tone) {
    case "green":
      return {
        text: "text-[var(--strength-green)]",
        bg: "bg-[var(--strength-green-bg)]",
        bar: "bg-emerald-500",
        stroke: "#10b981",
        border: "border-emerald-500/35",
        Icon: ShieldCheck,
      };
    case "yellow":
      return {
        text: "text-[var(--strength-yellow)]",
        bg: "bg-[var(--strength-yellow-bg)]",
        bar: "bg-amber-400",
        stroke: "#f59e0b",
        border: "border-amber-500/35",
        Icon: AlertTriangle,
      };
    case "red":
    default:
      return {
        text: "text-[var(--strength-red)]",
        bg: "bg-[var(--strength-red-bg)]",
        bar: "bg-rose-500",
        stroke: "#ef4444",
        border: "border-rose-500/35",
        Icon: AlertOctagon,
      };
  }
}

export function StrengthMeter({ analysis, compact = false }: StrengthMeterProps) {
  const styles = getToneStyles(analysis.tone);
  const Icon = styles.Icon;
  const activeSegments = analysis.hasInput ? analysis.zxcvbnScore + 1 : 0;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold border ${styles.bg} ${styles.text} ${styles.border}`}
          >
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{analysis.hasInput ? analysis.level : "Awaiting Input"}</span>
          </span>
          {analysis.hasInput && !compact && (
            <span className="text-xs text-[var(--text-muted)]">
              ~{analysis.entropyBits} bits effective resistance
            </span>
          )}
        </div>

        <div className="flex items-baseline gap-1 font-display">
          <span
            className={`text-xl font-bold ${
              analysis.hasInput ? styles.text : "text-[var(--text-muted)]"
            }`}
          >
            {analysis.hasInput ? analysis.score : 0}
          </span>
          <span className="text-xs text-[var(--text-muted)]">/ 100</span>
        </div>
      </div>

      {/* Smooth Continuous Progress Bar */}
      <div
        role="progressbar"
        aria-label="Password strength score"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={analysis.hasInput ? analysis.score : 0}
        aria-valuetext={
          analysis.hasInput
            ? `${analysis.score} out of 100, ${analysis.level}`
            : "No password entered"
        }
        className="h-2.5 w-full rounded-full bg-[var(--bg-elevated)] overflow-hidden border border-[var(--border-subtle)]"
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ease-out ${
            analysis.hasInput ? styles.bar : "bg-transparent"
          }`}
          style={{ width: `${analysis.hasInput ? analysis.score : 0}%` }}
        />
      </div>

      {/* 5-Level Discrete Visual Steps */}
      <div className="grid grid-cols-5 gap-1.5" aria-hidden="true">
        {["Very Weak", "Weak", "Moderate", "Strong", "Very Strong"].map(
          (label, idx) => {
            const filled = idx < activeSegments;
            return (
              <div key={label} className="space-y-1">
                <div
                  className={`h-1.5 rounded-full transition-colors duration-300 ${
                    filled ? styles.bar : "bg-[var(--bg-elevated)]"
                  }`}
                />
                {!compact && (
                  <p
                    className={`text-[10px] text-center truncate ${
                      filled
                        ? "font-semibold text-[var(--text-secondary)]"
                        : "text-[var(--text-muted)]"
                    }`}
                  >
                    {label}
                  </p>
                )}
              </div>
            );
          }
        )}
      </div>
    </div>
  );
}

export function ScoreRing({ analysis }: { analysis: PasswordAnalysis }) {
  const styles = getToneStyles(analysis.tone);
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const pct = analysis.hasInput ? analysis.score / 100 : 0;
  const offset = circumference * (1 - pct);

  return (
    <div className="relative inline-flex items-center justify-center w-28 h-28 shrink-0">
      <svg className="w-28 h-28 -rotate-90" viewBox="0 0 108 108" aria-hidden="true">
        <circle
          cx="54"
          cy="54"
          r={radius}
          fill="none"
          stroke="var(--bg-elevated)"
          strokeWidth="9"
        />
        <circle
          cx="54"
          cy="54"
          r={radius}
          fill="none"
          stroke={analysis.hasInput ? styles.stroke : "transparent"}
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-500 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-display text-2xl font-bold text-[var(--text-primary)]">
          {analysis.hasInput ? analysis.score : "—"}
        </span>
        <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
          Score
        </span>
      </div>
    </div>
  );
}

export function ChecklistBadge({
  status,
}: {
  status: "pass" | "warn" | "fail";
}) {
  if (status === "pass") {
    return (
      <CheckCircle2
        className="h-4 w-4 shrink-0 text-[var(--strength-green)]"
        aria-label="Passed"
      />
    );
  }
  if (status === "warn") {
    return (
      <AlertTriangle
        className="h-4 w-4 shrink-0 text-[var(--strength-yellow)]"
        aria-label="Warning"
      />
    );
  }
  return (
    <AlertOctagon
      className="h-4 w-4 shrink-0 text-[var(--strength-red)]"
      aria-label="Needs improvement"
    />
  );
}
