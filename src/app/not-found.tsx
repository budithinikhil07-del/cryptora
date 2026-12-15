import Link from "next/link";
import { ArrowLeft, Bot, Activity } from "lucide-react";
import { CryptoraLogo } from "@/components/brand/CryptoraLogo";

export default function NotFound() {
  return (
    <div className="min-h-[65vh] flex items-center justify-center px-4">
      <div className="glass-panel rounded-3xl p-8 max-w-lg w-full text-center space-y-5">
        <div className="flex justify-center">
          <CryptoraLogo variant="mark" size="xl" animated />
        </div>

        <div className="space-y-2">
          <span className="font-mono-code text-xs font-bold uppercase tracking-widest text-[var(--accent-gold)]">
            Error 404 • Route Not Found
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
            Unrecognized Security Sector
          </h1>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            The page you requested does not exist or may have moved. Return to
            the CRYPTORA Security Dashboard or jump directly to one of the core
            tools below.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-blue)] hover:bg-blue-500 text-white font-semibold text-sm px-4 py-2.5 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Dashboard</span>
          </Link>
          <Link
            href="/checker"
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--border-accent)] text-[var(--text-primary)] font-semibold text-sm px-4 py-2.5 transition-colors"
          >
            <Activity className="h-4 w-4 text-[var(--accent-electric)]" />
            <span>Strength Checker</span>
          </Link>
          <Link
            href="/assistant"
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--border-accent)] text-[var(--text-primary)] font-semibold text-sm px-4 py-2.5 transition-colors"
          >
            <Bot className="h-4 w-4 text-[var(--accent-gold)]" />
            <span>CRYPTORA AI</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
