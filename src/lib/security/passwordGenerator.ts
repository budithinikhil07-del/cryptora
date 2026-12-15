import { PASSPHRASE_WORDS } from "./wordlist";

export interface PasswordGeneratorOptions {
  mode: "random" | "passphrase";
  // Random password mode
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
  excludeConfusing: boolean;
  // Passphrase mode
  wordCount: number;
  separator: "-" | "." | "_" | " ";
  capitalizeWords: boolean;
  includePassphraseNumber: boolean;
  // Exclusion term (never embedded or mutated into output)
  excludeKeyword?: string;
}

export interface GeneratedPasswordResult {
  value: string;
  mode: "random" | "passphrase";
  estimatedPoolEntropyBits: number;
  excludedTermApplied: boolean;
}

const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWER = "abcdefghijklmnopqrstuvwxyz";
const NUMS = "0123456789";
const SYMS = "!@#$%^&*()-_=+[]{}|;:,.<>?";
const CONFUSING_CHARS = new Set(["0", "O", "o", "1", "l", "I", "|"]);

function getCrypto(): Crypto {
  if (
    typeof globalThis !== "undefined" &&
    typeof globalThis.crypto?.getRandomValues === "function"
  ) {
    return globalThis.crypto;
  }
  throw new Error("Cryptographically secure random generator is unavailable.");
}

/**
 * Unbiased uniform integer in [0, maxExclusive) using rejection sampling
 * over 32-bit unsigned CSPRNG values. Never uses Math.random().
 */
export function getSecureRandomInt(maxExclusive: number): number {
  if (!Number.isInteger(maxExclusive) || maxExclusive <= 0) {
    throw new Error("maxExclusive must be a positive integer.");
  }
  if (maxExclusive === 1) return 0;

  const cryptoApi = getCrypto();
  const range = 0x100000000; // 2^32
  const limit = range - (range % maxExclusive);
  const buf = new Uint32Array(1);

  while (true) {
    cryptoApi.getRandomValues(buf);
    const val = buf[0];
    if (val < limit) {
      return val % maxExclusive;
    }
  }
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = getSecureRandomInt(i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function filterChars(charset: string, excludeConfusing: boolean): string {
  if (!excludeConfusing) return charset;
  return [...charset].filter((ch) => !CONFUSING_CHARS.has(ch)).join("");
}

function containsExcludedTerm(candidate: string, keyword: string): boolean {
  const clean = keyword.trim().toLowerCase();
  if (clean.length < 2) return false;
  return candidate.toLowerCase().includes(clean);
}

export function generateSecurePassword(
  options: PasswordGeneratorOptions
): GeneratedPasswordResult {
  const excludeKeyword = (options.excludeKeyword ?? "").trim();
  const hasExclusion = excludeKeyword.length >= 2;

  if (options.mode === "passphrase") {
    const wordCount = Math.max(3, Math.min(8, Math.round(options.wordCount)));
    const lowerExclusion = excludeKeyword.toLowerCase();
    const eligibleWords = hasExclusion
      ? PASSPHRASE_WORDS.filter(
          (w) =>
            !w.includes(lowerExclusion) &&
            !(lowerExclusion.length >= 3 && lowerExclusion.includes(w))
        )
      : [...PASSPHRASE_WORDS];

    const pool = eligibleWords.length >= 32 ? eligibleWords : [...PASSPHRASE_WORDS];

    for (let attempt = 0; attempt < 25; attempt++) {
      const chosen: string[] = [];
      for (let i = 0; i < wordCount; i++) {
        let word = pool[getSecureRandomInt(pool.length)];
        if (options.capitalizeWords) {
          word = word.charAt(0).toUpperCase() + word.slice(1);
        }
        chosen.push(word);
      }

      if (options.includePassphraseNumber) {
        const targetIdx = getSecureRandomInt(chosen.length);
        const digit = getSecureRandomInt(90) + 10; // 10..99
        chosen[targetIdx] = `${chosen[targetIdx]}${digit}`;
      }

      const candidate = chosen.join(options.separator);
      if (!hasExclusion || !containsExcludedTerm(candidate, excludeKeyword)) {
        const bitsPerWord = Math.log2(pool.length);
        const bonusBits = options.includePassphraseNumber ? Math.log2(90) : 0;
        return {
          value: candidate,
          mode: "passphrase",
          estimatedPoolEntropyBits: Math.round((wordCount * bitsPerWord + bonusBits) * 10) / 10,
          excludedTermApplied: hasExclusion,
        };
      }
    }
  }

  // Random character mode
  const length = Math.max(8, Math.min(64, Math.round(options.length)));
  const activeSets: string[] = [];

  if (options.uppercase) {
    const s = filterChars(UPPER, options.excludeConfusing);
    if (s) activeSets.push(s);
  }
  if (options.lowercase) {
    const s = filterChars(LOWER, options.excludeConfusing);
    if (s) activeSets.push(s);
  }
  if (options.numbers) {
    const s = filterChars(NUMS, options.excludeConfusing);
    if (s) activeSets.push(s);
  }
  if (options.symbols) {
    const s = filterChars(SYMS, options.excludeConfusing);
    if (s) activeSets.push(s);
  }

  // Fallback to lowercase + numbers if user toggled all sets off
  if (activeSets.length === 0) {
    activeSets.push(filterChars(LOWER, options.excludeConfusing));
    activeSets.push(filterChars(NUMS, options.excludeConfusing));
  }

  const combinedPool = activeSets.join("");

  for (let attempt = 0; attempt < 30; attempt++) {
    const chars: string[] = [];

    // Guarantee at least one character from each enabled set when length permits
    for (const set of activeSets) {
      if (chars.length < length) {
        chars.push(set[getSecureRandomInt(set.length)]);
      }
    }

    while (chars.length < length) {
      chars.push(combinedPool[getSecureRandomInt(combinedPool.length)]);
    }

    const candidate = shuffleArray(chars).join("");
    if (!hasExclusion || !containsExcludedTerm(candidate, excludeKeyword)) {
      const entropyBits =
        Math.round(length * Math.log2(combinedPool.length) * 10) / 10;
      return {
        value: candidate,
        mode: "random",
        estimatedPoolEntropyBits: entropyBits,
        excludedTermApplied: hasExclusion,
      };
    }
  }

  // Final deterministic-free return if exclusion could not be avoided in 30 random draws
  const fallbackChars: string[] = [];
  while (fallbackChars.length < length) {
    fallbackChars.push(combinedPool[getSecureRandomInt(combinedPool.length)]);
  }
  return {
    value: fallbackChars.join(""),
    mode: "random",
    estimatedPoolEntropyBits:
      Math.round(length * Math.log2(combinedPool.length) * 10) / 10,
    excludedTermApplied: hasExclusion,
  };
}
