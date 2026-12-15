import {
  evaluatePromptGuardrails,
  OFF_TOPIC_REFUSAL,
} from "./guardrails";
import { getPlaceholderEducationalReply } from "./knowledge";

export interface AiChatTurn {
  role: "user" | "assistant";
  content: string;
}

export interface AiRequestPayload {
  message: string;
  history?: AiChatTurn[];
  context?: "dashboard" | "education" | "assistant";
  shortMode?: boolean;
}

export interface AiServiceResponse {
  reply: string;
  mode: "openai-responses" | "placeholder";
  guardrailTriggered: boolean;
  model: string;
}

const SYSTEM_INSTRUCTIONS = `You are CRYPTORA AI, a specialized password-security education assistant inside the CRYPTORA platform ("Smarter Passwords. Safer Digital Lives.").

STRICT SCOPE RULES:
1. Answer ONLY questions about password strength, passphrases, password managers, two-factor authentication (2FA/MFA), password breaches, k-anonymity, safe account habits, password hashing concepts, and CRYPTORA's educational features.
2. If the user asks about anything unrelated to password security, respond ONLY with:
   "${OFF_TOPIC_REFUSAL}"
3. Never provide instructions for unauthorized access, credential theft, password cracking, phishing, or bypassing security controls.
4. Never ask the user to enter or paste their real passwords. If they appear to share one, tell them not to share real passwords and to use CRYPTORA's local browser Password Strength Checker instead.
5. RESPONSE LENGTH: Keep answers concise and friendly—typically 40 to 80 words in short paragraphs (up to ~120 words only when genuinely needed).`;

export function isOpenAiConfigured(): boolean {
  const key = process.env.OPENAI_API_KEY?.trim();
  return Boolean(key && key.length > 10);
}

export function getConfiguredModel(): string {
  return process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini";
}

function extractResponseText(data: unknown): string | null {
  if (!data || typeof data !== "object") return null;
  const record = data as Record<string, unknown>;

  if (typeof record.output_text === "string" && record.output_text.trim()) {
    return record.output_text.trim();
  }

  if (Array.isArray(record.output)) {
    const parts: string[] = [];
    for (const item of record.output) {
      if (!item || typeof item !== "object") continue;
      const msg = item as Record<string, unknown>;
      if (Array.isArray(msg.content)) {
        for (const chunk of msg.content) {
          if (!chunk || typeof chunk !== "object") continue;
          const c = chunk as Record<string, unknown>;
          if (typeof c.text === "string") {
            parts.push(c.text);
          }
        }
      }
    }
    const joined = parts.join("\n").trim();
    if (joined) return joined;
  }

  return null;
}

export async function askCryptoraAi(
  payload: AiRequestPayload
): Promise<AiServiceResponse> {
  const model = getConfiguredModel();
  const guardrail = evaluatePromptGuardrails(payload.message);

  if (!guardrail.allowed && guardrail.cannedReply) {
    return {
      reply: guardrail.cannedReply,
      mode: isOpenAiConfigured() ? "openai-responses" : "placeholder",
      guardrailTriggered: true,
      model: isOpenAiConfigured() ? model : "local-educational-fallback",
    };
  }

  if (!isOpenAiConfigured()) {
    return {
      reply: getPlaceholderEducationalReply(payload.message),
      mode: "placeholder",
      guardrailTriggered: false,
      model: "local-educational-fallback",
    };
  }

  const apiKey = process.env.OPENAI_API_KEY!.trim();
  const recentHistory = (payload.history ?? []).slice(-6).map((turn) => ({
    role: turn.role,
    content: turn.content.slice(0, 400),
  }));

  const contextHint =
    payload.context === "education"
      ? "Context: User is on the Learn About Password Security page."
      : payload.context === "dashboard"
      ? "Context: User is on the Security Intelligence Dashboard."
      : "Context: User is on the dedicated CRYPTORA AI assistant page.";

  const lengthHint =
    payload.shortMode === false
      ? "Target 60-120 words."
      : "Target 40-80 words.";

  const inputMessages = [
    ...recentHistory.map((t) => ({
      role: t.role,
      content: t.content,
    })),
    {
      role: "user" as const,
      content: `${contextHint} (${lengthHint})\n\nQuestion: ${payload.message}`,
    },
  ];

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15_000);

  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        instructions: SYSTEM_INSTRUCTIONS,
        input: inputMessages,
        max_output_tokens: payload.shortMode === false ? 260 : 180,
        temperature: 0.4,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`Upstream AI service status ${response.status}`);
    }

    const json: unknown = await response.json();
    const text = extractResponseText(json);

    if (!text) {
      throw new Error("Empty response from AI provider.");
    }

    return {
      reply: text,
      mode: "openai-responses",
      guardrailTriggered: false,
      model,
    };
  } finally {
    clearTimeout(timeout);
  }
}
