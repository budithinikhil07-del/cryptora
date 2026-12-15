# CRYPTORA Architecture Overview

## 1. Boundary Isolation

CRYPTORA enforces strict separation between sensitive user inputs and server-side services:

- **Browser-Only Zone** (`src/lib/security/*`, `/checker`, `/generator`, `/compare`):
  - Password evaluation runs locally via `@zxcvbn-ts/core` + English/common dictionaries.
  - Password generation uses `crypto.getRandomValues()` with 32-bit rejection sampling.
  - PDF reports are built client-side via `jspdf` from sanitized `PasswordAnalysis` summaries only—the function signature does not accept raw passwords.
  - Temporary password state lives only in React component memory and clears on unmount or **Clear All**.
  - `localStorage` stores only non-sensitive UI preferences (`theme`, `soundEnabled`, `motion`, `readableText`, `defaultVisibility`, `aiShortMode`, `onboardingCompleted`).

- **k-Anonymity Network Zone** (`src/lib/security/hibpChecker.ts`, `/breach-check`):
  - SHA-1 is calculated locally using `crypto.subtle.digest('SHA-1', ...)`.
  - Only the first 5 hexadecimal characters are sent to `https://api.pwnedpasswords.com/range/<prefix>` with `Add-Padding: true`.
  - Suffix comparison occurs locally in the browser.

- **Server-Side AI Zone** (`src/app/api/ai/route.ts`, `src/lib/ai/*`):
  - Reads `OPENAI_API_KEY` exclusively on the server.
  - Enforces request size limits (16 KB), message length limits (500 chars), per-IP rate limiting, and server-side password-security topic guardrails (`src/lib/ai/guardrails.ts`).
  - Calls the **OpenAI Responses API** (`https://api.openai.com/v1/responses`) when configured, or falls back transparently to `local-educational-fallback` (`src/lib/ai/knowledge.ts`) when `OPENAI_API_KEY` is unset.

## 2. Directory Map

- `src/app/` — App Router pages (`/`, `/checker`, `/generator`, `/compare`, `/breach-check`, `/learn`, `/assistant`, `/settings`, `not-found.tsx`, `api/ai/route.ts`)
- `src/components/brand/` — Bespoke Cryptora prism-keyhole SVG branding
- `src/components/layout/` — Responsive desktop sidebar + mobile drawer & app bar
- `src/components/security/` — Strength meter, score ring, checklist badges, security tips
- `src/components/ai/` — Shared `CryptoraAiChat` component across Dashboard, Learn, and Assistant
- `src/lib/security/` — Analyzer, generator, wordlist, HIBP k-anonymity checker, PDF exporter
- `src/lib/ai/` — Guardrails, rate limiter, placeholder knowledge base, OpenAI Responses service
- `tests/` — Vitest unit and privacy boundary tests
