"use client";

import { useState, useEffect, useRef } from "react";
import AppShell from "@/components/AppShell";
import {
  Bot,
  Send,
  Sparkles,
  Mail,
  CalendarDays,
  CircleAlert,
  ArrowUpRight,
  User as UserIcon,
  Loader2,
  Trash2,
} from "lucide-react";
import { getClientCache, setClientCache } from "@/app/lib/clientCache";

const SUGGESTIONS = [
  {
    icon: Mail,
    text: "How many emails did I get today?",
  },
  {
    icon: CircleAlert,
    text: "What needs my attention?",
  },
  {
    icon: CalendarDays,
    text: "What's on my schedule today?",
  },
  {
    icon: Sparkles,
    text: "Give me a summary of my day",
  },
];

const CHAT_CACHE_KEY = "compass_agent_chat_history";

export default function AgentPage() {
  const cachedMessages = getClientCache(CHAT_CACHE_KEY);
  const [messages, setMessages] = useState(
    Array.isArray(cachedMessages) ? cachedMessages : []
  );
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSubmit = async (e, overrideText) => {
    if (e && e.preventDefault) e.preventDefault();

    const textToSend = (overrideText || message).trim();
    if (!textToSend || loading) return;

    setError("");
    setMessage("");

    const userMsg = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setClientCache(CHAT_CACHE_KEY, nextMessages);
    setLoading(true);

    try {
      // Send last 6 messages as context history
      const history = messages.slice(-6).map((m) => ({
        role: m.sender === "user" ? "user" : "model",
        text: m.text,
      }));

      const response = await fetch("/api/agent", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: textToSend,
          history,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(
          data.message || "Failed to get an AI response. Please try again."
        );
        return;
      }

      const aiMsg = {
        id: `ai-${Date.now()}`,
        sender: "ai",
        text: data.reply || "I couldn't process that response.",
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };

      const updatedMessages = [...nextMessages, aiMsg];
      setMessages(updatedMessages);
      setClientCache(CHAT_CACHE_KEY, updatedMessages);
    } catch (err) {
      console.error("Agent request failed:", err);
      setError("Network error. Could not connect to the AI Agent service.");
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  function handleClearChat() {
    setMessages([]);
    setClientCache(CHAT_CACHE_KEY, []);
    setError("");
  }

  function useSuggestion(text) {
    handleSubmit(null, text);
  }

  return (
    <AppShell
      title="AI Agent"
      subtitle="Your personal intelligence assistant"
    >
      <div className="max-w-4xl mx-auto">
        {/* Hero */}
        <section className="pt-6 md:pt-10 text-center">
          <div
            className="
              mx-auto
              w-12 h-12
              rounded-[14px]
              bg-accent-purple/10
              border border-accent-purple/10
              flex items-center justify-center
              mb-5
            "
          >
            <Bot
              size={23}
              className="text-accent-purple"
            />
          </div>

          <p
            className="
              text-[11px]
              uppercase
              tracking-[0.14em]
              font-semibold
              text-accent-purple
              mb-2
            "
          >
            Your AI Agent
          </p>

          <h2
            className="
              font-display
              text-[28px]
              md:text-[36px]
              font-semibold
              tracking-tight
              text-ink
            "
          >
            Ask me anything about your day.
          </h2>

          <p
            className="
              mt-3
              text-[14px]
              md:text-[15px]
              text-muted
              max-w-[55ch]
              mx-auto
              leading-relaxed
            "
          >
            I can help you understand your emails, schedule,
            tasks and important updates.
          </p>
        </section>

        {/* Suggestions */}
        <section className="mt-9">
          <p className="text-[11px] font-medium text-faint mb-3">
            TRY ASKING
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {SUGGESTIONS.map((suggestion) => {
              const Icon = suggestion.icon;

              return (
                <button
                  key={suggestion.text}
                  type="button"
                  onClick={() => useSuggestion(suggestion.text)}
                  disabled={loading}
                  className="
                    group
                    flex items-center
                    gap-3
                    text-left
                    p-3.5
                    rounded-[11px]
                    bg-surface
                    border border-border
                    hover:border-accent-purple/30
                    hover:bg-accent-purple/5
                    disabled:opacity-50
                    disabled:cursor-not-allowed
                    transition-all
                  "
                >
                  <span
                    className="
                      w-8 h-8
                      rounded-[8px]
                      bg-surface2
                      flex items-center justify-center
                      shrink-0
                      group-hover:bg-accent-purple/10
                    "
                  >
                    <Icon
                      size={15}
                      className="
                        text-muted
                        group-hover:text-accent-purple
                      "
                    />
                  </span>

                  <span className="flex-1 text-[13px] text-ink">
                    {suggestion.text}
                  </span>

                  <ArrowUpRight
                    size={14}
                    className="
                      text-faint
                      group-hover:text-accent-purple
                    "
                  />
                </button>
              );
            })}
          </div>
        </section>

        {/* Conversation area */}
        <section
          className="
            mt-8
            min-h-[340px]
            max-h-[550px]
            flex flex-col
            rounded-[16px]
            border border-border
            bg-surface
            overflow-hidden
          "
        >
          {/* Header if conversation has started */}
          {messages.length > 0 && (
            <div className="flex items-center justify-between px-5 py-3 border-b border-border bg-surface2/40 text-[12px] text-muted">
              <span className="flex items-center gap-1.5 font-medium text-ink">
                <Bot size={14} className="text-accent-purple" />
                Active Conversation
              </span>
              <button
                type="button"
                onClick={handleClearChat}
                className="flex items-center gap-1 text-[11px] text-faint hover:text-accent-pink transition-colors"
                title="Clear conversation"
              >
                <Trash2 size={12} />
                Clear
              </button>
            </div>
          )}

          {/* Messages scroll area */}
          <div className="flex-1 p-5 overflow-y-auto space-y-4">
            {messages.length === 0 ? (
              <div
                className="
                  min-h-[260px]
                  flex flex-col
                  items-center
                  justify-center
                  text-center
                  my-auto
                "
              >
                <div
                  className="
                    w-10 h-10
                    rounded-full
                    bg-surface2
                    flex items-center justify-center
                    mb-3
                  "
                >
                  <Sparkles
                    size={17}
                    className="text-accent-purple"
                  />
                </div>

                <p className="text-[13px] font-medium text-ink">
                  Your conversation will appear here
                </p>

                <p className="text-[12px] text-muted mt-1 max-w-[42ch]">
                  Ask a question below and your AI Agent will
                  analyze your connected information.
                </p>
              </div>
            ) : (
              messages.map((m) => {
                const isUser = m.sender === "user";
                return (
                  <div
                    key={m.id}
                    className={`flex items-start gap-3 ${
                      isUser ? "flex-row-reverse" : "flex-row"
                    }`}
                  >
                    {/* Avatar */}
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-[11px] ${
                        isUser
                          ? "bg-accent-purple text-white"
                          : "bg-accent-purple/10 text-accent-purple border border-accent-purple/20"
                      }`}
                    >
                      {isUser ? <UserIcon size={13} /> : <Bot size={13} />}
                    </div>

                    {/* Bubble */}
                    <div
                      className={`max-w-[85%] sm:max-w-[75%] rounded-[14px] px-4 py-2.5 text-[13px] leading-relaxed ${
                        isUser
                          ? "bg-accent-purple text-white rounded-tr-sm"
                          : "bg-surface2 border border-border text-ink rounded-tl-sm whitespace-pre-wrap"
                      }`}
                    >
                      <p>{m.text}</p>
                      {m.timestamp && (
                        <span
                          className={`block text-[10px] mt-1 font-mono ${
                            isUser ? "text-white/60 text-right" : "text-faint"
                          }`}
                        >
                          {m.timestamp}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}

            {/* Loading indicator */}
            {loading && (
              <div className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-full bg-accent-purple/10 text-accent-purple border border-accent-purple/20 flex items-center justify-center shrink-0">
                  <Bot size={13} />
                </div>
                <div className="bg-surface2 border border-border text-muted rounded-[14px] rounded-tl-sm px-4 py-2.5 text-[12px] flex items-center gap-2">
                  <Loader2 size={13} className="animate-spin text-accent-purple" />
                  <span>AI Agent is analyzing your day...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </section>

        {/* Error Banner */}
        {error && (
          <div className="mt-3 px-3.5 py-2.5 rounded-[8px] border border-accent-red/20 bg-accent-red/5 flex items-start justify-between gap-2">
            <p className="text-[12px] text-accent-red leading-relaxed">
              {error}
            </p>
            <button
              type="button"
              onClick={() => setError("")}
              className="text-[11px] text-accent-red hover:underline font-mono shrink-0 mt-0.5"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Input Form */}
        <section className="mt-4">
          <form onSubmit={handleSubmit}>
            <div
              className="
                flex items-center
                gap-2
                p-2
                rounded-[13px]
                bg-surface
                border border-border
                focus-within:border-accent-purple/40
                focus-within:ring-2
                focus-within:ring-accent-purple/10
                transition-all
              "
            >
              <input
                ref={inputRef}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                disabled={loading}
                placeholder={
                  loading
                    ? "Waiting for AI Agent response..."
                    : "Ask about your emails, schedule or priorities..."
                }
                className="
                  flex-1
                  min-w-0
                  px-3
                  py-2.5
                  bg-transparent
                  text-[13px]
                  text-ink
                  placeholder:text-faint
                  outline-none
                  disabled:opacity-50
                "
              />

              <button
                type="submit"
                disabled={!message.trim() || loading}
                className="
                  w-9 h-9
                  rounded-[9px]
                  flex items-center justify-center
                  bg-accent-purple
                  text-white
                  disabled:opacity-30
                  disabled:cursor-not-allowed
                  hover:opacity-90
                  transition-opacity
                  shrink-0
                "
                aria-label="Send message"
              >
                {loading ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <Send size={15} />
                )}
              </button>
            </div>
          </form>

          <p className="text-center text-[10px] text-faint mt-2.5">
            AI Agent uses your connected apps and tasks to answer questions.
          </p>
        </section>
      </div>
    </AppShell>
  );
}
