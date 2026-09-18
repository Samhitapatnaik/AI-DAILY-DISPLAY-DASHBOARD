"use client";

import { useState } from "react";
import AppShell from "@/components/AppShell";
import {
  Bot,
  Send,
  Sparkles,
  Mail,
  CalendarDays,
  CircleAlert,
  ArrowUpRight,
} from "lucide-react";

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

export default function AgentPage() {
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
  e.preventDefault();

  if (!message.trim()) return;

  try {
    const response = await fetch("/api/agent", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      alert(data.message || "Something went wrong");
      return;
    }

    console.log("Agent response:", data);

    setMessage("");
  } catch (error) {
    console.error("Agent request failed:", error);
    alert("Something went wrong");
  }
};

  function useSuggestion(text) {
    setMessage(text);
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
            min-h-[280px]
            rounded-[16px]
            border border-border
            bg-surface
            overflow-hidden
          "
        >
          {/* Empty state */}
          <div
            className="
              min-h-[280px]
              flex flex-col
              items-center
              justify-center
              px-6
              text-center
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
        </section>

        {/* Input */}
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
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Ask about your emails, schedule or priorities..."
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
                "
              />

              <button
                type="submit"
                disabled={!message.trim()}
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
                <Send size={15} />
              </button>
            </div>
          </form>

          <p className="text-center text-[10px] text-faint mt-2.5">
            AI Agent uses your connected apps to answer questions.
          </p>
        </section>
      </div>
    </AppShell>
  );
}