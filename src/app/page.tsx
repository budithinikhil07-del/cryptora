"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Eraser,
  Eye,
  EyeOff,
  FileText,
  GitCompareArrows,
  GraduationCap,
  KeyRound,
  Lock,
  Radar,
  ShieldCheck,
} from "lucide-react";
import { CryptoraLogo } from "@/components/brand/CryptoraLogo";
import { useCryptora } from "@/context/CryptoraContext";
import { analyzePassword } from "@/lib/security/passwordAnalyzer";
import { PrivacyBanner } from "@/components/ui/PrivacyBanner";
import { StrengthMeter } from "@/components/security/StrengthMeter";
import { SecurityTipsWidget } from "@/components/security/SecurityTipsWidget";
import { CryptoraAiChat } from "@/components/ai/CryptoraAiChat";

const SEARCH_SPACE_DATA = [
  { length: "8 chars", label: "~10^15", pct: 18, note: "Vulnerable to fast GPU rigs" },
  { length: "12 chars", label: "~10^23", pct: 46, note: "Baseline account minimum" },
  { length: "16 chars", label: "~10^31", pct: 76, note: "Strong brute-force resistance" },
  { length: "20 chars", label: "~10^39", pct: 100, note: "High-margin cryptographic durability" },
];

export default function DashboardPage() {
  const { playSound, clearSignal } = useCryptora();
  const [quickPassword, setQuickPassword] = useState("");
  const [showQuick, setShowQuick] = useState(false);

  useEffect(() => {
    if (clearSignal > 0) {
      setQuickPassword("");
      setShowQuick(false);
    }
  }, [clearSignal]);

  useEffect(() => {
    return () => setQuickPassword("");
  }, []);

  const quickAnalysis = useMemo(
    () => analyzePassword(quickPassword),
    [quickPassword]
  );

  return (
    <div className="space-y-12">
      {/* Portfolio-Authentic Asymmetric Hero */}
      <section className="pt-2 pb-4">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-10 lg:gap-16 items-center">
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-accent)] text-xs text-[var(--text-secondary)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-gold)] gold-pulse-dot" />
              <span>Privacy-First Password Intelligence</span>
            </div>

            <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold tracking-[-0.045em] leading-[0.95]">
              <span className="block bg-gradient-to-br from-[var(--text-primary)] to-[var(--text-secondary)] bg-clip-text text-transparent">
                CRYPTORA
              </span>
              <span className="block bg-gradient-to-r from-[var(--accent-electric)] via-[var(--accent-blue)] to-[#5B6CF5] bg-clip-text text-transparent mt-1">
                Intelligence.
              </span>
            </h1>

            <p className="font-mono-code text-[11px] sm:text-xs uppercase tracking-[0.2em] text-[var(--text-muted)] flex flex-wrap items-center gap-2.5">
              <span>Smarter Passwords</span>
              <span className="h-1 w-1 rounded-full bg-[var(--accent-gold)] opacity-60" />
              <span>Safer Digital Lives</span>
              <span className="h-1 w-1 rounded-full bg-[var(--accent-gold)] opacity-60" />
              <span>Zero Storage</span>
            </p>

            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-[1.8] max-w-[540px] font-light">
              Analyze password resilience locally, generate unbiased
              cryptographic passphrases, check breach exposure via k-anonymity,
              and build safer habits—crafted without tracking or user accounts.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                href="/checker"
                onClick={() => playSound("click")}
                className="btn-pill-primary"
              >
                <Activity className="h-4 w-4" aria-hidden="true" />
                <span>Launch Strength Analyzer</span>
              </Link>
              <Link
                href="/generator"
                onClick={() => playSound("click")}
                className="btn-pill-ghost"
              >
                <KeyRound className="h-4 w-4" aria-hidden="true" />
                <span>Generate Password</span>
              </Link>
            </div>
          </div>

          {/* Orbital Emblem Visual (Portfolio Signature) */}
          <div className="relative flex items-center justify-center mx-auto lg:mx-0">
            <div className="relative w-64 h-64 sm:w-72 sm:h-72">
              <div className="orbital-outer absolute inset-0 rounded-full border border-[var(--border-accent)]">
                <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-[var(--accent-gold)] shadow-[0_0_14px_rgba(198,164,91,0.8)]" />
              </div>

              <div className="orbital-inner absolute inset-5 rounded-full border border-dashed border-[var(--accent-blue)]/25">
                <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[var(--accent-blue)] shadow-[0_0_10px_rgba(52,120,246,0.9)]" />
              </div>

              <div className="absolute inset-11 rounded-full bg-gradient-to-br from-[var(--bg-solid)] to-[var(--bg-elevated)] border border-[var(--border-accent)] flex flex-col items-center justify-center gap-2 shadow-2xl">
                <CryptoraLogo variant="mark" size="xl" />
                <span className="font-mono-code text-[10px] tracking-[0.18em] uppercase text-[var(--accent-gold)]">
                  Local Engine
                </span>
              </div>

              <div className="hidden sm:flex absolute top-3 -left-6 items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--bg-solid)]/95 border border-emerald-500/25 text-[11px] text-[var(--text-secondary)] shadow-lg">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--strength-green)]" />
                <span>Zero Retention</span>
              </div>

              <div className="hidden sm:block absolute bottom-2 -right-4 px-3.5 py-2 rounded-xl bg-[var(--bg-solid)]/95 border border-[var(--border-accent)] shadow-xl">
                <p className="font-mono-code text-[9.5px] uppercase tracking-wider text-[var(--text-muted)]">
                  Protocol
                </p>
                <p className="text-xs font-medium text-[var(--accent-electric)]">
                  CSPRNG + k-Anon
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <PrivacyBanner />

      <div className="section-divider" />

      {/* Section 01: Quick-Access Analyzer + Architecture Terminal */}
      <section aria-label="Quick-access analyzer and posture" className="space-y-6">
        <div>
          <span className="section-label">Live Telemetry</span>
          <h2 className="section-title text-3xl sm:text-4xl mt-3">
            Quick-Access <strong>Security Check</strong>
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3 glass-panel rounded-[20px] p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs text-[var(--text-muted)] font-mono-code uppercase tracking-wider">
                Local Pattern-Aware Preview
              </p>
              <Link
                href="/checker"
                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-electric)] hover:underline"
              >
                <span>Open Full Analyzer</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="relative flex items-center">
              <label htmlFor="dashboard-quick-pw" className="sr-only">
                Quick password check input
              </label>
              <input
                id="dashboard-quick-pw"
                type={showQuick ? "text" : "password"}
                value={quickPassword}
                onChange={(e) => setQuickPassword(e.target.value)}
                autoComplete="off"
                spellCheck={false}
                placeholder="Test a password locally..."
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-solid)] pl-4 pr-20 py-3 font-mono-code text-sm text-[var(--text-primary)] placeholder:font-sans placeholder:text-[var(--text-muted)] focus:border-[var(--accent-electric)] focus:outline-none"
              />
              <div className="absolute right-2 flex items-center gap-1">
                {quickPassword && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuickPassword("");
                      playSound("clear");
                    }}
                    aria-label="Clear quick password"
                    className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    <Eraser className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setShowQuick((v) => !v);
                    playSound("click");
                  }}
                  aria-label={showQuick ? "Hide password" : "Reveal password"}
                  className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  {showQuick ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <StrengthMeter analysis={quickAnalysis} />

            {quickAnalysis.hasInput && (
              <div className="rounded-xl bg-[var(--bg-solid)] border border-[var(--border-subtle)] p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-[var(--text-secondary)]">
                  {quickAnalysis.patterns.length > 0
                    ? `Detected ${quickAnalysis.patterns.length} pattern warning(s): ${quickAnalysis.patterns
                        .map((p) => p.title)
                        .join(", ")}`
                    : "No common dictionary or structural patterns flagged."}
                </span>
                <Link
                  href="/checker"
                  className="font-semibold text-[var(--accent-electric)] hover:underline"
                >
                  Detailed checklist →
                </Link>
              </div>
            )}
          </div>

          {/* Portfolio-Signature Terminal Box + Search Space Model */}
          <div className="lg:col-span-2 space-y-4">
            <div className="terminal-box">
              <div className="terminal-bar">
                <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
                <span className="ml-2 text-[11px] text-[#687587]">
                  cryptora-runtime — local
                </span>
              </div>
              <div className="p-4 space-y-1.5 text-[11.5px] leading-relaxed">
                <p>
                  <span className="text-[#76A9FF]">$</span>{" "}
                  <span className="text-[#EDF1F7]">cryptora --audit-mode</span>
                </p>
                <p className="text-[#4DD98C]">
                  ✓ analyzer: @zxcvbn-ts (in-browser)
                </p>
                <p className="text-[#4DD98C]">
                  ✓ csprng: crypto.getRandomValues()
                </p>
                <p className="text-[#C6A45B]">
                  → hibp: k-anonymity 5-char prefix only
                </p>
                <p className="text-[#687587]">
                  # zero db • zero accounts • zero logs
                </p>
              </div>
            </div>

            <div className="glass-panel rounded-[20px] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                  Exponential Length Scale
                </h3>
                <span className="font-mono-code text-[10px] text-[var(--accent-gold)]">
                  94-CHAR POOL
                </span>
              </div>
              <div className="space-y-2.5">
                {SEARCH_SPACE_DATA.map((row) => (
                  <div key={row.length} className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-[var(--text-secondary)]">
                        {row.length}
                      </span>
                      <span className="font-mono-code text-[var(--accent-electric)]">
                        {row.label}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-electric)]"
                        style={{ width: `${row.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="section-divider" />

      {/* Section 02: Core Security Tool Suite */}
      <section aria-label="Core security tools" className="space-y-6">
        <div>
          <span className="section-label">Workspace Modules</span>
          <h2 className="section-title text-3xl sm:text-4xl mt-3">
            Security <strong>Tool Suite</strong>
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              href: "/generator",
              icon: KeyRound,
              tag: "CSPRNG",
              title: "Password Generator",
              desc: "Rejection-sampled random strings & passphrases with personal keyword exclusion.",
            },
            {
              href: "/compare",
              icon: GitCompareArrows,
              tag: "SIDE-BY-SIDE",
              title: "Password Comparison",
              desc: "Contrast entropy, structure, and pattern warnings locally.",
            },
            {
              href: "/breach-check",
              icon: Radar,
              tag: "K-ANONYMITY",
              title: "Breach Checker",
              desc: "Query Have I Been Pwned via 5-character SHA-1 prefix only.",
            },
            {
              href: "/learn",
              icon: GraduationCap,
              tag: "10 LESSONS",
              title: "Learn About Password Security",
              desc: "Concise interactive lessons on habits, 2FA, and passphrases.",
            },
          ].map((tool) => {
            const Icon = tool.icon;
            return (
              <Link
                key={tool.href}
                href={tool.href}
                onClick={() => playSound("click")}
                className="group glass-panel glass-panel-hover rounded-[20px] p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="h-9 w-9 rounded-lg bg-[var(--accent-soft)] border border-[var(--border-accent)] flex items-center justify-center text-[var(--accent-electric)]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <span className="font-mono-code text-[9.5px] tracking-widest text-[var(--accent-gold)]">
                      {tool.tag}
                    </span>
                  </div>
                  <h3 className="font-display text-base font-semibold tracking-[-0.02em] text-[var(--text-primary)] group-hover:text-[var(--accent-electric)] transition-colors">
                    {tool.title}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    {tool.desc}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-electric)]">
                  <span>Open module</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <div className="section-divider" />

      {/* Section 03: CRYPTORA AI (with Coming Soon Notice) */}
      <CryptoraAiChat variant="dashboard" />

      <div className="section-divider" />

      {/* Section 04: Security Tips & Architecture */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SecurityTipsWidget />

        <section className="glass-panel rounded-[20px] p-5 sm:p-6 space-y-4">
          <div className="space-y-1">
            <span className="section-label">Engineering Standards</span>
            <h2 className="font-display text-lg font-semibold text-[var(--text-primary)] pt-1">
              Built for Privacy & Verifiability
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              {
                icon: ShieldCheck,
                title: "Pattern Diagnostics",
                desc: "Catches keyboard walks, leetspeak, dates, and common dictionaries.",
              },
              {
                icon: FileText,
                title: "Sanitized PDF Reports",
                desc: "Client-side PDF summaries without raw passwords or hashes.",
              },
              {
                icon: Lock,
                title: "Zero Account Footprint",
                desc: "Immediate access without sign-ups, profiles, or password logs.",
              },
              {
                icon: KeyRound,
                title: "Unbiased CSPRNG",
                desc: "Modulo-unbiased Web Crypto generation—never Math.random().",
              },
            ].map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-solid)]/80 p-3.5 space-y-1"
                >
                  <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
                    <Icon
                      className="h-3.5 w-3.5 text-[var(--accent-gold)]"
                      aria-hidden="true"
                    />
                    <span>{f.title}</span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] leading-snug">
                    {f.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
