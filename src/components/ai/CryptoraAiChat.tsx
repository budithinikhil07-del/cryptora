"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  Bot,
  Clock,
  Eraser,
  Lock,
  Send,
  Sparkles,
} from "lucide-react";
import { useCryptora } from "@/context/CryptoraContext";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  mode?: "openai-responses" | "placeholder";
  guardrail?: boolean;
}

interface CryptoraAiChatProps {
  variant: "dashboard" | "education" | "full";
  suggestedQuestions?: string[];
}

const DEFAULT_SUGGESTIONS = [
  "What makes a password strong?",
  "Why should I use a password manager?",
  "What is two-factor authentication?",
  "How do password breaches happen?",
];

export function CryptoraAiChat({
  variant,
  suggestedQuestions = DEFAULT_SUGGESTIONS,
}: CryptoraAiChatProps) {
  const { settings, playSound, clearSignal } = useCryptora();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        variant === "education"
          ? "Hi! I'm CRYPTORA AI, your password-security tutor. Live AI integration is coming soon (I'll connect the OpenAI API later)—for now, ask any concept below for instant educational guidance."
          : "Hello! I'm CRYPTORA AI. Live AI integration is coming soon—I'll integrate the AI later. Meanwhile, feel free to test questions about password strength, passphrases, 2FA, or breaches using built-in educational responses.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [apiStatus, setApiStatus] = useState<{
    configured: boolean;
    mode: "openai-responses" | "placeholder";
    model: string;
  } | null>(null);

  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/ai")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data) setApiStatus(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (clearSignal > 0) {
      setMessages((prev) => prev.slice(0, 1));
      setInput("");
      setError(null);
    }
  }, [clearSignal]);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const sendQuestion = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || loading) return;

    setError(null);
    playSound("click");

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const historyPayload = nextMessages
        .filter((m) => m.id !== "welcome")
        .slice(-6)
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          history: historyPayload.slice(0, -1),
          context:
            variant === "dashboard"
              ? "dashboard"
              : variant === "education"
              ? "education"
              : "assistant",
          shortMode: settings.aiShortMode,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(
          data?.error || "Unable to reach CRYPTORA AI right now."
        );
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: data.reply,
          mode: data.mode,
          guardrail: Boolean(data.guardrailTriggered),
        },
      ]);
      playSound("success");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Network issue while contacting CRYPTORA AI."
      );
      playSound("warn");
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    playSound("clear");
    setMessages((prev) => prev.slice(0, 1));
    setError(null);
    setInput("");
  };

  const headingDescription =
    variant === "dashboard"
      ? "Your personal password-security learning assistant. Ask questions, understand password risks and learn how to protect your digital accounts."
      : variant === "education"
      ? "Interactive password-security tutor—ask follow-up questions, simplify concepts, and explore safe examples."
      : "Focused password-security education assistant. Ask anything about strong passwords, passphrases, 2FA, breaches, or password managers.";

  const isLive = Boolean(apiStatus?.configured);

  return (
    <section
      aria-label={
        variant === "dashboard"
          ? "Meet CRYPTORA AI"
          : variant === "education"
          ? "Learn with CRYPTORA AI"
          : "CRYPTORA AI"
      }
      className="glass-panel rounded-[20px] p-5 sm:p-7 flex flex-col gap-4"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="section-label">
              {variant === "education" ? "AI Tutor" : "Assistant"}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-mono-code font-medium border ${
                isLive
                  ? "bg-[var(--strength-green-bg)] text-[var(--strength-green)] border-emerald-500/25"
                  : "bg-[var(--accent-gold-soft)] text-[var(--accent-gold)] border-[var(--border-gold)]"
              }`}
            >
              {isLive ? (
                <>
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  <span>Live OpenAI Responses API</span>
                </>
              ) : (
                <>
                  <Clock className="h-3 w-3" aria-hidden="true" />
                  <span>Coming Soon • AI Integration Later</span>
                </>
              )}
            </span>
          </div>

          <h2 className="section-title text-2xl sm:text-3xl">
            {variant === "dashboard" ? (
              <>
                Meet <strong>CRYPTORA AI</strong>
              </>
            ) : variant === "education" ? (
              <>
                Learn with <strong>CRYPTORA AI</strong>
              </>
            ) : (
              <>
                CRYPTORA <strong>AI</strong>
              </>
            )}
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed max-w-2xl">
            {headingDescription}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleClear}
            className="btn-pill-ghost !py-1.5 !px-3.5 text-xs cursor-pointer"
          >
            <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear Chat</span>
          </button>
          {variant !== "full" && (
            <Link
              href="/assistant"
              onClick={() => playSound("click")}
              className="btn-pill-primary !py-1.5 !px-4 text-xs"
            >
              <span>Open Full AI Assistant</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>

      {/* Coming Soon + Privacy Status Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {!isLive && (
          <div className="rounded-xl border border-[var(--border-gold)] bg-[var(--accent-gold-soft)] px-3.5 py-2.5 flex items-start gap-2 text-[11.5px] text-[var(--text-secondary)]">
            <Clock
              className="h-3.5 w-3.5 mt-0.5 shrink-0 text-[var(--accent-gold)]"
              aria-hidden="true"
            />
            <span>
              <strong className="text-[var(--accent-gold)]">
                Coming Soon:
              </strong>{" "}
              I&apos;ll integrate the live AI API later. Preview mode currently
              uses built-in educational responses.
            </span>
          </div>
        )}
        <div
          className={`rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-solid)]/80 px-3.5 py-2.5 flex items-start gap-2 text-[11.5px] text-[var(--text-muted)] ${
            isLive ? "sm:col-span-2" : ""
          }`}
        >
          <Lock
            className="h-3.5 w-3.5 mt-0.5 shrink-0 text-[var(--accent-electric)]"
            aria-hidden="true"
          />
          <span>
            Isolated from password tools—CRYPTORA AI never sees your checker or
            comparison inputs. Do not enter real passwords here.
          </span>
        </div>
      </div>

      {/* Suggested Questions */}
      <div className="flex flex-wrap gap-2" aria-label="Suggested questions">
        {suggestedQuestions.map((q) => (
          <button
            key={q}
            type="button"
            disabled={loading}
            onClick={() => void sendQuestion(q)}
            className="text-left text-xs rounded-full border border-[var(--border-subtle)] bg-[var(--bg-solid)] hover:border-[var(--border-accent)] hover:text-[var(--accent-electric)] px-3.5 py-1.5 text-[var(--text-secondary)] transition-colors cursor-pointer disabled:opacity-50"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Message Stream */}
      <div
        ref={listRef}
        aria-live="polite"
        className={`rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-terminal)] p-4 overflow-y-auto space-y-3 ${
          variant === "full"
            ? "h-[360px] sm:h-[420px]"
            : "h-[230px] sm:h-[260px]"
        }`}
      >
        {messages.map((msg) => {
          const isUser = msg.role === "user";
          return (
            <div
              key={msg.id}
              className={`flex ${isUser ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[88%] sm:max-w-[80%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm leading-relaxed ${
                  isUser
                    ? "bg-[var(--accent-blue)] text-white rounded-br-sm"
                    : "bg-[var(--bg-solid)] text-[#EDF1F7] border border-white/[0.06] rounded-bl-sm"
                }`}
              >
                {!isUser && (
                  <div className="flex items-center gap-1.5 mb-1 font-mono-code text-[10px] uppercase tracking-wider text-[var(--accent-gold)]">
                    <Bot className="h-3 w-3" aria-hidden="true" />
                    <span>CRYPTORA AI</span>
                  </div>
                )}
                <p className="whitespace-pre-wrap">{msg.content}</p>
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex justify-start">
            <div className="rounded-2xl rounded-bl-sm bg-[var(--bg-solid)] border border-white/[0.06] px-4 py-2.5 text-xs text-[var(--text-muted)] flex items-center gap-2">
              <span className="inline-flex gap-1" aria-hidden="true">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-blue)] animate-bounce" />
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-blue)] animate-bounce [animation-delay:120ms]" />
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-blue)] animate-bounce [animation-delay:240ms]" />
              </span>
              <span>Processing question...</span>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/35 bg-[var(--strength-red-bg)] px-3.5 py-2.5 text-xs text-[var(--strength-red)] flex items-center gap-2"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {/* Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendQuestion(input);
        }}
        className="flex items-center gap-2.5"
      >
        <label htmlFor={`ai-input-${variant}`} className="sr-only">
          Ask CRYPTORA AI a password security question
        </label>
        <input
          id={`ai-input-${variant}`}
          type="text"
          maxLength={500}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about passphrases, 2FA, password managers, or breaches..."
          className="flex-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-solid)] px-5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-electric)] focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          aria-label="Send question to CRYPTORA AI"
          className="btn-pill-primary !py-2.5 !px-5 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Send</span>
        </button>
      </form>
    </section>
  );
}
