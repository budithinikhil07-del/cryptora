import type { Metadata, Viewport } from "next";
import {
  JetBrains_Mono,
  Plus_Jakarta_Sans,
  Space_Grotesk,
} from "next/font/google";
import "./globals.css";
import { CryptoraProvider } from "@/context/CryptoraContext";
import { MotionBackdrop } from "@/components/ui/MotionBackdrop";
import { AppShell } from "@/components/layout/AppShell";
import { WelcomeModal } from "@/components/onboarding/WelcomeModal";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "CRYPTORA — Smarter Passwords. Safer Digital Lives.",
    template: "%s | CRYPTORA",
  },
  description:
    "CRYPTORA is a privacy-first password security intelligence and cybersecurity education platform. Analyze strength locally, generate cryptographic passwords, check breach exposure safely, and learn with CRYPTORA AI.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/favicon.svg", type: "image/svg+xml" }],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#050811" },
    { media: "(prefers-color-scheme: light)", color: "#f3f6fb" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      className={`${plusJakarta.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen antialiased selection:bg-sky-500/30 selection:text-sky-200">
        <CryptoraProvider>
          <MotionBackdrop />
          <WelcomeModal />
          <AppShell>{children}</AppShell>
        </CryptoraProvider>
      </body>
    </html>
  );
}
