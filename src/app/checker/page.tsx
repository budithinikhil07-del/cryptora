"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Check,
  Clock,
  Copy,
  Download,
  Eraser,
  Eye,
  EyeOff,
  KeyRound,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { useCryptora } from "@/context/CryptoraContext";
import { analyzePassword } from "@/lib/security/passwordAnalyzer";
import { downloadSecurityReportPdf } from "@/lib/security/pdfReport";
import { PrivacyBanner } from "@/components/ui/PrivacyBanner";
import {
  ChecklistBadge,
  ScoreRing,
  StrengthMeter,
} from "@/components/security/StrengthMeter";
import { SecurityTipsWidget } from "@/components/security/SecurityTipsWidget";

export default function CheckerPage() {
  const { settings, playSound, clearSignal, triggerGlobalClear } = useCryptora();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [firstLetterHint, setFirstLetterHint] = useState(false);
  const [copied, setCopied] = useState(false);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [pdfSuccess, setPdfSuccess] = useState(false);

  // Sync default first-letter preference if enabled in Settings
  useEffect(() => {
    setFirstLetterHint(settings.defaultVisibility === "first-letter");
  }, [settings.defaultVisibility]);

  // Clear temporary sensitive input on global clear or page leave
  useEffect(() => {
    if (clearSignal > 0) {
      setPassword("");
      setShowPassword(false);
      setPdfError(null);
      setPdfSuccess(false);
    }
  }, [clearSignal]);

  useEffect(() => {
    return () => {
      setPassword("");
    };
  }, []);

  const analysis = useMemo(() => analyzePassword(password), [password]);

  const handleCopy = async () => {
    if (!password || !showPassword) return;
    try {
      await navigator.clipboard.writeText(password);
      setCopied(true);
      playSound("success");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      playSound("warn");
    }
  };

  const handleDownloadPdf = async () => {
    if (!analysis.hasInput || pdfBusy) return;
    setPdfBusy(true);
    setPdfError(null);
    setPdfSuccess(false);
    try {
      await downloadSecurityReportPdf(analysis);
      setPdfSuccess(true);
      playSound("success");
      setTimeout(() => setPdfSuccess(false), 3000);
    } catch (err) {
      setPdfError(
        err instanceof Error
          ? err.message
          : "Could not generate PDF report in this browser."
      );
      playSound("warn");
    } finally {
      setPdfBusy(false);
    }
  };

  const firstCharMask =
    firstLetterHint && !showPassword && password.length > 0
      ? `${password.charAt(0)}${"•".repeat(Math.max(0, password.length - 1))}`
      : null;

  const totalChars = Math.max(1, analysis.length);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <span className="section-label">Local Pattern-Aware Engine</span>
          <h1 className="section-title text-3xl sm:text-4xl">
            Password Strength <strong>Checker</strong>
          </h1>
          <p className="text-sm text-[var(--text-secondary)] max-w-2xl">
            Evaluate password resilience against dictionary attacks, predictable
            substitutions, keyboard walks, sequences, and brute-force
            approximations—entirely inside your browser.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setPassword("");
            setShowPassword(false);
            triggerGlobalClear();
          }}
          className="self-start sm:self-auto btn-pill-ghost !py-2 !px-4 text-xs cursor-pointer"
        >
          <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
          Clear All
        </button>
      </div>

      <PrivacyBanner />

      {/* Input & Live Meter Card */}
      <section
        aria-label="Password input and live strength meter"
        className="glass-panel rounded-2xl p-5 sm:p-6 space-y-5"
      >
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="cryptora-checker-input"
              className="text-sm font-semibold text-[var(--text-primary)]"
            >
              Enter password or passphrase to analyze
            </label>
            <div className="flex items-center gap-3">
              <label className="inline-flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={firstLetterHint}
                  onChange={(e) => {
                    setFirstLetterHint(e.target.checked);
                    playSound("click");
                  }}
                  className="rounded border-[var(--border-subtle)] accent-[var(--accent-blue)]"
                />
                <span>First-letter local hint</span>
              </label>
            </div>
          </div>

          <div className="relative flex items-center">
            <input
              id="cryptora-checker-input"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              placeholder="Type or paste a password to test locally..."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-solid)] pl-4 pr-28 py-3.5 text-base font-mono-code text-[var(--text-primary)] placeholder:font-sans placeholder:text-sm placeholder:text-[var(--text-muted)] focus:border-[var(--accent-electric)] focus:outline-none"
            />
            <div className="absolute right-2 flex items-center gap-1">
              {password && (
                <button
                  type="button"
                  onClick={() => {
                    setPassword("");
                    playSound("clear");
                  }}
                  aria-label="Clear password input"
                  className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer"
                >
                  <Eraser className="h-4 w-4" />
                </button>
              )}
              {showPassword && password && (
                <button
                  type="button"
                  onClick={() => void handleCopy()}
                  aria-label="Copy visible password"
                  className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--accent-electric)] hover:bg-[var(--bg-elevated)] cursor-pointer"
                >
                  {copied ? (
                    <Check className="h-4 w-4 text-[var(--strength-green)]" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setShowPassword((v) => !v);
                  playSound("click");
                }}
                aria-label={showPassword ? "Hide password" : "Reveal password"}
                aria-pressed={showPassword}
                className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {firstCharMask && (
            <p className="text-xs text-[var(--text-muted)] font-mono-code">
              First-character preview (local only):{" "}
              <span className="text-[var(--accent-electric)]">
                {firstCharMask}
              </span>
            </p>
          )}
        </div>

        <StrengthMeter analysis={analysis} />
      </section>

      {/* Main Analysis Dashboard */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Checklist + Patterns + Cracking Estimates */}
        <div className="lg:col-span-2 space-y-6">
          {/* Summary + Composition */}
          <section className="glass-panel rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row items-center gap-6">
            <ScoreRing analysis={analysis} />
            <div className="flex-1 w-full space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                  Character Architecture
                </h2>
                <span className="text-xs text-[var(--text-muted)]">
                  {analysis.length} characters •{" "}
                  {analysis.charsetBreakdown.uniqueChars} unique
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  {
                    label: "Uppercase",
                    count: analysis.charsetBreakdown.uppercase,
                    color: "bg-sky-400",
                  },
                  {
                    label: "Lowercase",
                    count: analysis.charsetBreakdown.lowercase,
                    color: "bg-blue-500",
                  },
                  {
                    label: "Numbers",
                    count: analysis.charsetBreakdown.numbers,
                    color: "bg-amber-400",
                  },
                  {
                    label: "Symbols",
                    count: analysis.charsetBreakdown.symbols,
                    color: "bg-emerald-400",
                  },
                ].map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[var(--text-muted)]">
                        {metric.label}
                      </span>
                      <span className="font-mono-code font-bold text-[var(--text-primary)]">
                        {metric.count}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[var(--bg-solid)] overflow-hidden">
                      <div
                        className={`h-full rounded-full ${metric.color} transition-all duration-300`}
                        style={{
                          width: `${
                            analysis.hasInput
                              ? Math.round((metric.count / totalChars) * 100)
                              : 0
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Live Security Checklist */}
          <section className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Live Security Checklist
            </h2>
            <ul className="space-y-3">
              {analysis.checklist.map((item) => (
                <li
                  key={item.id}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5 flex items-start gap-3 transition-colors"
                >
                  <div className="mt-0.5">
                    <ChecklistBadge status={item.status} />
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-sm font-semibold text-[var(--text-primary)]">
                      {item.label}
                    </p>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                      {item.explanation}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)]">
              <p className="text-xs text-[var(--text-muted)]">
                Need a stronger replacement without guesswork?
              </p>
              <Link
                href="/generator"
                onClick={() => playSound("click")}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-blue)] hover:bg-blue-500 text-white font-semibold text-sm px-4 py-2.5 shadow-md shadow-blue-600/20 transition-colors"
              >
                <KeyRound className="h-4 w-4" aria-hidden="true" />
                <span>Generate a Strong Password</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </section>

          {/* Pattern Detection & Recommendations */}
          <section className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Pattern Detection & Recommendations
            </h2>

            {!analysis.hasInput ? (
              <p className="text-sm text-[var(--text-muted)]">
                Type a password above to inspect dictionary hits, leetspeak
                substitutions, keyboard spatial walks, sequences, and tailored
                improvements.
              </p>
            ) : (
              <div className="space-y-4">
                {analysis.patterns.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {analysis.patterns.map((p) => (
                      <div
                        key={p.type}
                        className={`rounded-xl p-3.5 border flex items-start gap-2.5 ${
                          p.severity === "high"
                            ? "border-rose-500/35 bg-[var(--strength-red-bg)]"
                            : "border-amber-500/35 bg-[var(--strength-yellow-bg)]"
                        }`}
                      >
                        <ShieldAlert
                          className={`h-4 w-4 mt-0.5 shrink-0 ${
                            p.severity === "high"
                              ? "text-[var(--strength-red)]"
                              : "text-[var(--strength-yellow)]"
                          }`}
                          aria-hidden="true"
                        />
                        <div>
                          <p className="text-xs font-bold text-[var(--text-primary)]">
                            {p.title}
                          </p>
                          <p className="text-xs text-[var(--text-secondary)] mt-0.5 leading-snug">
                            {p.detail}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-xl border border-emerald-500/35 bg-[var(--strength-green-bg)] p-3.5 text-xs text-[var(--strength-green)] font-medium">
                    No dictionary words, keyboard patterns, sequences, or
                    predictable substitutions were detected.
                  </div>
                )}

                <div className="space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Improvement Guidance
                  </h3>
                  <ul className="space-y-1.5">
                    {analysis.recommendations.map((rec, i) => (
                      <li
                        key={i}
                        className="text-xs sm:text-sm text-[var(--text-secondary)] flex items-start gap-2"
                      >
                        <Sparkles
                          className="h-3.5 w-3.5 mt-1 shrink-0 text-[var(--accent-gold)]"
                          aria-hidden="true"
                        />
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Cracking Time Approximations + PDF Export + Tips */}
        <div className="space-y-6">
          <section className="glass-panel rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Clock
                className="h-4 w-4 text-[var(--accent-electric)]"
                aria-hidden="true"
              />
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                Estimated Cracking Time
              </h2>
            </div>

            {!analysis.hasInput ? (
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                Educational cracking-time approximations appear here once you
                enter a password.
              </p>
            ) : (
              <div className="space-y-2.5">
                {analysis.crackingEstimates.map((est) => (
                  <div
                    key={est.scenario}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[var(--text-primary)]">
                        {est.scenario}
                      </span>
                      <span className="text-xs font-mono-code font-bold text-[var(--accent-electric)]">
                        {est.display}
                      </span>
                    </div>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {est.assumptions}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <div className="rounded-xl border border-amber-500/25 bg-[var(--accent-gold-soft)] p-3 flex items-start gap-2 text-[11px] text-[var(--text-secondary)] leading-relaxed">
              <AlertTriangle
                className="h-3.5 w-3.5 mt-0.5 shrink-0 text-[var(--accent-gold)]"
                aria-hidden="true"
              />
              <span>{analysis.crackingCaveat}</span>
            </div>
          </section>

          {/* Optional Downloadable PDF Report */}
          <section className="glass-panel rounded-2xl p-5 space-y-3">
            <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
              Downloadable Security Report
            </h2>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Export a sanitized PDF summary containing your score, checklist,
              pattern warnings, and recommendations. Your actual password and
              hashes are never included.
            </p>
            <button
              type="button"
              disabled={!analysis.hasInput || pdfBusy}
              onClick={() => void handleDownloadPdf()}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border-accent)] bg-[var(--accent-soft)] hover:bg-[var(--accent-blue)] hover:text-white disabled:opacity-45 disabled:cursor-not-allowed text-[var(--accent-electric)] font-semibold text-sm px-4 py-2.5 transition-colors cursor-pointer"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>
                {pdfBusy ? "Generating PDF..." : "Download PDF Report"}
              </span>
            </button>
            {pdfSuccess && (
              <p
                role="status"
                className="text-xs text-[var(--strength-green)] font-medium"
              >
                Sanitized security report downloaded locally.
              </p>
            )}
            {pdfError && (
              <p
                role="alert"
                className="text-xs text-[var(--strength-red)] flex items-center gap-1.5"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{pdfError}</span>
              </p>
            )}
          </section>

          <SecurityTipsWidget compact />
        </div>
      </div>
    </div>
  );
}
