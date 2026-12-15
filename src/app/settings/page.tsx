"use client";

import React, { useEffect, useState } from "react";
import {
  Accessibility,
  Bot,
  Eraser,
  Info,
  Lock,
  Moon,
  RotateCcw,
  Sliders,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useCryptora } from "@/context/CryptoraContext";
import { PrivacyBanner } from "@/components/ui/PrivacyBanner";

export default function SettingsPage() {
  const {
    settings,
    updateSetting,
    resetPreferences,
    playSound,
    triggerGlobalClear,
  } = useCryptora();

  const [aiStatus, setAiStatus] = useState<{
    configured: boolean;
    mode: string;
    model: string;
  } | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/ai")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data) setAiStatus(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const flashNotice = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 2600);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <span className="section-label">Preferences & Transparency</span>
          <h1 className="section-title text-3xl sm:text-4xl">
            Settings <strong>Centre</strong>
          </h1>
          <p className="text-sm text-[var(--text-secondary)] max-w-2xl">
            Customize appearance, sound cues, animations, accessibility, and
            inspect CRYPTORA&apos;s privacy & AI service disclosures. Only
            non-sensitive UI preferences are stored locally.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            resetPreferences();
            flashNotice("Preferences restored to defaults.");
          }}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--border-accent)] px-3.5 py-2 text-xs font-semibold text-[var(--text-secondary)] cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Reset Preferences
        </button>
      </div>

      {statusMessage && (
        <div
          role="status"
          className="rounded-xl border border-emerald-500/35 bg-[var(--strength-green-bg)] px-4 py-2.5 text-xs font-semibold text-[var(--strength-green)]"
        >
          {statusMessage}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Appearance */}
        <section className="glass-panel rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Sun className="h-4 w-4 text-[var(--accent-gold)]" />
            <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
              Appearance
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                updateSetting("theme", "dark");
                playSound("click");
              }}
              aria-pressed={settings.theme === "dark"}
              className={`rounded-xl p-3.5 border text-left transition-all cursor-pointer ${
                settings.theme === "dark"
                  ? "border-[var(--border-accent)] bg-[var(--accent-soft)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
              }`}
            >
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                <Moon className="h-4 w-4 text-[var(--accent-electric)]" />
                Dark Mode
              </div>
              <p className="text-xs text-[var(--text-muted)] mt-1">
                Default midnight-blue intelligence theme.
              </p>
            </button>

            <button
              type="button"
              onClick={() => {
                updateSetting("theme", "light");
                playSound("click");
              }}
              aria-pressed={settings.theme === "light"}
              className={`rounded-xl p-3.5 border text-left transition-all cursor-pointer ${
                settings.theme === "light"
                  ? "border-[var(--border-accent)] bg-[var(--accent-soft)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
              }`}
            >
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                <Sun className="h-4 w-4 text-[var(--accent-gold)]" />
                Light Mode
              </div>
              <p className="text-xs text-[var(--text-muted)] mt-1">
                High-clarity daylight workspace surface.
              </p>
            </button>
          </div>
        </section>

        {/* Sounds */}
        <section className="glass-panel rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {settings.soundEnabled ? (
                <Volume2 className="h-4 w-4 text-[var(--accent-electric)]" />
              ) : (
                <VolumeX className="h-4 w-4 text-[var(--text-muted)]" />
              )}
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                Interaction Sounds
              </h2>
            </div>
            <span className="text-[11px] font-semibold text-[var(--text-muted)]">
              {settings.soundEnabled ? "Enabled" : "Muted (Default)"}
            </span>
          </div>

          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            Subtle synthesized Web Audio feedback for actions. Kept muted by
            default for a restrained, distraction-free experience.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                const next = !settings.soundEnabled;
                updateSetting("soundEnabled", next);
                if (next) {
                  setTimeout(() => playSound("success"), 40);
                }
              }}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold border cursor-pointer ${
                settings.soundEnabled
                  ? "border-[var(--border-accent)] bg-[var(--accent-soft)] text-[var(--accent-electric)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)]"
              }`}
            >
              {settings.soundEnabled ? (
                <>
                  <VolumeX className="h-3.5 w-3.5" />
                  Mute Sounds
                </>
              ) : (
                <>
                  <Volume2 className="h-3.5 w-3.5" />
                  Enable Subtle Sounds
                </>
              )}
            </button>

            {settings.soundEnabled && (
              <button
                type="button"
                onClick={() => playSound("success")}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] cursor-pointer"
              >
                Preview Cue
              </button>
            )}
          </div>
        </section>

        {/* Animations & Accessibility */}
        <section className="glass-panel rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Accessibility className="h-4 w-4 text-[var(--accent-electric)]" />
            <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
              Animations & Accessibility
            </h2>
          </div>

          <div className="space-y-3">
            <div>
              <label
                htmlFor="motion-select"
                className="block text-xs font-semibold text-[var(--text-primary)] mb-1.5"
              >
                Motion & Transition Preference
              </label>
              <select
                id="motion-select"
                value={settings.motion}
                onChange={(e) =>
                  updateSetting(
                    "motion",
                    e.target.value as typeof settings.motion
                  )
                }
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-solid)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
              >
                <option value="system">
                  Follow System Reduced-Motion Setting (Recommended)
                </option>
                <option value="reduced">
                  Reduced Motion (Minimize Animations)
                </option>
                <option value="full">Full Lightweight Animations</option>
              </select>
            </div>

            <label className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5 cursor-pointer">
              <div>
                <p className="text-xs sm:text-sm font-semibold text-[var(--text-primary)]">
                  Enhanced Readability Scale
                </p>
                <p className="text-xs text-[var(--text-muted)]">
                  Increases base font size and line spacing across pages.
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.readableText}
                onChange={(e) =>
                  updateSetting("readableText", e.target.checked)
                }
                className="h-4 w-4 accent-[var(--accent-blue)]"
              />
            </label>
          </div>
        </section>

        {/* Password Controls */}
        <section className="glass-panel rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Sliders className="h-4 w-4 text-[var(--accent-gold)]" />
            <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
              Password Input Controls
            </h2>
          </div>

          <label className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5 cursor-pointer">
            <div>
              <p className="text-xs sm:text-sm font-semibold text-[var(--text-primary)]">
                Enable First-Letter Local Hint by Default
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                Shows only the first character locally on the Checker page;
                remains hidden by default when off.
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.defaultVisibility === "first-letter"}
              onChange={(e) =>
                updateSetting(
                  "defaultVisibility",
                  e.target.checked ? "first-letter" : "hidden"
                )
              }
              className="h-4 w-4 accent-[var(--accent-blue)]"
            />
          </label>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => {
                triggerGlobalClear();
                flashNotice("All temporary password & chat inputs cleared.");
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--strength-red)]/45 px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] cursor-pointer"
            >
              <Eraser className="h-3.5 w-3.5" />
              Clear Temporary Inputs
            </button>

            <button
              type="button"
              onClick={() => updateSetting("onboardingCompleted", false)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--border-accent)] px-3.5 py-2 text-xs font-semibold text-[var(--text-secondary)] cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
              Replay Welcome Intro
            </button>
          </div>
        </section>

        {/* AI Settings */}
        <section className="glass-panel rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Bot className="h-4 w-4 text-[var(--accent-electric)]" />
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                CRYPTORA AI Settings
              </h2>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono-code font-medium bg-[var(--accent-gold-soft)] text-[var(--accent-gold)] border border-[var(--border-gold)]">
              {aiStatus?.configured
                ? "OpenAI Configured"
                : "Coming Soon"}
            </span>
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5 text-xs space-y-1 text-[var(--text-secondary)]">
            <p>
              <strong className="text-[var(--text-primary)]">
                Backend Status:
              </strong>{" "}
              {aiStatus
                ? aiStatus.configured
                  ? `Connected via OpenAI Responses API (${aiStatus.model})`
                  : "Coming soon — I'll integrate the live AI API later (currently previewing with built-in educational responses)."
                : "Checking server configuration..."}
            </p>
            <p className="text-[var(--text-muted)]">
              API secrets are read strictly on the server and never exposed to
              browser code.
            </p>
          </div>

          <label className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5 cursor-pointer">
            <div>
              <p className="text-xs sm:text-sm font-semibold text-[var(--text-primary)]">
                Short Response Mode (40–80 words)
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                Keeps CRYPTORA AI answers concise and token-efficient.
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.aiShortMode}
              onChange={(e) => updateSetting("aiShortMode", e.target.checked)}
              className="h-4 w-4 accent-[var(--accent-blue)]"
            />
          </label>
        </section>

        {/* Privacy & External Service Disclosures */}
        <section className="glass-panel rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-[var(--strength-green)]" />
            <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
              Privacy & External Service Disclosures
            </h2>
          </div>

          <PrivacyBanner compact />

          <ul className="space-y-2 text-xs text-[var(--text-secondary)] leading-relaxed">
            <li>
              <strong className="text-[var(--text-primary)]">
                Local Engine:
              </strong>{" "}
              Strength analysis, password generation, side-by-side comparison,
              and PDF creation run 100% in your browser.
            </li>
            <li>
              <strong className="text-[var(--text-primary)]">
                Have I Been Pwned Range API:
              </strong>{" "}
              Only the first 5 hex characters of a locally computed SHA-1 hash
              leave your device when you explicitly run a breach check.
            </li>
            <li>
              <strong className="text-[var(--text-primary)]">
                CRYPTORA AI:
              </strong>{" "}
              Only the educational question you submit in the chat box is sent
              to <code className="font-mono-code">/api/ai</code>. Passwords from
              the Checker or Comparison tools are never attached.
            </li>
          </ul>
        </section>
      </div>

      {/* About CRYPTORA */}
      <section className="glass-panel rounded-2xl p-5 sm:p-6 space-y-2">
        <div className="flex items-center gap-2">
          <Info className="h-4 w-4 text-[var(--accent-gold)]" />
          <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
            About CRYPTORA
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
          <strong>CRYPTORA v1.0.0</strong> —{" "}
          <em>Smarter Passwords. Safer Digital Lives.</em> Built with Next.js
          (App Router), TypeScript, Tailwind CSS,{" "}
          <code className="font-mono-code">@zxcvbn-ts</code>, Web Crypto API,
          and jsPDF, designed for zero-account privacy and clean deployment on
          Vercel.
        </p>
      </section>
    </div>
  );
}
