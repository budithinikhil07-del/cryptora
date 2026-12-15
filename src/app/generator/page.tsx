"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Check,
  Copy,
  Eraser,
  Info,
  KeyRound,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useCryptora } from "@/context/CryptoraContext";
import {
  generateSecurePassword,
  type PasswordGeneratorOptions,
} from "@/lib/security/passwordGenerator";
import { analyzePassword } from "@/lib/security/passwordAnalyzer";
import { PrivacyBanner } from "@/components/ui/PrivacyBanner";
import { StrengthMeter } from "@/components/security/StrengthMeter";

const DEFAULT_OPTS: PasswordGeneratorOptions = {
  mode: "random",
  length: 18,
  uppercase: true,
  lowercase: true,
  numbers: true,
  symbols: true,
  excludeConfusing: false,
  wordCount: 5,
  separator: "-",
  capitalizeWords: false,
  includePassphraseNumber: false,
  excludeKeyword: "",
};

export default function GeneratorPage() {
  const { playSound, clearSignal } = useCryptora();
  const [opts, setOpts] = useState<PasswordGeneratorOptions>(DEFAULT_OPTS);
  const [generated, setGenerated] = useState<string>("");
  const [poolEntropy, setPoolEntropy] = useState<number>(0);
  const [excludedApplied, setExcludedApplied] = useState<boolean>(false);
  const [copied, setCopied] = useState(false);

  const runGenerate = useCallback(
    (nextOpts: PasswordGeneratorOptions, withSound = false) => {
      try {
        const res = generateSecurePassword(nextOpts);
        setGenerated(res.value);
        setPoolEntropy(res.estimatedPoolEntropyBits);
        setExcludedApplied(res.excludedTermApplied);
        if (withSound) playSound("success");
      } catch {
        playSound("warn");
      }
    },
    [playSound]
  );

  useEffect(() => {
    runGenerate(DEFAULT_OPTS, false);
    return () => {
      setGenerated("");
    };
  }, [runGenerate]);

  useEffect(() => {
    if (clearSignal > 0) {
      setGenerated("");
      setOpts((prev) => ({ ...prev, excludeKeyword: "" }));
    }
  }, [clearSignal]);

  const analysis = useMemo(() => analyzePassword(generated), [generated]);

  const updateOpt = <K extends keyof PasswordGeneratorOptions>(
    key: K,
    value: PasswordGeneratorOptions[K]
  ) => {
    const next = { ...opts, [key]: value };
    setOpts(next);
    runGenerate(next, false);
  };

  const handleCopy = async () => {
    if (!generated) return;
    try {
      await navigator.clipboard.writeText(generated);
      setCopied(true);
      playSound("success");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      playSound("warn");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <span className="section-label">
            Web Crypto CSPRNG (crypto.getRandomValues)
          </span>
          <h1 className="section-title text-3xl sm:text-4xl">
            Cryptographic Password <strong>Generator</strong>
          </h1>
          <p className="text-sm text-[var(--text-secondary)] max-w-2xl">
            Generate unbiased, cryptographically random passwords and memorable
            passphrases locally on your device. Generated secrets are never
            saved or transmitted.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setGenerated("");
            setOpts((prev) => ({ ...prev, excludeKeyword: "" }));
            playSound("clear");
          }}
          className="self-start sm:self-auto btn-pill-ghost !py-2 !px-4 text-xs cursor-pointer"
        >
          <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
          Clear Output
        </button>
      </div>

      <PrivacyBanner />

      {/* Generated Output Panel */}
      <section className="glass-panel rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex rounded-xl p-1 bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={() => {
                playSound("click");
                updateOpt("mode", "random");
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                opts.mode === "random"
                  ? "bg-[var(--accent-blue)] text-white"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              Random Characters
            </button>
            <button
              type="button"
              onClick={() => {
                playSound("click");
                updateOpt("mode", "passphrase");
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                opts.mode === "passphrase"
                  ? "bg-[var(--accent-blue)] text-white"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              Memorable Passphrase
            </button>
          </div>

          <span className="text-xs font-mono-code text-[var(--accent-gold)]">
            Theoretical Pool Entropy: ~{poolEntropy} bits
          </span>
        </div>

        {/* Display Field */}
        <div className="rounded-xl border border-[var(--border-accent)] bg-[var(--bg-solid)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p
            aria-live="polite"
            className="font-mono-code text-base sm:text-lg text-[var(--text-primary)] break-all select-all"
          >
            {generated || "Click 'Generate Strong Password' to create a secret."}
          </p>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={!generated}
              onClick={() => void handleCopy()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--border-accent)] disabled:opacity-45 px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[var(--strength-green)]" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy Password</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Primary Action Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => runGenerate(opts, true)}
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-blue)] hover:bg-blue-500 text-white font-semibold text-sm px-5 py-2.5 shadow-lg shadow-blue-600/25 transition-colors cursor-pointer"
          >
            <KeyRound className="h-4 w-4" aria-hidden="true" />
            <span>Generate Strong Password</span>
          </button>

          <button
            type="button"
            onClick={() => runGenerate(opts, true)}
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--border-accent)] text-[var(--text-primary)] font-semibold text-sm px-4 py-2.5 transition-colors cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Generate Another</span>
          </button>

          {excludedApplied && (
            <span className="inline-flex items-center gap-1 text-xs text-[var(--strength-green)] bg-[var(--strength-green-bg)] px-3 py-1.5 rounded-lg">
              <ShieldCheck className="h-3.5 w-3.5" />
              Exclusion term filtered out
            </span>
          )}
        </div>

        <StrengthMeter analysis={analysis} compact />
      </section>

      {/* Options + Security Explanation */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 glass-panel rounded-2xl p-5 sm:p-6 space-y-5">
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Generator Customisation
          </h2>

          {opts.mode === "random" ? (
            <div className="space-y-5">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <label
                    htmlFor="gen-length"
                    className="font-semibold text-[var(--text-primary)]"
                  >
                    Password Length
                  </label>
                  <span className="font-mono-code font-bold text-[var(--accent-electric)]">
                    {opts.length} characters
                  </span>
                </div>
                <input
                  id="gen-length"
                  type="range"
                  min={8}
                  max={64}
                  value={opts.length}
                  onChange={(e) => updateOpt("length", Number(e.target.value))}
                  className="w-full accent-[var(--accent-blue)] cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-[var(--text-muted)]">
                  <span>8 (min)</span>
                  <span>16+ recommended</span>
                  <span>64 (max)</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    key: "uppercase" as const,
                    label: "Uppercase Letters (A–Z)",
                  },
                  {
                    key: "lowercase" as const,
                    label: "Lowercase Letters (a–z)",
                  },
                  { key: "numbers" as const, label: "Numbers (0–9)" },
                  {
                    key: "symbols" as const,
                    label: "Special Symbols (!@#$...)",
                  },
                  {
                    key: "excludeConfusing" as const,
                    label: "Exclude Confusing Characters (0, O, 1, l, I)",
                  },
                ].map((toggle) => (
                  <label
                    key={toggle.key}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3 cursor-pointer"
                  >
                    <span className="text-xs sm:text-sm font-medium text-[var(--text-primary)]">
                      {toggle.label}
                    </span>
                    <input
                      type="checkbox"
                      checked={opts[toggle.key]}
                      onChange={(e) => updateOpt(toggle.key, e.target.checked)}
                      className="h-4 w-4 accent-[var(--accent-blue)]"
                    />
                  </label>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <label
                    htmlFor="gen-words"
                    className="font-semibold text-[var(--text-primary)]"
                  >
                    Word Count
                  </label>
                  <span className="font-mono-code font-bold text-[var(--accent-electric)]">
                    {opts.wordCount} words
                  </span>
                </div>
                <input
                  id="gen-words"
                  type="range"
                  min={3}
                  max={8}
                  value={opts.wordCount}
                  onChange={(e) =>
                    updateOpt("wordCount", Number(e.target.value))
                  }
                  className="w-full accent-[var(--accent-blue)] cursor-pointer"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3 flex items-center justify-between gap-3">
                  <label
                    htmlFor="gen-sep"
                    className="text-xs sm:text-sm font-medium text-[var(--text-primary)]"
                  >
                    Word Separator
                  </label>
                  <select
                    id="gen-sep"
                    value={opts.separator}
                    onChange={(e) =>
                      updateOpt(
                        "separator",
                        e.target.value as PasswordGeneratorOptions["separator"]
                      )
                    }
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-solid)] px-2.5 py-1 text-xs font-mono-code text-[var(--text-primary)]"
                  >
                    <option value="-">Hyphen (-)</option>
                    <option value=".">Period (.)</option>
                    <option value="_">Underscore (_)</option>
                    <option value=" ">Space ( )</option>
                  </select>
                </div>

                <label className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3 cursor-pointer">
                  <span className="text-xs sm:text-sm font-medium text-[var(--text-primary)]">
                    Capitalize Words
                  </span>
                  <input
                    type="checkbox"
                    checked={opts.capitalizeWords}
                    onChange={(e) =>
                      updateOpt("capitalizeWords", e.target.checked)
                    }
                    className="h-4 w-4 accent-[var(--accent-blue)]"
                  />
                </label>

                <label className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3 cursor-pointer sm:col-span-2">
                  <span className="text-xs sm:text-sm font-medium text-[var(--text-primary)]">
                    Append Random 2-Digit Number to One Word
                  </span>
                  <input
                    type="checkbox"
                    checked={opts.includePassphraseNumber}
                    onChange={(e) =>
                      updateOpt("includePassphraseNumber", e.target.checked)
                    }
                    className="h-4 w-4 accent-[var(--accent-blue)]"
                  />
                </label>
              </div>
            </div>
          )}

          {/* Optional Keyword Exclusion */}
          <div className="pt-4 border-t border-[var(--border-subtle)] space-y-2">
            <label
              htmlFor="exclude-keyword"
              className="block text-sm font-semibold text-[var(--text-primary)]"
            >
              Optional Personal Keyword Exclusion (Never Embedded)
            </label>
            <input
              id="exclude-keyword"
              type="text"
              maxLength={40}
              value={opts.excludeKeyword ?? ""}
              onChange={(e) => updateOpt("excludeKeyword", e.target.value)}
              placeholder="e.g., your name, brand, or birth year to guarantee exclusion"
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-solid)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-electric)] focus:outline-none"
            />
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              Unlike unsafe generators that mutate your name or birthday with
              numbers and symbols, CRYPTORA uses any entered term strictly as an{" "}
              <strong className="text-[var(--text-secondary)]">
                exclusion filter
              </strong>{" "}
              and generates completely unrelated random secrets.
            </p>
          </div>
        </section>

        {/* Security Explanation Card */}
        <aside className="glass-panel rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Info
              className="h-4 w-4 text-[var(--accent-electric)]"
              aria-hidden="true"
            />
            <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
              Why This Method Works
            </h2>
          </div>

          <div className="space-y-3 text-xs text-[var(--text-secondary)] leading-relaxed">
            <div className="rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-3.5 space-y-1">
              <p className="font-semibold text-[var(--text-primary)]">
                Rejection-Sampled CSPRNG
              </p>
              <p>
                Uses the browser&apos;s hardware-backed{" "}
                <code className="font-mono-code text-[var(--accent-electric)]">
                  crypto.getRandomValues()
                </code>{" "}
                with modulo-bias elimination rather than predictable{" "}
                <code className="font-mono-code">Math.random()</code>.
              </p>
            </div>

            <div className="rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-3.5 space-y-1">
              <p className="font-semibold text-[var(--text-primary)]">
                Why Personal Details Are Unsafe
              </p>
              <p>
                Names, pets, favorite teams, and birthdays are the first patterns
                guessed by targeted cracking rules—even when disguised with
                &ldquo;@&rdquo;, &ldquo;3&rdquo;, or trailing digits.
              </p>
            </div>

            <div className="rounded-xl bg-[var(--accent-gold-soft)] border border-[var(--accent-gold)]/25 p-3.5 flex items-start gap-2">
              <Sparkles
                className="h-4 w-4 mt-0.5 shrink-0 text-[var(--accent-gold)]"
                aria-hidden="true"
              />
              <p>
                Always keep a pure random generation mode for critical logins
                and store unique passwords inside a reputable password manager.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
