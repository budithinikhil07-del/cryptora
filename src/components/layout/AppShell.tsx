"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  ArrowUp,
  Bot,
  Eraser,
  GitCompareArrows,
  GraduationCap,
  KeyRound,
  LayoutDashboard,
  Menu,
  Moon,
  Radar,
  Settings,
  Sun,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { CryptoraLogo } from "@/components/brand/CryptoraLogo";
import { useCryptora } from "@/context/CryptoraContext";

export interface NavItem {
  href: string;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

export const NAV_ITEMS: NavItem[] = [
  {
    href: "/",
    label: "Security Dashboard",
    shortLabel: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    href: "/checker",
    label: "Strength Checker",
    shortLabel: "Checker",
    icon: Activity,
  },
  {
    href: "/generator",
    label: "Password Generator",
    shortLabel: "Generator",
    icon: KeyRound,
  },
  {
    href: "/compare",
    label: "Password Comparison",
    shortLabel: "Compare",
    icon: GitCompareArrows,
  },
  {
    href: "/breach-check",
    label: "Breach Checker",
    shortLabel: "Breaches",
    icon: Radar,
  },
  {
    href: "/learn",
    label: "Learn About Password Security",
    shortLabel: "Learn",
    icon: GraduationCap,
  },
  {
    href: "/assistant",
    label: "CRYPTORA AI",
    shortLabel: "CRYPTORA AI",
    icon: Bot,
    badge: "SOON",
  },
  {
    href: "/settings",
    label: "Settings",
    shortLabel: "Settings",
    icon: Settings,
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { settings, updateSetting, playSound, triggerGlobalClear } =
    useCryptora();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [clearedToast, setClearedToast] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const toggleTheme = () => {
    const next = settings.theme === "dark" ? "light" : "dark";
    updateSetting("theme", next);
    playSound("click");
  };

  const toggleSound = () => {
    updateSetting("soundEnabled", !settings.soundEnabled);
  };

  const handleGlobalClear = () => {
    triggerGlobalClear();
    setClearedToast(true);
    setTimeout(() => setClearedToast(false), 2000);
  };

  const primaryNav = NAV_ITEMS.slice(0, 7);

  return (
    <div className="min-h-screen flex flex-col pb-20 lg:pb-0">
      {/* Portfolio-Style Floating Glass Pill Navigation */}
      <header className="fixed top-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-24px)] sm:w-[calc(100%-48px)] max-w-[1140px]">
        <div
          className={`flex items-center justify-between gap-3 rounded-full border border-[var(--border-accent)] backdrop-blur-2xl transition-all duration-300 ${
            scrolled
              ? "px-4 sm:px-5 py-2.5 bg-[var(--bg-midnight)]/92 shadow-2xl shadow-black/40"
              : "px-4 sm:px-6 py-3 bg-[var(--bg-void)]/75 shadow-xl shadow-black/30"
          }`}
        >
          <Link
            href="/"
            onClick={() => playSound("click")}
            className="shrink-0 rounded-full focus-visible:ring-2"
          >
            <CryptoraLogo variant="compact" size="sm" />
          </Link>

          {/* Desktop Centered Nav Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-0.5"
          >
            {primaryNav.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => playSound("click")}
                  aria-current={isActive ? "page" : undefined}
                  className={`relative px-3 py-1.5 rounded-full text-[13px] font-medium tracking-[-0.01em] transition-colors ${
                    isActive
                      ? "text-[var(--accent-electric)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/[0.04]"
                  }`}
                >
                  <span>{item.shortLabel}</span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-[3px] h-[3px] rounded-full bg-[var(--accent-blue)]"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Utility Controls */}
          <div className="flex items-center gap-1.5 shrink-0">
            {clearedToast && (
              <span
                role="status"
                className="hidden xl:inline-flex items-center text-[11px] font-mono-code text-[var(--strength-green)] bg-[var(--strength-green-bg)] px-2.5 py-1 rounded-full"
              >
                Cleared
              </span>
            )}

            <button
              type="button"
              onClick={handleGlobalClear}
              title="Clear all temporary sensitive inputs"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[var(--border-accent)] bg-[var(--accent-soft)] hover:bg-[var(--accent-blue)] hover:text-white px-3 py-1.5 text-xs font-medium text-[var(--accent-electric)] transition-colors cursor-pointer"
            >
              <Eraser className="h-3 w-3" aria-hidden="true" />
              <span>Clear</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${
                settings.theme === "dark" ? "light" : "dark"
              } theme`}
              className="h-8 w-8 rounded-full border border-[var(--border-subtle)] hover:border-[var(--border-accent)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              {settings.theme === "dark" ? (
                <Sun className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
              ) : (
                <Moon className="h-3.5 w-3.5 text-[var(--accent-blue)]" />
              )}
            </button>

            <button
              type="button"
              onClick={toggleSound}
              aria-label={
                settings.soundEnabled
                  ? "Mute interface sounds"
                  : "Enable interface sounds"
              }
              className="hidden sm:flex h-8 w-8 rounded-full border border-[var(--border-subtle)] hover:border-[var(--border-accent)] items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              {settings.soundEnabled ? (
                <Volume2 className="h-3.5 w-3.5 text-[var(--accent-electric)]" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-[var(--text-muted)]" />
              )}
            </button>

            <Link
              href="/settings"
              aria-label="Settings Centre"
              onClick={() => playSound("click")}
              className={`hidden sm:flex h-8 w-8 rounded-full border items-center justify-center transition-colors ${
                pathname === "/settings"
                  ? "border-[var(--accent-blue)] text-[var(--accent-electric)] bg-[var(--accent-soft)]"
                  : "border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-accent)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Settings className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden h-8 w-8 rounded-full border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-primary)] cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-[1160px] w-full mx-auto px-5 sm:px-8 pt-28 pb-12 animate-page-enter">
        {children}
      </main>

      {/* Portfolio-Style Footer */}
      <footer className="border-t border-[var(--border-subtle)] mt-auto">
        <div className="max-w-[1160px] mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--text-muted)]">
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <CryptoraLogo variant="compact" size="sm" />
            <span className="hidden sm:inline text-[var(--border-accent)]">
              •
            </span>
            <span>Smarter Passwords. Safer Digital Lives.</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5">
            <Link
              href="/checker"
              className="hover:text-[var(--text-primary)] transition-colors"
            >
              Checker
            </Link>
            <Link
              href="/generator"
              className="hover:text-[var(--text-primary)] transition-colors"
            >
              Generator
            </Link>
            <Link
              href="/breach-check"
              className="hover:text-[var(--text-primary)] transition-colors"
            >
              Breaches
            </Link>
            <Link
              href="/learn"
              className="hover:text-[var(--text-primary)] transition-colors"
            >
              Learn
            </Link>
            <Link
              href="/assistant"
              className="hover:text-[var(--text-primary)] transition-colors"
            >
              CRYPTORA AI
            </Link>
            <Link
              href="/settings"
              className="hover:text-[var(--text-primary)] transition-colors"
            >
              Settings
            </Link>
          </div>

          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] hover:border-[var(--border-accent)] px-3 py-1.5 text-[11px] font-mono-code text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            <ArrowUp className="h-3 w-3" />
            <span>Top</span>
          </button>
        </div>
      </footer>

      {/* Mobile Full-Screen Overlay Menu (Matching Portfolio Mobile Menu) */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex flex-col items-center justify-center bg-[var(--bg-void)]/95 backdrop-blur-2xl p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation menu"
        >
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
            className="absolute top-6 right-6 p-2 rounded-full border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            <X className="h-5 w-5" />
          </button>

          <nav className="flex flex-col items-center gap-2 text-center">
            {NAV_ITEMS.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => {
                    playSound("click");
                    setMobileMenuOpen(false);
                  }}
                  aria-current={isActive ? "page" : undefined}
                  className={`font-display text-2xl sm:text-3xl font-light tracking-[-0.03em] px-6 py-2 transition-colors ${
                    isActive
                      ? "text-[var(--accent-electric)] font-semibold"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-8 flex items-center gap-3">
            <button
              type="button"
              onClick={handleGlobalClear}
              className="btn-pill-ghost text-xs"
            >
              <Eraser className="h-3.5 w-3.5" />
              Clear Inputs
            </button>
            <button
              type="button"
              onClick={toggleSound}
              className="btn-pill-ghost text-xs"
            >
              {settings.soundEnabled ? "Sound On" : "Muted"}
            </button>
          </div>
        </div>
      )}

      {/* Mobile Quick Dock */}
      <nav
        aria-label="Quick mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[var(--border-subtle)] bg-[var(--bg-void)]/92 backdrop-blur-xl px-2 py-1.5"
      >
        <div className="grid grid-cols-5 gap-1">
          {[
            NAV_ITEMS[0],
            NAV_ITEMS[1],
            NAV_ITEMS[2],
            NAV_ITEMS[4],
            NAV_ITEMS[6],
          ].map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => playSound("click")}
                className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl text-[10px] font-medium transition-colors ${
                  isActive
                    ? "text-[var(--accent-electric)] bg-[var(--accent-soft)]"
                    : "text-[var(--text-muted)]"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="truncate max-w-full px-1">
                  {item.shortLabel === "CRYPTORA AI" ? "AI" : item.shortLabel}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
