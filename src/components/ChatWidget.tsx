"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  X,
  Send,
  Sparkles,
  CloudSun,
  MapPin,
  FileText,
  Compass,
  RotateCcw,
} from "lucide-react";

interface ChatMessage {
  role: "user" | "model";
  text: string;
}

const INITIAL_GREETING: ChatMessage = {
  role: "model",
  text: "Meet Raahi, your 24/7 travel companion at Namoh Tourism. Plan your dream Indian getaway — ask for destinations, packages, or an instant custom quote!",
};

const SUGGESTED_PROMPTS = [
  {
    icon: MapPin,
    label: "Plan a Shimla & Manali or Kashmir trip",
    color: "text-blue-600 bg-blue-50",
  },
  {
    icon: FileText,
    label: "Get a customized family tour quote",
    color: "text-emerald-600 bg-emerald-50",
  },
  {
    icon: Compass,
    label: "Which destinations are best right now?",
    color: "text-indigo-600 bg-indigo-50",
  },
  {
    icon: CloudSun,
    label: "Check live weather in Manali",
    color: "text-amber-600 bg-amber-50",
  },
];

function renderFormattedText(text: string): React.ReactNode[] {
  const tokenRegex =
    /(\*\*\[[^\]]+\]\([^)]+\)\*\*|\[[^\]]+\]\(\/packages\/[a-z0-9-]+\)|\[[^\]]+\]\(https?:\/\/[^\s)]+\)|\*\*[^*]+\*\*|\/packages\/[a-z0-9-]+|https?:\/\/[^\s)]+)/gi;
  const parts = text.split(tokenRegex);

  return parts.map((part, index) => {
    if (!part) return null;

    const cleanPart =
      part.startsWith("**") && part.endsWith("**") && part.length > 4
        ? part.slice(2, -2)
        : part;

    const mdLinkMatch = cleanPart.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (mdLinkMatch) {
      const [, label, href] = mdLinkMatch;
      if (href.startsWith("/packages/")) {
        return (
          <Link
            key={index}
            href={href}
            className="font-semibold text-[#002855] underline decoration-[#d4af37] underline-offset-2 hover:text-blue-700"
          >
            {label}
          </Link>
        );
      }
      return (
        <a
          key={index}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-blue-600 underline underline-offset-2 hover:text-blue-800"
        >
          {label}
        </a>
      );
    }

    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={index} className="font-semibold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }

    if (part.startsWith("/packages/")) {
      return (
        <Link
          key={index}
          href={part}
          className="font-semibold text-[#002855] underline decoration-[#d4af37] underline-offset-2 hover:text-blue-700"
        >
          {part}
        </Link>
      );
    }

    if (part.startsWith("http://") || part.startsWith("https://")) {
      return (
        <a
          key={index}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-blue-600 underline underline-offset-2 hover:text-blue-800"
        >
          {part}
        </a>
      );
    }

    return <React.Fragment key={index}>{part}</React.Fragment>;
  });
}

const FOLLOW_UP_CHIPS = [
  "Get custom quote",
  "Check weather",
  "Show packages",
  "Cab & inclusions",
];

const STORAGE_KEY = "namoh_raahi_chat";

export default function ChatWidget() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_GREETING]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const hasUserStarted = messages.length > 1;

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setMessages(parsed);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // Ignore storage errors
    }
  }, [messages]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isLoading, isOpen]);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => inputRef.current?.focus(), 120);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isLoading) return;

    const updatedMessages: ChatMessage[] = [
      ...messages,
      { role: "user", text: trimmed },
    ];
    setMessages(updatedMessages);
    setInput("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages,
          currentPath: pathname,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data?.reply) {
        throw new Error(data?.error || "Unable to reach assistant");
      }

      setMessages((prev) => [
        ...prev,
        { role: "model", text: String(data.reply) },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "model",
          text: "I'm having trouble connecting right now. Please try again in a moment, or reach out via our Contact Us page for quick assistance.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleReset = () => {
    if (isLoading) return;
    setMessages([INITIAL_GREETING]);
    setInput("");
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end font-sans">
      {isOpen && (
        <div
          role="dialog"
          aria-label="Raahi - Namoh Tourism AI Assistant"
          className="flex h-[560px] max-h-[calc(100vh-2.5rem)] w-[calc(100vw-2rem)] max-w-[390px] flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-[0_20px_60px_-15px_rgba(0,40,85,0.28)]"
        >
          {/* Top Bar */}
          <div className="flex items-center justify-between border-b border-slate-100 bg-white px-4 py-3">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close chat"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200/80 bg-white text-slate-600 shadow-sm transition-colors hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-1.5">
              <span className="text-sm font-bold tracking-tight text-[#002855]">
                Raahi
              </span>
              <Sparkles className="h-3.5 w-3.5 text-blue-500" />
            </div>

            <button
              type="button"
              onClick={handleReset}
              disabled={!hasUserStarted || isLoading}
              aria-label="Reset conversation"
              title="New Chat"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200/80 bg-white text-slate-500 shadow-sm transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:opacity-35 cursor-pointer disabled:cursor-default"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto bg-gradient-to-b from-slate-50/70 to-white px-4 py-4">
            {!hasUserStarted ? (
              <div className="flex flex-col">
                {/* Hero Welcome */}
                <div className="mb-5 pt-1">
                  <h3 className="text-2xl font-bold tracking-tight text-slate-900">
                    Hi,{" "}
                    <span className="bg-gradient-to-r from-[#002855] via-blue-600 to-sky-500 bg-clip-text text-transparent">
                      There
                    </span>{" "}
                    <span className="inline-block text-blue-500">✦</span>
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">
                    {INITIAL_GREETING.text}
                  </p>
                </div>

                {/* Suggestion Cards */}
                <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  You may try asking
                </p>
                <div className="space-y-2.5">
                  {SUGGESTED_PROMPTS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => sendMessage(item.label)}
                        className="flex w-full items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-3 text-left text-[13px] font-medium text-slate-700 shadow-sm transition-all hover:border-blue-300 hover:bg-blue-50/30 hover:shadow cursor-pointer"
                      >
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${item.color}`}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        <span className="leading-snug">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {messages.map((msg, idx) => {
                  const isUser = msg.role === "user";
                  return (
                    <div
                      key={idx}
                      className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed shadow-sm ${
                          isUser
                            ? "rounded-br-sm bg-gradient-to-br from-[#002855] to-[#0a4180] text-white"
                            : "rounded-bl-sm border border-slate-200/80 bg-white text-slate-700"
                        }`}
                      >
                        {isUser ? msg.text : renderFormattedText(msg.text)}
                      </div>
                    </div>
                  );
                })}

                {isLoading && (
                  <div className="flex justify-start">
                    <div className="flex items-center gap-2 rounded-2xl rounded-bl-sm border border-slate-200/80 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-500 shadow-sm">
                      <span className="flex gap-1">
                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-blue-500 [animation-delay:-0.3s]" />
                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-blue-500 [animation-delay:-0.15s]" />
                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-blue-500" />
                      </span>
                      <span>Thinking...</span>
                    </div>
                  </div>
                )}
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Mobile-friendly Follow-up Quick-Reply Chips */}
          {hasUserStarted && !isLoading && (
            <div className="flex gap-1.5 overflow-x-auto border-t border-slate-100 bg-slate-50/70 px-3 py-2 no-scrollbar">
              {FOLLOW_UP_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => sendMessage(chip)}
                  className="shrink-0 rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-medium text-[#002855] shadow-sm transition-colors hover:border-blue-300 hover:bg-blue-50/60 cursor-pointer"
                >
                  {chip}
                </button>
              ))}
            </div>
          )}

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-slate-100 bg-white p-3"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about weather, trips, or quotes..."
              disabled={isLoading}
              className="flex-1 rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-[13px] text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              aria-label="Send message"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#002855] text-white shadow-sm transition-all hover:bg-[#001d40] disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {/* Glossy Orb Floating Trigger (hidden when chat is open) */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-expanded={false}
          aria-label="Ask Raahi"
          className="group flex items-center gap-2.5 rounded-full bg-white/95 py-1.5 pl-3.5 pr-1.5 shadow-[0_10px_30px_rgba(0,40,85,0.22)] ring-1 ring-slate-200/90 backdrop-blur-md transition-all hover:scale-105 hover:shadow-[0_14px_34px_rgba(37,99,235,0.28)] active:scale-95 cursor-pointer"
        >
          <span className="text-xs font-semibold tracking-wide text-[#002855]">
            Ask Raahi
          </span>
          <span
            className="relative flex h-11 w-11 items-center justify-center rounded-full shadow-inner"
            style={{
              background:
                "radial-gradient(circle at 70% 75%, #38bdf8 0%, #1d4ed8 42%, #002855 78%, #020617 100%)",
            }}
          >
            <Sparkles className="h-5 w-5 text-white drop-shadow-[0_0_6px_rgba(255,255,255,0.8)]" />
          </span>
        </button>
      )}
    </div>
  );
}
