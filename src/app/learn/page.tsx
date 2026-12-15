"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  DatabaseZap,
  KeyRound,
  Lock,
  Repeat,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Vault,
} from "lucide-react";
import { useCryptora } from "@/context/CryptoraContext";
import { CryptoraAiChat } from "@/components/ai/CryptoraAiChat";
import { SecurityTipsWidget } from "@/components/security/SecurityTipsWidget";

interface LessonTopic {
  id: string;
  number: string;
  title: string;
  summary: string;
  details: string[];
  goodExample: string;
  avoidExample: string;
  icon: React.ComponentType<{ className?: string }>;
}

const TOPICS: LessonTopic[] = [
  {
    id: "what-makes-strong",
    number: "01",
    title: "What makes a password strong?",
    summary:
      "Strength comes from length plus genuine unpredictability—not from adding a single capital letter and '!' at the end.",
    details: [
      "Aim for at least 14–16 characters for random passwords, or 4–6 random unrelated words for a passphrase.",
      "Every account should have its own unique secret so one site breach cannot unlock your other logins.",
    ],
    goodExample: "4+ unrelated random words or 16+ random CSPRNG characters",
    avoidExample: "Password123! or Winter2026!",
    icon: ShieldCheck,
  },
  {
    id: "short-passwords-risky",
    number: "02",
    title: "Why short passwords are risky",
    summary:
      "Modern graphics cards can test billions of fast hashes per second, exhausting short 6–8 character passwords rapidly.",
    details: [
      "Each extra random character multiplies the search space exponentially, turning seconds into centuries against offline guessing.",
      "Short passwords fail quickly even when they include symbols.",
    ],
    goodExample: "Length 16+ significantly increases attacker cost",
    avoidExample: "6–8 character passwords like 'K9$mP2'",
    icon: AlertTriangle,
  },
  {
    id: "common-mistakes",
    number: "03",
    title: "Common password mistakes",
    summary:
      "Predictable habits—like keyboard walks ('qwerty'), dates, names, and leetspeak ('@' for 'a')—are automated in cracking tools.",
    details: [
      "Rule-based attack tools automatically test 'P@ssw0rd', 'Qwerty123', and personal birth years before random guessing.",
      "Never build passwords from public social-media details like pet names or sports teams.",
    ],
    goodExample: "Unrelated words or purely random characters",
    avoidExample: "Nikhil@1999 or Qwerty!23",
    icon: Sparkles,
  },
  {
    id: "password-reuse",
    number: "04",
    title: "Password reuse",
    summary:
      "Using the same password on multiple websites turns one minor data leak into a master key for your email and bank.",
    details: [
      "Attackers use automated credential-stuffing bots to test leaked email-and-password pairs across thousands of services.",
      "Your primary email account is especially critical because it receives password-reset links for everything else.",
    ],
    goodExample: "One unique password per website or app",
    avoidExample: "Reusing a favorite password across shopping and banking",
    icon: Repeat,
  },
  {
    id: "password-managers",
    number: "05",
    title: "Password managers",
    summary:
      "A reputable password manager generates and stores unique, complex passwords for every account behind one strong master passphrase.",
    details: [
      "You only need to memorize one strong master passphrase plus keep offline recovery backups.",
      "Password managers also protect against phishing by refusing to autofill on fake lookalike URLs.",
    ],
    goodExample: "Strong master passphrase + manager-generated logins",
    avoidExample: "Saving passwords in plain text notes or spreadsheets",
    icon: Vault,
  },
  {
    id: "two-factor-auth",
    number: "06",
    title: "Two-factor authentication",
    summary:
      "2FA adds a second verification step—such as an authenticator app code or hardware key—so a stolen password alone is not enough.",
    details: [
      "Prefer app-based codes (TOTP), passkeys, or hardware security keys over SMS text messages when available.",
      "Always store emergency 2FA backup codes safely offline.",
    ],
    goodExample: "Authenticator app (TOTP) or FIDO2 security key",
    avoidExample: "Relying solely on a password for email or banking",
    icon: Smartphone,
  },
  {
    id: "passphrases",
    number: "07",
    title: "Passphrases",
    summary:
      "Passphrases combine four or more randomly chosen words into a long secret that humans can actually remember and type.",
    details: [
      "Words must be chosen randomly—not from song lyrics, movie quotes, or common idioms.",
      "Separators like hyphens and optional random numbers add clarity without hurting length.",
    ],
    goodExample: "cobalt-lantern-quartz-harbor-prism",
    avoidExample: "MayTheForceBeWithYou (famous quote)",
    icon: KeyRound,
  },
  {
    id: "password-breaches",
    number: "08",
    title: "Password breaches",
    summary:
      "When a company database is compromised, leaked password lists circulate online—making breach monitoring essential.",
    details: [
      "Use privacy-preserving tools like CRYPTORA's k-Anonymity Breach Checker, which shares only a 5-character SHA-1 prefix.",
      "If any account is breached, change that password everywhere you ever reused it and enable 2FA.",
    ],
    goodExample: "Check exposure via k-anonymity & rotate leaked credentials",
    avoidExample: "Keeping an exposed password because 'nobody noticed'",
    icon: DatabaseZap,
  },
  {
    id: "safe-habits",
    number: "09",
    title: "Safe online habits",
    summary:
      "Strong passwords work best alongside phishing awareness, device updates, and careful browser hygiene.",
    details: [
      "Verify website domains before typing credentials, especially from unexpected emails or urgent messages.",
      "Lock your devices with strong passcodes and keep operating systems and browsers patched.",
    ],
    goodExample: "Navigate directly to official bookmarks before signing in",
    avoidExample: "Entering passwords after clicking urgent SMS links",
    icon: Lock,
  },
  {
    id: "create-maintain",
    number: "10",
    title: "How to create and maintain stronger passwords",
    summary:
      "Upgrade your highest-risk accounts first—email, banking, cloud storage, and social logins—step by step.",
    details: [
      "Start with a password manager, generate unique 16+ character secrets for top accounts, and enable 2FA.",
      "You don't need to rotate strong unique passwords arbitrarily unless a breach or compromise is suspected.",
    ],
    goodExample: "Unique high-entropy passwords + 2FA + breach awareness",
    avoidExample: "Rotating weak passwords by incrementing the year",
    icon: BookOpen,
  },
];

const HABIT_CHECK_QUIZ = [
  {
    id: "q1",
    prompt: "Which credential is stronger against automated cracking?",
    options: [
      { label: "P@ssw0rd2026!", correct: false },
      { label: "timber-nebula-quartz-harbor-velvet", correct: true },
    ],
    explanation:
      "Five randomly selected unrelated words (~35+ characters) provide vastly more resistance than a predictable dictionary word with leetspeak and a year.",
  },
  {
    id: "q2",
    prompt: "What happens if you reuse one strong password on 10 websites?",
    options: [
      {
        label: "If any 1 of those 10 sites leaks, attackers can try it on the other 9.",
        correct: true,
      },
      {
        label: "Nothing, because strong passwords cannot be reused by bots.",
        correct: false,
      },
    ],
    explanation:
      "Credential-stuffing bots replay leaked credentials automatically—uniqueness per account is just as important as strength.",
  },
];

export default function LearnPage() {
  const { playSound } = useCryptora();
  const [openTopic, setOpenTopic] = useState<string>("what-makes-strong");
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <span className="section-label">
            Interactive Cybersecurity Curriculum
          </span>
          <h1 className="section-title text-3xl sm:text-4xl">
            Learn About <strong>Password Security</strong>
          </h1>
          <p className="text-sm text-[var(--text-secondary)] max-w-2xl">
            Short, practical lessons designed to help anyone understand how
            modern password attacks work and how to protect digital accounts
            effortlessly.
          </p>
        </div>

        <Link
          href="/checker"
          onClick={() => playSound("click")}
          className="self-start sm:self-auto btn-pill-primary !py-2 !px-4 text-xs"
        >
          <span>Practice in Checker</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* 10 Interactive Educational Topic Cards */}
      <section aria-label="10 password security topics" className="space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {TOPICS.map((topic) => {
            const Icon = topic.icon;
            const isOpen = openTopic === topic.id;
            return (
              <article
                key={topic.id}
                className={`glass-panel rounded-2xl transition-all overflow-hidden ${
                  isOpen ? "border-[var(--border-accent)]" : ""
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => {
                    playSound("click");
                    setOpenTopic(isOpen ? "" : topic.id);
                  }}
                  className="w-full text-left p-5 flex items-start justify-between gap-3 cursor-pointer"
                >
                  <div className="flex items-start gap-3">
                    <div className="h-9 w-9 rounded-xl bg-[var(--accent-soft)] border border-[var(--border-accent)] flex items-center justify-center shrink-0 text-[var(--accent-electric)]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div>
                      <span className="font-mono-code text-[10px] font-bold text-[var(--accent-gold)]">
                        TOPIC {topic.number}
                      </span>
                      <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                        {topic.title}
                      </h2>
                      <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
                        {topic.summary}
                      </p>
                    </div>
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform mt-1 ${
                      isOpen ? "rotate-180 text-[var(--accent-electric)]" : ""
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 pt-1 space-y-3 border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)]/45">
                    <ul className="space-y-1.5 text-xs text-[var(--text-secondary)] leading-relaxed pt-2">
                      {topic.details.map((d, idx) => (
                        <li key={idx}>• {d}</li>
                      ))}
                    </ul>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11px]">
                      <div className="rounded-xl border border-emerald-500/30 bg-[var(--strength-green-bg)] p-2.5">
                        <p className="font-bold text-[var(--strength-green)]">
                          Safer Practice
                        </p>
                        <p className="text-[var(--text-primary)] mt-0.5 font-mono-code">
                          {topic.goodExample}
                        </p>
                      </div>
                      <div className="rounded-xl border border-rose-500/30 bg-[var(--strength-red-bg)] p-2.5">
                        <p className="font-bold text-[var(--strength-red)]">
                          Risky Habit
                        </p>
                        <p className="text-[var(--text-primary)] mt-0.5 font-mono-code">
                          {topic.avoidExample}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* Small Interactive Learning Activity */}
      <section
        aria-label="Quick knowledge check"
        className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4"
      >
        <div>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--accent-gold)]">
            Interactive Learning Check
          </span>
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Test Your Password Instincts
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {HABIT_CHECK_QUIZ.map((q) => {
            const selected = quizAnswers[q.id];
            return (
              <div
                key={q.id}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 space-y-3"
              >
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  {q.prompt}
                </p>
                <div className="space-y-2">
                  {q.options.map((opt, idx) => {
                    const isPicked = selected === idx;
                    return (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => {
                          setQuizAnswers((prev) => ({ ...prev, [q.id]: idx }));
                          playSound(opt.correct ? "success" : "warn");
                        }}
                        className={`w-full text-left rounded-xl px-3.5 py-2.5 text-xs border transition-colors cursor-pointer ${
                          isPicked
                            ? opt.correct
                              ? "border-emerald-500/50 bg-[var(--strength-green-bg)] text-[var(--text-primary)]"
                              : "border-rose-500/50 bg-[var(--strength-red-bg)] text-[var(--text-primary)]"
                            : "border-[var(--border-subtle)] bg-[var(--bg-solid)] text-[var(--text-secondary)] hover:border-[var(--border-accent)]"
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
                {selected !== undefined && (
                  <p className="text-xs text-[var(--text-secondary)] flex items-start gap-1.5 pt-1">
                    <CheckCircle2 className="h-3.5 w-3.5 mt-0.5 shrink-0 text-[var(--accent-electric)]" />
                    <span>{q.explanation}</span>
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Learn with CRYPTORA AI Section */}
      <CryptoraAiChat
        variant="education"
        suggestedQuestions={[
          "Explain why length beats symbols in simple words",
          "What is a passphrase with a safe example?",
          "Why is SMS 2FA weaker than an authenticator app?",
          "How should I start using a password manager?",
        ]}
      />

      <SecurityTipsWidget />
    </div>
  );
}
