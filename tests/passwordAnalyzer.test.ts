import { describe, expect, it } from "vitest";
import { analyzePassword } from "@/lib/security/passwordAnalyzer";

describe("analyzePassword", () => {
  it("returns empty baseline analysis for blank input", () => {
    const res = analyzePassword("");
    expect(res.hasInput).toBe(false);
    expect(res.score).toBe(0);
    expect(res.level).toBe("Very Weak");
    expect(res.tone).toBe("red");
  });

  it("flags common passwords, keyboard walks, and leetspeak as weak", () => {
    const common = analyzePassword("password123");
    expect(common.score).toBeLessThan(40);
    expect(common.tone).toBe("red");
    expect(common.flags.hasCommonPassword).toBe(true);

    const spatial = analyzePassword("qwertyuiop");
    expect(spatial.flags.hasKeyboardPattern).toBe(true);
    expect(spatial.score).toBeLessThan(40);

    const leet = analyzePassword("P@ssw0rd!");
    expect(leet.score).toBeLessThan(50);
    expect(
      leet.flags.hasCommonPassword ||
        leet.flags.hasDictionaryWord ||
        leet.flags.hasSubstitution
    ).toBe(true);
  });

  it("scores high-entropy random passwords and passphrases as Strong or Very Strong", () => {
    const strong = analyzePassword("kX9#mV2!qL7$pR4@zN8&");
    expect(strong.score).toBeGreaterThanOrEqual(80);
    expect(strong.level).toBe("Very Strong");
    expect(strong.tone).toBe("green");
    expect(strong.crackingEstimates.length).toBeGreaterThanOrEqual(4);
    expect(strong.crackingCaveat.toLowerCase()).toContain("approximation");
  });
});
