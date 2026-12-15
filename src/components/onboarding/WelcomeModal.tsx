"use client";

import React from "react";
import {
  Bot,
  CheckCircle2,
  DatabaseZap,
  KeyRound,
  Lock,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { CryptoraLogo } from "@/components/brand/CryptoraLogo";
import { useCryptora } from "@/context/CryptoraContext";

export function WelcomeModal() {
  const { settings, hydrated, updateSetting, playSound } = useCryptora();

  if (!hydrated || settings.onboardingCompleted) {
    return null;
  }

  const dismiss = () => {
    playSound("success");
    updateSetting("onboardingCompleted", true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cryptora-welcome-title"
    >
      <div className="relative w-full max-w-2xl rounded-2xl solid-panel border border-[var(--border-accent)] p-6 sm:p-8 animate-page-enter overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full bg-[var(--accent-soft)] blur-3xl"
        />

        <button
          type="button"
          onClick={dismiss}
          aria-label="Skip welcome introduction"
          className="absolute right-4 top-4 rounded-lg p-2 text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] transition-colors"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex flex-col items-start gap-4">
          <CryptoraLogo variant="full" size="lg" animated showTagline />

          <div className="space-y-2 mt-1">
            <div className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider bg-[var(--accent-gold-soft)] text-[var(--accent-gold)] border border-[var(--accent-gold)]/25">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              Cybersecurity Intelligence Platform
            </div>
            <h2
              id="cryptora-welcome-title"
              className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)]"
            >
              Welcome to CRYPTORA
            </h2>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              Analyze password resilience with pattern-aware intelligence,
              generate cryptographically random passphrases, check breach
              exposure privately, and learn modern account protection with
              CRYPTORA AI.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
            {[
              {
                icon: ShieldCheck,
                title: "Deep Strength Analysis",
                desc: "Detects dictionary words, keyboard walks, leetspeak, and sequences locally.",
              },
              {
                icon: KeyRound,
                title: "CSPRNG Generator",
                desc: "Unbiased Web Crypto generation for random strings and passphrases.",
              },
              {
                icon: DatabaseZap,
                title: "k-Anonymity Breach Check",
                desc: "Sends only a 5-character SHA-1 hash prefix—never your password.",
              },
              {
                icon: Bot,
                title: "CRYPTORA AI Tutor",
                desc: "Focused password-security guidance without storing your credentials.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5 flex items-start gap-3"
                >
                  <Icon
                    className="h-4 w-4 mt-0.5 shrink-0 text-[var(--accent-electric)]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-semibold text-[var(--text-primary)]">
                      {item.title}
                    </p>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5 leading-snug">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="w-full rounded-xl border border-[var(--border-accent)] bg-[var(--accent-soft)] px-4 py-3 flex items-start gap-2.5">
            <Lock
              className="h-4 w-4 mt-0.5 shrink-0 text-[var(--accent-electric)]"
              aria-hidden="true"
            />
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              <span className="font-semibold text-[var(--text-primary)]">
                Privacy Assurance:
              </span>{" "}
              Your passwords are processed 100% locally in your browser. Nothing
              is stored, logged, or sent to CRYPTORA AI.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 w-full pt-1">
            <button
              type="button"
              onClick={dismiss}
              className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] px-3 py-2 rounded-lg transition-colors"
            >
              Skip intro
            </button>
            <button
              type="button"
              onClick={dismiss}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-blue)] hover:bg-blue-500 text-white font-semibold text-sm px-5 py-2.5 shadow-lg shadow-blue-600/25 transition-all cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Get Started
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
