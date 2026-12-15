"use client";

import React from "react";
import { Lock } from "lucide-react";

interface PrivacyBannerProps {
  compact?: boolean;
  extraNote?: string;
}

export const PRIVACY_BANNER_TEXT =
  "Your Privacy Matters: Cryptora processes your password locally in your browser. Your password is never stored or shared. Password analysis happens on your device.";

export function PrivacyBanner({ compact = false, extraNote }: PrivacyBannerProps) {
  return (
    <div
      role="status"
      className={`rounded-xl border border-[var(--border-accent)] bg-[var(--accent-soft)] ${
        compact ? "px-3.5 py-2.5" : "px-4 py-3.5"
      } flex items-start gap-3`}
    >
      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--bg-solid)] text-[var(--accent-electric)] border border-[var(--border-accent)]">
        <Lock className="h-3.5 w-3.5" aria-hidden="true" />
      </span>
      <div className="space-y-1 text-xs sm:text-sm leading-relaxed text-[var(--text-secondary)]">
        <p className="font-medium text-[var(--text-primary)]">
          {PRIVACY_BANNER_TEXT}
        </p>
        {extraNote && (
          <p className="text-xs text-[var(--text-muted)]">{extraNote}</p>
        )}
      </div>
    </div>
  );
}
