import { describe, expect, it, vi } from "vitest";
import {
  checkPasswordBreach,
  computeSha1Hex,
  parseHibpRangeResponse,
} from "@/lib/security/hibpChecker";

describe("hibpChecker k-anonymity & privacy", () => {
  it("computes standard uppercase SHA-1 digest locally", async () => {
    const hash = await computeSha1Hex("password");
    expect(hash).toBe("5BAA61E4C9B93F3F0682250B6CF8331B7EE68FD8");
  });

  it("parses HIBP range suffix lines accurately", () => {
    const sample = [
      "1D2DA4053E34E76F6576ED1DA63134B5E2A:4",
      "1E4C9B93F3F0682250B6CF8331B7EE68FD8:3861493",
    ].join("\r\n");

    expect(
      parseHibpRangeResponse(sample, "1E4C9B93F3F0682250B6CF8331B7EE68FD8")
    ).toBe(3861493);
    expect(
      parseHibpRangeResponse(sample, "FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF")
    ).toBe(0);
  });

  it("transmits ONLY the 5-character SHA-1 prefix and never the raw password or full hash", async () => {
    const secretInput = "Cryptora-KAnon-Test-99";
    const fullHash = await computeSha1Hex(secretInput);
    const expectedPrefix = fullHash.slice(0, 5);
    const expectedSuffix = fullHash.slice(5);

    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      text: async () => `${expectedSuffix}:42\n`,
    });

    const result = await checkPasswordBreach(
      secretInput,
      mockFetch as unknown as typeof fetch
    );

    expect(mockFetch).toHaveBeenCalledTimes(1);
    const calledUrl = mockFetch.mock.calls[0][0] as string;
    expect(calledUrl).toBe(
      `https://api.pwnedpasswords.com/range/${expectedPrefix}`
    );
    expect(calledUrl).not.toContain(secretInput);
    expect(calledUrl).not.toContain(expectedSuffix);
    expect(result.status).toBe("found");
    expect(result.count).toBe(42);
    expect(result.prefix).toBe(expectedPrefix);
  });

  it("handles upstream errors gracefully without crashing", async () => {
    const failingFetch = vi
      .fn()
      .mockRejectedValue(new Error("Network unavailable"));

    const result = await checkPasswordBreach(
      "my-test-secret",
      failingFetch as unknown as typeof fetch
    );
    expect(result.status).toBe("error");
    expect(result.errorMessage).toBeTruthy();
  });
});
