export interface BreachCheckResult {
  status: "found" | "not-found" | "error";
  prefix: string;
  count: number;
  errorMessage?: string;
  checkedAt: string;
}

/**
 * Computes uppercase hexadecimal SHA-1 digest locally in the browser
 * using Web Crypto API. Never transmits the password or full hash.
 */
export async function computeSha1Hex(input: string): Promise<string> {
  if (typeof globalThis === "undefined" || !globalThis.crypto?.subtle) {
    throw new Error("Web Crypto Subtle API is not available in this browser.");
  }
  const encoder = new TextEncoder();
  const data = encoder.encode(input);
  const hashBuffer = await globalThis.crypto.subtle.digest("SHA-1", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
}

/**
 * Pure parser for HIBP range API text responses (SUFFIX:COUNT lines).
 */
export function parseHibpRangeResponse(
  responseText: string,
  targetSuffix: string
): number {
  const normalizedTarget = targetSuffix.trim().toUpperCase();
  const lines = responseText.split(/\r?\n/);

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const colonIdx = trimmed.indexOf(":");
    if (colonIdx === -1) continue;
    const suffix = trimmed.slice(0, colonIdx).trim().toUpperCase();
    const countStr = trimmed.slice(colonIdx + 1).trim();
    if (suffix === normalizedTarget) {
      const parsed = Number.parseInt(countStr, 10);
      return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
    }
  }
  return 0;
}

/**
 * Checks a password against Have I Been Pwned Pwned Passwords Range API
 * using k-anonymity: only the first 5 characters of the SHA-1 hash leave
 * the device.
 */
export async function checkPasswordBreach(
  password: string,
  fetchImpl: typeof fetch = fetch
): Promise<BreachCheckResult> {
  const checkedAt = new Date().toISOString();
  if (!password) {
    return {
      status: "error",
      prefix: "",
      count: 0,
      errorMessage: "Enter a password to run a privacy-preserving breach lookup.",
      checkedAt,
    };
  }

  try {
    const fullHash = await computeSha1Hex(password);
    const prefix = fullHash.slice(0, 5);
    const suffix = fullHash.slice(5);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 9000);

    try {
      const response = await fetchImpl(
        `https://api.pwnedpasswords.com/range/${prefix}`,
        {
          method: "GET",
          headers: {
            "Add-Padding": "true",
          },
          signal: controller.signal,
        }
      );

      if (!response.ok) {
        return {
          status: "error",
          prefix,
          count: 0,
          errorMessage: `Breach-check service returned status ${response.status}. Please retry in a moment.`,
          checkedAt,
        };
      }

      const body = await response.text();
      const count = parseHibpRangeResponse(body, suffix);

      return {
        status: count > 0 ? "found" : "not-found",
        prefix,
        count,
        checkedAt,
      };
    } finally {
      clearTimeout(timeoutId);
    }
  } catch (err) {
    const isAbort =
      err instanceof Error &&
      (err.name === "AbortError" || err.message.includes("abort"));
    return {
      status: "error",
      prefix: "",
      count: 0,
      errorMessage: isAbort
        ? "The breach-check request timed out. Check your connection and retry."
        : "Unable to reach the Have I Been Pwned range service right now. You can retry or continue using offline strength analysis.",
      checkedAt,
    };
  }
}
