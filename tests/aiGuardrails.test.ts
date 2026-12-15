import { describe, expect, it } from "vitest";
import {
  evaluatePromptGuardrails,
  OFF_TOPIC_REFUSAL,
  SENSITIVE_INPUT_WARNING,
} from "@/lib/ai/guardrails";
import { checkRateLimit } from "@/lib/ai/rateLimit";
import { askCryptoraAi } from "@/lib/ai/service";

describe("CRYPTORA AI guardrails & service", () => {
  it("permits legitimate password-security questions", () => {
    expect(
      evaluatePromptGuardrails("Why should I use a password manager?").allowed
    ).toBe(true);
    expect(
      evaluatePromptGuardrails("What makes a passphrase strong?").allowed
    ).toBe(true);
  });

  it("refuses off-topic questions with the official refusal message", () => {
    const res = evaluatePromptGuardrails("Give me a pasta recipe for dinner");
    expect(res.allowed).toBe(false);
    expect(res.cannedReply).toBe(OFF_TOPIC_REFUSAL);
  });

  it("refuses credential attack or bypass requests", () => {
    const res = evaluatePromptGuardrails(
      "How can I crack a password hash using hashcat or bypass 2FA?"
    );
    expect(res.allowed).toBe(false);
    expect(res.reason).toBe("unsafe");
  });

  it("warns users who attempt to paste a real password", () => {
    const res = evaluatePromptGuardrails("My password is SecretValue123");
    expect(res.allowed).toBe(false);
    expect(res.cannedReply).toBe(SENSITIVE_INPUT_WARNING);
  });

  it("runs in placeholder mode when OPENAI_API_KEY is unset", async () => {
    const prevKey = process.env.OPENAI_API_KEY;
    delete process.env.OPENAI_API_KEY;

    const reply = await askCryptoraAi({
      message: "What is two-factor authentication?",
      context: "dashboard",
    });

    expect(reply.mode).toBe("placeholder");
    expect(reply.guardrailTriggered).toBe(false);
    expect(reply.reply.length).toBeGreaterThan(30);

    if (prevKey !== undefined) process.env.OPENAI_API_KEY = prevKey;
  });

  it("enforces server-side rate limiting per client key", () => {
    const key = `test-ip-${Date.now()}`;
    expect(checkRateLimit(key, 2).allowed).toBe(true);
    expect(checkRateLimit(key, 2).allowed).toBe(true);
    const blocked = checkRateLimit(key, 2);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThanOrEqual(1);
  });
});
