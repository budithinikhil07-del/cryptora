"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Eraser,
  Eye,
  EyeOff,
  GitCompareArrows,
  Scale,
  XCircle,
} from "lucide-react";
import { useCryptora } from "@/context/CryptoraContext";
import {
  analyzePassword,
  type PasswordAnalysis,
} from "@/lib/security/passwordAnalyzer";
import { PrivacyBanner } from "@/components/ui/PrivacyBanner";
import { StrengthMeter } from "@/components/security/StrengthMeter";

function ComparisonInputCard({
  id,
  title,
  value,
  onChange,
  show,
  onToggleShow,
  analysis,
}: {
  id: string;
  title: string;
  value: string;
  onChange: (val: string) => void;
  show: boolean;
  onToggleShow: () => void;
  analysis: PasswordAnalysis;
}) {
  return (
    <div className="glass-panel rounded-2xl p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="font-display text-base font-bold text-[var(--text-primary)]"
        >
          {title}
        </label>
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            Clear
          </button>
        )}
      </div>

      <div className="relative flex items-center">
        <input
          id={id}
          type={show ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete="off"
          spellCheck={false}
          placeholder={`Enter ${title.toLowerCase()} locally...`}
          className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-solid)] pl-3.5 pr-11 py-3 font-mono-code text-sm text-[var(--text-primary)] placeholder:font-sans placeholder:text-[var(--text-muted)] focus:border-[var(--accent-electric)] focus:outline-none"
        />
        <button
          type="button"
          onClick={onToggleShow}
          aria-label={show ? `Hide ${title}` : `Reveal ${title}`}
          className="absolute right-2 p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
        >
          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>

      <StrengthMeter analysis={analysis} compact />
    </div>
  );
}

export default function ComparePage() {
  const { playSound, clearSignal } = useCryptora();
  const [pwA, setPwA] = useState("");
  const [pwB, setPwB] = useState("");
  const [showA, setShowA] = useState(false);
  const [showB, setShowB] = useState(false);

  useEffect(() => {
    if (clearSignal > 0) {
      setPwA("");
      setPwB("");
      setShowA(false);
      setShowB(false);
    }
  }, [clearSignal]);

  useEffect(() => {
    return () => {
      setPwA("");
      setPwB("");
    };
  }, []);

  const analysisA = useMemo(() => analyzePassword(pwA), [pwA]);
  const analysisB = useMemo(() => analyzePassword(pwB), [pwB]);

  const verdict = useMemo(() => {
    if (!analysisA.hasInput || !analysisB.hasInput) return null;
    if (analysisA.score === analysisB.score) {
      if (analysisA.entropyBits === analysisB.entropyBits) {
        return "Both passwords have comparable overall resistance scores.";
      }
      return analysisA.entropyBits > analysisB.entropyBits
        ? "Password A offers slightly higher effective entropy at a similar score tier."
        : "Password B offers slightly higher effective entropy at a similar score tier.";
    }
    const diff = Math.abs(analysisA.score - analysisB.score);
    return analysisA.score > analysisB.score
      ? `Password A is stronger by ${diff} points (${analysisA.level} vs. ${analysisB.level}).`
      : `Password B is stronger by ${diff} points (${analysisB.level} vs. ${analysisA.level}).`;
  }, [analysisA, analysisB]);

  const maxLen = Math.max(1, analysisA.length, analysisB.length);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <span className="section-label">Side-by-Side Local Analysis</span>
          <h1 className="section-title text-3xl sm:text-4xl">
            Password <strong>Comparison</strong>
          </h1>
          <p className="text-sm text-[var(--text-secondary)] max-w-2xl">
            Compare two passwords or passphrase strategies side by side to see
            how length, unpredictability, and pattern avoidance impact real
            resilience. Comparison history is never saved.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setPwA("");
            setPwB("");
            setShowA(false);
            setShowB(false);
            playSound("clear");
          }}
          className="self-start sm:self-auto btn-pill-ghost !py-2 !px-4 text-xs cursor-pointer"
        >
          <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
          Clear Both
        </button>
      </div>

      <PrivacyBanner />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <ComparisonInputCard
          id="compare-pw-a"
          title="Password A"
          value={pwA}
          onChange={setPwA}
          show={showA}
          onToggleShow={() => {
            setShowA((v) => !v);
            playSound("click");
          }}
          analysis={analysisA}
        />
        <ComparisonInputCard
          id="compare-pw-b"
          title="Password B"
          value={pwB}
          onChange={setPwB}
          show={showB}
          onToggleShow={() => {
            setShowB((v) => !v);
            playSound("click");
          }}
          analysis={analysisB}
        />
      </div>

      {verdict && (
        <div
          role="status"
          className="glass-panel rounded-2xl p-4 sm:p-5 border-[var(--border-accent)] flex items-center gap-3"
        >
          <Scale
            className="h-5 w-5 shrink-0 text-[var(--accent-gold)]"
            aria-hidden="true"
          />
          <p className="text-sm font-semibold text-[var(--text-primary)]">
            {verdict}
          </p>
        </div>
      )}

      {/* Side-by-Side Visualizations & Characteristics */}
      <section className="glass-panel rounded-2xl p-5 sm:p-6 space-y-6">
        <div className="flex items-center gap-2">
          <GitCompareArrows
            className="h-4 w-4 text-[var(--accent-electric)]"
            aria-hidden="true"
          />
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Length & Characteristic Matrix
          </h2>
        </div>

        {/* Length Comparison Bars */}
        <div className="space-y-3">
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-[var(--text-primary)]">
                Password A Length
              </span>
              <span className="font-mono-code text-[var(--accent-electric)]">
                {analysisA.length} chars
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
              <div
                className="h-full rounded-full bg-sky-400 transition-all duration-300"
                style={{
                  width: `${
                    analysisA.hasInput ? (analysisA.length / maxLen) * 100 : 0
                  }%`,
                }}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-[var(--text-primary)]">
                Password B Length
              </span>
              <span className="font-mono-code text-[var(--accent-gold)]">
                {analysisB.length} chars
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
              <div
                className="h-full rounded-full bg-amber-400 transition-all duration-300"
                style={{
                  width: `${
                    analysisB.hasInput ? (analysisB.length / maxLen) * 100 : 0
                  }%`,
                }}
              />
            </div>
          </div>
        </div>

        {/* Characteristic Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                <th className="py-2.5 pr-4 font-semibold">Security Metric</th>
                <th className="py-2.5 px-4 font-semibold">Password A</th>
                <th className="py-2.5 pl-4 font-semibold">Password B</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {[
                {
                  label: "Overall Score",
                  a: analysisA.hasInput ? `${analysisA.score}/100` : "—",
                  b: analysisB.hasInput ? `${analysisB.score}/100` : "—",
                },
                {
                  label: "Strength Tier",
                  a: analysisA.hasInput ? analysisA.level : "—",
                  b: analysisB.hasInput ? analysisB.level : "—",
                },
                {
                  label: "Effective Entropy",
                  a: analysisA.hasInput ? `~${analysisA.entropyBits} bits` : "—",
                  b: analysisB.hasInput ? `~${analysisB.entropyBits} bits` : "—",
                },
                {
                  label: "Unique Characters",
                  a: analysisA.hasInput
                    ? String(analysisA.charsetBreakdown.uniqueChars)
                    : "—",
                  b: analysisB.hasInput
                    ? String(analysisB.charsetBreakdown.uniqueChars)
                    : "—",
                },
              ].map((row) => (
                <tr key={row.label}>
                  <td className="py-2.5 pr-4 font-medium text-[var(--text-secondary)]">
                    {row.label}
                  </td>
                  <td className="py-2.5 px-4 font-mono-code text-[var(--text-primary)]">
                    {row.a}
                  </td>
                  <td className="py-2.5 pl-4 font-mono-code text-[var(--text-primary)]">
                    {row.b}
                  </td>
                </tr>
              ))}
              {[
                {
                  label: "Uppercase Letters",
                  a: analysisA.flags.hasUppercase,
                  b: analysisB.flags.hasUppercase,
                },
                {
                  label: "Lowercase Letters",
                  a: analysisA.flags.hasLowercase,
                  b: analysisB.flags.hasLowercase,
                },
                {
                  label: "Numbers",
                  a: analysisA.flags.hasNumbers,
                  b: analysisB.flags.hasNumbers,
                },
                {
                  label: "Special Symbols",
                  a: analysisA.flags.hasSymbols,
                  b: analysisB.flags.hasSymbols,
                },
                {
                  label: "Free of Pattern Warnings",
                  a: analysisA.hasInput && analysisA.patterns.length === 0,
                  b: analysisB.hasInput && analysisB.patterns.length === 0,
                },
              ].map((row) => (
                <tr key={row.label}>
                  <td className="py-2.5 pr-4 font-medium text-[var(--text-secondary)]">
                    {row.label}
                  </td>
                  <td className="py-2.5 px-4">
                    {!analysisA.hasInput ? (
                      <span className="text-[var(--text-muted)]">—</span>
                    ) : row.a ? (
                      <CheckCircle2
                        className="h-4 w-4 text-[var(--strength-green)]"
                        aria-label="Yes"
                      />
                    ) : (
                      <XCircle
                        className="h-4 w-4 text-[var(--strength-red)]"
                        aria-label="No"
                      />
                    )}
                  </td>
                  <td className="py-2.5 pl-4">
                    {!analysisB.hasInput ? (
                      <span className="text-[var(--text-muted)]">—</span>
                    ) : row.b ? (
                      <CheckCircle2
                        className="h-4 w-4 text-[var(--strength-green)]"
                        aria-label="Yes"
                      />
                    ) : (
                      <XCircle
                        className="h-4 w-4 text-[var(--strength-red)]"
                        aria-label="No"
                      />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pattern Warnings & Suggestions Side-by-Side */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          {[
            { title: "Password A Notes", analysis: analysisA },
            { title: "Password B Notes", analysis: analysisB },
          ].map((side) => (
            <div
              key={side.title}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 space-y-2.5"
            >
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                {side.title}
              </h3>
              {!side.analysis.hasInput ? (
                <p className="text-xs text-[var(--text-muted)]">
                  Enter a password above to see warnings and suggestions.
                </p>
              ) : (
                <ul className="space-y-1.5 text-xs text-[var(--text-secondary)]">
                  {side.analysis.patterns.map((p) => (
                    <li
                      key={p.type}
                      className="text-[var(--strength-yellow)] font-medium"
                    >
                      • {p.title}
                    </li>
                  ))}
                  {side.analysis.recommendations.slice(0, 3).map((rec, i) => (
                    <li key={i}>• {rec}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
