import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  generateSecurePassword,
  getSecureRandomInt,
} from "@/lib/security/passwordGenerator";

describe("passwordGenerator", () => {
  it("never uses Math.random() in generator implementation", () => {
    const filePath = path.resolve(
      __dirname,
      "../src/lib/security/passwordGenerator.ts"
    );
    const source = fs.readFileSync(filePath, "utf8");
    const nonCommentLines = source
      .split("\n")
      .filter((line) => !line.trim().startsWith("*") && !line.trim().startsWith("//"))
      .join("\n");
    expect(nonCommentLines).not.toContain("Math.random");
  });

  it("produces integers strictly within [0, maxExclusive)", () => {
    for (let i = 0; i < 100; i++) {
      const n = getSecureRandomInt(17);
      expect(n).toBeGreaterThanOrEqual(0);
      expect(n).toBeLessThan(17);
    }
  });

  it("generates exact requested length and excludes confusing chars when enabled", () => {
    const res = generateSecurePassword({
      mode: "random",
      length: 24,
      uppercase: true,
      lowercase: true,
      numbers: true,
      symbols: false,
      excludeConfusing: true,
      wordCount: 5,
      separator: "-",
      capitalizeWords: false,
      includePassphraseNumber: false,
    });
    expect(res.value).toHaveLength(24);
    expect(res.value).not.toMatch(/[0Oo1lI|]/);
  });

  it("generates memorable passphrases with requested word count and separator", () => {
    const res = generateSecurePassword({
      mode: "passphrase",
      length: 16,
      uppercase: true,
      lowercase: true,
      numbers: true,
      symbols: true,
      excludeConfusing: false,
      wordCount: 5,
      separator: ".",
      capitalizeWords: true,
      includePassphraseNumber: false,
    });
    const parts = res.value.split(".");
    expect(parts).toHaveLength(5);
    expect(parts.every((p) => /^[A-Z][a-z]+$/.test(p))).toBe(true);
  });

  it("treats keyword purely as an exclusion filter and never embeds it", () => {
    for (let i = 0; i < 10; i++) {
      const res = generateSecurePassword({
        mode: "passphrase",
        length: 16,
        uppercase: true,
        lowercase: true,
        numbers: true,
        symbols: true,
        excludeConfusing: false,
        wordCount: 5,
        separator: "-",
        capitalizeWords: false,
        includePassphraseNumber: false,
        excludeKeyword: "aurora",
      });
      expect(res.excludedTermApplied).toBe(true);
      expect(res.value.toLowerCase()).not.toContain("aurora");
    }
  });
});
