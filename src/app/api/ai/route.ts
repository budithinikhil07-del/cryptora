import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/ai/rateLimit";
import {
  askCryptoraAi,
  getConfiguredModel,
  isOpenAiConfigured,
  type AiChatTurn,
} from "@/lib/ai/service";

const MAX_MESSAGE_LENGTH = 500;
const MAX_HISTORY_ITEMS = 6;
const MAX_BODY_BYTES = 16 * 1024;

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip") || "local-client";
}

export async function GET() {
  const configured = isOpenAiConfigured();
  return NextResponse.json({
    configured,
    mode: configured ? "openai-responses" : "placeholder",
    model: configured ? getConfiguredModel() : "local-educational-fallback",
  });
}

export async function POST(request: NextRequest) {
  try {
    const contentLength = Number(request.headers.get("content-length") || "0");
    if (contentLength > MAX_BODY_BYTES) {
      return NextResponse.json(
        { error: "Request payload exceeds maximum allowed size." },
        { status: 413 }
      );
    }

    const rateLimitMax = Number(
      process.env.CRYPTORA_AI_RATE_LIMIT_PER_MIN || "20"
    );
    const limit = checkRateLimit(
      getClientIp(request),
      Number.isFinite(rateLimitMax) && rateLimitMax > 0 ? rateLimitMax : 20
    );

    if (!limit.allowed) {
      return NextResponse.json(
        {
          error: `Rate limit reached. Please wait ${limit.retryAfterSeconds}s before asking another question.`,
        },
        {
          status: 429,
          headers: { "Retry-After": String(limit.retryAfterSeconds) },
        }
      );
    }

    const rawText = await request.text();
    if (rawText.length > MAX_BODY_BYTES) {
      return NextResponse.json(
        { error: "Request payload exceeds maximum allowed size." },
        { status: 413 }
      );
    }

    let body: unknown;
    try {
      body = JSON.parse(rawText);
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Invalid request structure." },
        { status: 400 }
      );
    }

    const record = body as Record<string, unknown>;
    const message =
      typeof record.message === "string" ? record.message.trim() : "";

    if (!message) {
      return NextResponse.json(
        { error: "Please enter a password-security question." },
        { status: 400 }
      );
    }

    if (message.length > MAX_MESSAGE_LENGTH) {
      return NextResponse.json(
        {
          error: `Questions are limited to ${MAX_MESSAGE_LENGTH} characters.`,
        },
        { status: 400 }
      );
    }

    const history: AiChatTurn[] = [];
    if (Array.isArray(record.history)) {
      for (const item of record.history.slice(-MAX_HISTORY_ITEMS)) {
        if (!item || typeof item !== "object") continue;
        const t = item as Record<string, unknown>;
        if (
          (t.role === "user" || t.role === "assistant") &&
          typeof t.content === "string"
        ) {
          history.push({
            role: t.role,
            content: t.content.slice(0, 400),
          });
        }
      }
    }

    const context =
      record.context === "dashboard" ||
      record.context === "education" ||
      record.context === "assistant"
        ? record.context
        : "assistant";

    const shortMode =
      typeof record.shortMode === "boolean" ? record.shortMode : true;

    const result = await askCryptoraAi({
      message,
      history,
      context,
      shortMode,
    });

    return NextResponse.json(result, {
      status: 200,
      headers: {
        "X-RateLimit-Remaining": String(limit.remaining),
      },
    });
  } catch (err) {
    // Log sanitized diagnostic error only (never user input or secrets)
    console.error(
      "[CRYPTORA AI] Handler error:",
      err instanceof Error ? err.message : "Unknown error"
    );
    return NextResponse.json(
      {
        error:
          "CRYPTORA AI could not complete that request right now. Please try again shortly.",
      },
      { status: 502 }
    );
  }
}
