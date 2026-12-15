"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertOctagon,
  CheckCircle2,
  Eraser,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Radar,
  RefreshCw,
  ShieldAlert,
} from "lucide-react";
import { useCryptora } from "@/context/CryptoraContext";
import {
  checkPasswordBreach,
  type BreachCheckResult,
} from "@/lib/security/hibpChecker";
import { PrivacyBanner } from "@/components/ui/PrivacyBanner";

export default function BreachCheckPage() {
  const { playSound, clearSignal } = useCryptora();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState<BreachCheckResult | null>(null);

  useEffect(() => {
    if (clearSignal > 0) {
      setPassword("");
      setShowPassword(false);
      setResult(null);
    }
  }, [clearSignal]);

  useEffect(() => {
    return () => {
      setPassword("");
    };
  }, []);

  const runCheck = async () => {
    if (!password || checking) return;
    setChecking(true);
    playSound("click");
    const res = await checkPasswordBreach(password);
    setResult(res);
    setChecking(false);

    if (res.status === "found" || res.status === "error") {
      playSound("warn");
    } else {
      playSound("success");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <span className="section-label">
            Have I Been Pwned • k-Anonymity Protocol
          </span>
          <h1 className="section-title text-3xl sm:text-4xl">
            Password Breach <strong>Checker</strong>
          </h1>
          <p className="text-sm text-[var(--text-secondary)] max-w-2xl">
            Verify whether a password appears in known public data breaches
            without ever sending the password or its full hash over the network.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setPassword("");
            setShowPassword(false);
            setResult(null);
            playSound("clear");
          }}
          className="self-start sm:self-auto btn-pill-ghost !py-2 !px-4 text-xs cursor-pointer"
        >
          <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
          Clear Input
        </button>
      </div>

      <PrivacyBanner extraNote="Breach checking computes a SHA-1 hash locally in your browser and sends ONLY the first 5 characters (the hash prefix) to the Have I Been Pwned Pwned Passwords range API. Matching suffixes are compared locally on your device." />

      {/* Lookup Form */}
      <section className="glass-panel rounded-2xl p-5 sm:p-6 space-y-5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void runCheck();
          }}
          className="space-y-4"
        >
          <label
            htmlFor="breach-password-input"
            className="block text-sm font-semibold text-[var(--text-primary)]"
          >
            Password to check privately against known breach corpora
          </label>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1 flex items-center">
              <input
                id="breach-password-input"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (result) setResult(null);
                }}
                autoComplete="off"
                spellCheck={false}
                placeholder="Enter password to check locally..."
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-solid)] pl-4 pr-11 py-3 font-mono-code text-sm text-[var(--text-primary)] placeholder:font-sans placeholder:text-[var(--text-muted)] focus:border-[var(--accent-electric)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Reveal password"}
                className="absolute right-2 p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>

            <button
              type="submit"
              disabled={!password || checking}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent-blue)] hover:bg-blue-500 disabled:opacity-45 disabled:cursor-not-allowed text-white font-semibold text-sm px-5 py-3 shadow-lg shadow-blue-600/25 transition-colors cursor-pointer shrink-0"
            >
              {checking ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Checking Prefix...</span>
                </>
              ) : (
                <>
                  <Radar className="h-4 w-4" />
                  <span>Check Breach Exposure</span>
                </>
              )}
            </button>
          </div>
        </form>

        {/* Result States */}
        {checking && (
          <div
            role="status"
            className="rounded-xl border border-[var(--border-accent)] bg-[var(--accent-soft)] p-4 flex items-center gap-3 text-xs sm:text-sm text-[var(--text-secondary)]"
          >
            <Loader2 className="h-4 w-4 animate-spin text-[var(--accent-electric)] shrink-0" />
            <span>
              Hashing locally with SHA-1 and querying anonymous 5-character
              prefix range...
            </span>
          </div>
        )}

        {!checking && result?.status === "found" && (
          <div
            role="alert"
            className="rounded-2xl border border-rose-500/40 bg-[var(--strength-red-bg)] p-5 space-y-3"
          >
            <div className="flex items-start gap-3">
              <AlertOctagon className="h-6 w-6 shrink-0 text-[var(--strength-red)] mt-0.5" />
              <div className="space-y-1">
                <h2 className="font-display text-lg font-bold text-[var(--strength-red)]">
                  Exposed in Known Data Breaches (
                  {result.count.toLocaleString()} times)
                </h2>
                <p className="text-xs sm:text-sm text-[var(--text-primary)] leading-relaxed">
                  This exact password has appeared{" "}
                  <strong>{result.count.toLocaleString()}</strong> times in
                  previously leaked databases. Attackers actively test exposed
                  passwords in automated credential-stuffing attacks.
                </p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Do not use this password on any account. Replace it
                  immediately with a unique, randomly generated password or
                  passphrase.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-rose-500/20">
              <span className="font-mono-code text-[11px] text-[var(--text-muted)]">
                Anonymous prefix queried: {result.prefix}•••••
              </span>
              <Link
                href="/generator"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-blue)] text-white text-xs font-semibold px-3.5 py-2"
              >
                <KeyRound className="h-3.5 w-3.5" />
                Generate Replacement
              </Link>
            </div>
          </div>
        )}

        {!checking && result?.status === "not-found" && (
          <div
            role="status"
            className="rounded-2xl border border-emerald-500/35 bg-[var(--strength-green-bg)] p-5 space-y-2.5"
          >
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-6 w-6 shrink-0 text-[var(--strength-green)] mt-0.5" />
              <div className="space-y-1">
                <h2 className="font-display text-lg font-bold text-[var(--strength-green)]">
                  No Match Found in Checked Breach Corpus
                </h2>
                <p className="text-xs sm:text-sm text-[var(--text-primary)] leading-relaxed">
                  This password did not match any hash in the Have I Been Pwned
                  Pwned Passwords database during this lookup.
                </p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Important: No match does not guarantee that a password has
                  never been exposed in an undisclosed breach or that it is
                  strong. Always pair breach checking with local strength
                  analysis and unique passwords per account.
                </p>
              </div>
            </div>
            <p className="font-mono-code text-[11px] text-[var(--text-muted)] pt-1">
              Anonymous prefix queried: {result.prefix}•••••
            </p>
          </div>
        )}

        {!checking && result?.status === "error" && (
          <div
            role="alert"
            className="rounded-2xl border border-amber-500/35 bg-[var(--strength-yellow-bg)] p-5 space-y-3"
          >
            <div className="flex items-start gap-3">
              <ShieldAlert className="h-5 w-5 shrink-0 text-[var(--strength-yellow)] mt-0.5" />
              <div className="space-y-1">
                <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                  Breach Lookup Unavailable
                </h2>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
                  {result.errorMessage}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void runCheck()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-solid)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry Lookup
            </button>
          </div>
        )}
      </section>

      {/* k-Anonymity Visual Walkthrough */}
      <section className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
          How k-Anonymity Protects Your Password
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              step: "01",
              title: "Local SHA-1 Hash",
              desc: "Your browser computes a 40-character hexadecimal SHA-1 hash entirely in memory. Your raw password never leaves this step.",
            },
            {
              step: "02",
              title: "5-Character Prefix Only",
              desc: "Only the first 5 characters (e.g., A94A8) are sent to Have I Been Pwned, matching hundreds of unrelated hashes.",
            },
            {
              step: "03",
              title: "Local Suffix Matching",
              desc: "Your browser inspects the returned suffix list locally to check for a match—nobody can reconstruct your input.",
            },
          ].map((item) => (
            <div
              key={item.step}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 space-y-1.5"
            >
              <span className="font-mono-code text-xs font-bold text-[var(--accent-gold)]">
                STEP {item.step}
              </span>
              <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                {item.title}
              </h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
