"use client";

import React, { useId } from "react";

interface CryptoraLogoProps {
  variant?: "full" | "compact" | "mark";
  size?: "sm" | "md" | "lg" | "xl";
  animated?: boolean;
  showTagline?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: { icon: 28, title: "text-base", sub: "text-[10px]" },
  md: { icon: 36, title: "text-lg", sub: "text-[11px]" },
  lg: { icon: 48, title: "text-2xl", sub: "text-xs" },
  xl: { icon: 68, title: "text-3xl", sub: "text-sm" },
};

/**
 * Original CRYPTORA Brand Mark:
 * An interlocking octagonal-C cryptographic prism enclosing a split-keyhole
 * aperture and gold quantum core node — avoiding generic shield clichés.
 */
export function CryptoraLogo({
  variant = "full",
  size = "md",
  animated = false,
  showTagline = false,
  className = "",
}: CryptoraLogoProps) {
  const uid = useId().replace(/:/g, "");
  const dims = SIZE_MAP[size];

  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      <div
        className={`relative flex items-center justify-center shrink-0 ${
          animated ? "cryptora-logo-pulse" : ""
        }`}
        style={{ width: dims.icon, height: dims.icon }}
      >
        <svg
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full drop-shadow-[0_0_12px_rgba(37,99,235,0.35)]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id={`bg-${uid}`}
              x1="0"
              y1="0"
              x2="64"
              y2="64"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#0F172A" />
              <stop offset="100%" stopColor="#050811" />
            </linearGradient>
            <linearGradient
              id={`prism-${uid}`}
              x1="10"
              y1="10"
              x2="50"
              y2="54"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="55%" stopColor="#2563EB" />
              <stop offset="100%" stopColor="#1D4ED8" />
            </linearGradient>
            <linearGradient
              id={`gold-${uid}`}
              x1="28"
              y1="24"
              x2="40"
              y2="42"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#FDE68A" />
              <stop offset="50%" stopColor="#F5C451" />
              <stop offset="100%" stopColor="#CA8A04" />
            </linearGradient>
          </defs>

          {/* Outer precision chassis */}
          <rect
            x="2"
            y="2"
            width="60"
            height="60"
            rx="15"
            fill={`url(#bg-${uid})`}
            stroke="rgba(56, 189, 248, 0.28)"
            strokeWidth="1.5"
          />

          {/* Faceted C-Prism blades */}
          <path
            d="M46.5 21.5L36.5 12H22L12 22V42L22 52H36.5L46.5 42.5L40.5 36.8L33.8 43.2H25.2L20.5 38.5V25.5L25.2 20.8H33.8L40.5 27.2L46.5 21.5Z"
            fill={`url(#prism-${uid})`}
          />

          {/* Subtle internal facet bevel */}
          <path
            d="M22 12L25.2 20.8H33.8L36.5 12H22Z"
            fill="rgba(255,255,255,0.16)"
          />

          {/* Gold Quantum Key Aperture */}
          <path
            d="M29 27.5L34.5 24L40 27.5V34L36.5 36.2V41H32.5V36.2L29 34V27.5Z"
            fill={`url(#gold-${uid})`}
          />

          {/* Telemetry Lattice Node */}
          <circle
            cx="50"
            cy="32"
            r="2.6"
            fill="#38BDF8"
            className={animated ? "animate-pulse" : ""}
          />
          <path
            d="M42.5 32H46.5"
            stroke="rgba(56, 189, 248, 0.55)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {variant !== "mark" && (
        <div className="flex flex-col leading-none">
          <div className="flex items-center gap-1.5">
            <span
              className={`font-display font-bold tracking-[0.14em] text-[var(--text-primary)] ${dims.title}`}
            >
              CRYPTORA
            </span>
            {variant === "full" && (
              <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider rounded bg-[var(--accent-soft)] text-[var(--accent-electric)] border border-[var(--border-accent)]">
                Intel
              </span>
            )}
          </div>
          {showTagline && (
            <span
              className={`mt-1 font-medium tracking-wide text-[var(--text-muted)] ${dims.sub}`}
            >
              Smarter Passwords. Safer Digital Lives.
            </span>
          )}
        </div>
      )}
    </div>
  );
}
