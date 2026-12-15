"use client";

import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, ChevronDown, Lightbulb } from "lucide-react";
import { useCryptora } from "@/context/CryptoraContext";

export interface SecurityTip {
  id: string;
  category: string;
  title: string;
  summary: string;
  explanation: string;
  example: string;
}

export const SECURITY_TIPS: SecurityTip[] = [
  {
    id: "length-beats-tricks",
    category: "Core Principle",
    title: "Length Outperforms Predictable Complexity",
    summary: "A 16-character random password resists brute force far better than an 8-character password with symbols.",
    explanation:
      "Every extra random character multiplies the total combinations exponentially. Attackers expect predictable tricks like capitalizing the first letter and adding '1!' at the end.",
    example: "Weak: Summer2026!  |  Strong: 5 unrelated random words or 16 random characters",
  },
  {
    id: "zero-reuse",
    category: "Account Hygiene",
    title: "Never Reuse Passwords Across Accounts",
    summary: "Credential-stuffing bots automatically test passwords leaked on one site against banking, email, and cloud accounts.",
    explanation:
      "If even a low-priority forum is breached, attackers immediately replay those exact email-and-password pairs everywhere else. Unique passwords isolate every breach.",
    example: "Priority #1: Give your primary email account its own unique 16+ char secret.",
  },
  {
    id: "passphrases",
    category: "Memorability",
    title: "Use Unrelated Random Words for Master Passwords",
    summary: "Passphrases generated with a CSPRNG are easy to type yet mathematically vast.",
    explanation:
      "Four or five randomly chosen words from a large wordlist avoid human predictability while staying readable—ideal for device unlocks and password manager master secrets.",
    example: "Example structure: falcon-quartz-cobalt-harbor-prism",
  },
  {
    id: "mfa-layer",
    category: "Defense in Depth",
    title: "Pair Strong Passwords with App-Based 2FA or Passkeys",
    summary: "Two-factor authentication blocks most automated login attempts even when a password is exposed.",
    explanation:
      "Prefer authenticator apps (TOTP) or hardware security keys over SMS text messages, which can be targeted by SIM-swapping attacks.",
    example: "Store 2FA backup recovery codes offline in a secure place.",
  },
  {
    id: "personal-info",
    category: "Pattern Avoidance",
    title: "Keep Names, Birthdays, and Pets Out of Passwords",
    summary: "Targeted wordlists combine public social-media details with common years and substitutions.",
    explanation:
      "Never build a password by modifying your name, employer, or birthday with '@' or '0'. Use CRYPTORA's exclusion option to verify generated secrets stay unrelated.",
    example: "Avoid: Nikhil@1999  |  Prefer: cryptographically random output",
  },
];

export function SecurityTipsWidget({ compact = false }: { compact?: boolean }) {
  const { reducedMotionActive, playSound } = useCryptora();
  const [index, setIndex] = useState(0);
  const [expanded, setExpanded] = useState(!compact);

  useEffect(() => {
    if (reducedMotionActive) return;
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % SECURITY_TIPS.length);
    }, 11000);
    return () => clearInterval(timer);
  }, [reducedMotionActive]);

  const tip = SECURITY_TIPS[index];

  const prev = () => {
    playSound("click");
    setIndex((i) => (i - 1 + SECURITY_TIPS.length) % SECURITY_TIPS.length);
  };

  const next = () => {
    playSound("click");
    setIndex((i) => (i + 1) % SECURITY_TIPS.length);
  };

  return (
    <section
      aria-label="Password security tips"
      className="glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--accent-gold-soft)] text-[var(--accent-gold)] border border-[var(--accent-gold)]/25">
            <Lightbulb className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--accent-gold)]">
              Security Tip • {tip.category}
            </span>
            <h3 className="font-display text-sm sm:text-base font-bold text-[var(--text-primary)]">
              {tip.title}
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={prev}
            aria-label="Previous security tip"
            className="p-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--border-accent)] text-[var(--text-secondary)] cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Next security tip"
            className="p-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--border-accent)] text-[var(--text-secondary)] cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
        {tip.summary}
      </p>

      {expanded && (
        <div className="rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-3.5 space-y-2 text-xs text-[var(--text-secondary)]">
          <p className="leading-relaxed">{tip.explanation}</p>
          <p className="font-mono-code text-[11px] text-[var(--accent-electric)] bg-[var(--bg-solid)] px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)]">
            {tip.example}
          </p>
        </div>
      )}

      <div className="flex items-center justify-between gap-2 pt-1">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          {SECURITY_TIPS.map((t, i) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Select tip ${i + 1}`}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                i === index
                  ? "w-5 bg-[var(--accent-electric)]"
                  : "w-1.5 bg-[var(--border-subtle)]"
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-electric)] hover:underline cursor-pointer"
        >
          <span>{expanded ? "Hide details" : "Learn why"}</span>
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform ${
              expanded ? "rotate-180" : ""
            }`}
          />
        </button>
      </div>
    </section>
  );
}
