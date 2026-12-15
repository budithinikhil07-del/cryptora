"use client";

import React from "react";
import Link from "next/link";
import { Activity, Bot, Lock, ShieldCheck, Sparkles } from "lucide-react";
import { CryptoraAiChat } from "@/components/ai/CryptoraAiChat";

export default function AssistantPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <span className="section-label">
            Focused Cybersecurity Assistant
          </span>
          <h1 className="section-title text-3xl sm:text-4xl">
            CRYPTORA <strong>AI</strong>
          </h1>
          <p className="text-sm text-[var(--text-secondary)] max-w-2xl">
            Ask clear, concise questions about password strength, passphrases,
            password managers, two-factor authentication, and breach hygiene.
          </p>
        </div>

        <Link
          href="/checker"
          className="self-start sm:self-auto btn-pill-ghost !py-2 !px-4 text-xs"
        >
          <Activity className="h-3.5 w-3.5 text-[var(--accent-electric)]" />
          <span>Open Local Checker</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <CryptoraAiChat
            variant="full"
            suggestedQuestions={[
              "What makes a password strong?",
              "Why should I use a password manager?",
              "What is two-factor authentication?",
              "How do password breaches happen?",
              "What is k-anonymity in breach checking?",
              "Why are personal details unsafe in passwords?",
            ]}
          />
        </div>

        <aside className="space-y-4">
          <div className="glass-panel rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[var(--accent-electric)]" />
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                Topic Scope & Guardrails
              </h2>
            </div>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              CRYPTORA AI is strictly scoped to defensive password security and
              cybersecurity hygiene. Off-topic queries and requests involving
              unauthorized access or password attacks are automatically
              redirected on the server.
            </p>
          </div>

          <div className="glass-panel rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-[var(--strength-green)]" />
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                Strict System Separation
              </h2>
            </div>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              The Password Strength Checker, Comparison tool, and Breach Checker
              are isolated from CRYPTORA AI. Your password inputs are never
              attached to AI requests.
            </p>
          </div>

          <div className="glass-panel rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[var(--accent-gold)]" />
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                Short Response Mode
              </h2>
            </div>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Answers default to 40–80 words (up to ~120 words when needed) for
              fast reading and predictable free-tier OpenAI Responses API
              token usage.
            </p>
          </div>

          <div className="glass-panel rounded-[20px] p-5 space-y-2">
            <div className="flex items-center gap-2">
              <Bot className="h-4 w-4 text-[var(--accent-gold)]" />
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                Coming Soon — Live AI Integration
              </h2>
            </div>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Live OpenAI Responses API integration is coming soon—I&apos;ll
              integrate the AI key later via{" "}
              <code className="font-mono-code">OPENAI_API_KEY</code> in{" "}
              <code className="font-mono-code">.env.local</code> or Vercel.
              Until then, built-in educational responses keep the assistant
              functional.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
