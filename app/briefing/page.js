"use client";

import AppShell from "@/components/AppShell";
import {
  Sparkles,
  Mail,
  CalendarDays,
  CircleAlert,
  ArrowRight,
  Clock3,
} from "lucide-react";

const highlights = [
  {
    icon: Mail,
    title: "Email activity",
    value: "12",
    description: "emails received today",
  },
  {
    icon: CalendarDays,
    title: "Your schedule",
    value: "3",
    description: "events scheduled today",
  },
  {
    icon: CircleAlert,
    title: "Needs attention",
    value: "4",
    description: "items may need a response",
  },
];

const priorities = [
  {
    title: "Reply to important emails",
    description: "2 emails appear to need a response today.",
    source: "Gmail",
  },
  {
    title: "Prepare for your afternoon meeting",
    description: "Your next scheduled event starts at 2:30 PM.",
    source: "Calendar",
  },
  {
    title: "Follow up on pending tasks",
    description: "You have 2 open tasks that are becoming overdue.",
    source: "Tasks",
  },
];

export default function BriefingPage() {
  return (
    <AppShell
      title="Daily Briefing"
      subtitle="Your AI-generated view of the day"
    >
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <section className="mb-8">
          <div className="flex items-start gap-3">
            <div
              className="
                w-10 h-10
                rounded-[11px]
                bg-accent-purple/10
                flex items-center justify-center
                shrink-0
              "
            >
              <Sparkles
                size={19}
                className="text-accent-purple"
              />
            </div>

            <div>
              <p className="text-[11px] uppercase tracking-[0.13em] font-semibold text-accent-purple">
                AI Daily Briefing
              </p>

              <h2 className="font-display text-[26px] md:text-[32px] font-semibold tracking-tight text-ink mt-1">
                Here's what matters today.
              </h2>

              <p className="text-[13px] text-muted mt-2 max-w-[58ch] leading-relaxed">
                A quick overview of your communication, schedule and
                priorities so you know where to focus.
              </p>
            </div>
          </div>
        </section>

        {/* AI Summary */}
        <section
          className="
            rounded-[16px]
            border border-accent-purple/15
            bg-accent-purple/5
            p-5 md:p-6
            mb-6
          "
        >
          <div className="flex items-center gap-2 mb-3">
            <Sparkles
              size={15}
              className="text-accent-purple"
            />

            <span className="text-[12px] font-semibold text-ink">
              AI Summary
            </span>
          </div>

          <p className="text-[14px] text-ink leading-7 max-w-[80ch]">
            Your morning looks relatively light, but there are a few
            communication items worth handling before your afternoon
            schedule gets busy. Two emails appear to require a response,
            and you have an upcoming meeting to prepare for.
          </p>

          <div className="flex items-center gap-2 mt-4 text-[11px] text-muted">
            <Clock3 size={13} />
            Generated this morning
          </div>
        </section>

        {/* Snapshot */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-7">
          {highlights.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="
                  rounded-[14px]
                  border border-border
                  bg-surface
                  p-4
                "
              >
                <div className="flex items-center justify-between">
                  <span className="text-[12px] text-muted">
                    {item.title}
                  </span>

                  <Icon
                    size={15}
                    className="text-faint"
                  />
                </div>

                <div className="mt-4">
                  <span className="font-display text-[25px] font-semibold text-ink">
                    {item.value}
                  </span>

                  <p className="text-[11px] text-faint mt-1">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </section>

        {/* Priorities */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display text-[15px] font-medium text-ink">
                Today's priorities
              </h3>

              <p className="text-[11px] text-faint mt-1">
                Suggested by your AI Agent
              </p>
            </div>

            <span className="text-[11px] text-faint">
              3 items
            </span>
          </div>

          <div className="space-y-2.5">
            {priorities.map((item, index) => (
              <div
                key={item.title}
                className="
                  group
                  flex items-center gap-4
                  rounded-[13px]
                  border border-border
                  bg-surface
                  p-4
                  hover:border-border-strong
                  transition-colors
                "
              >
                <div
                  className="
                    w-8 h-8
                    rounded-full
                    bg-surface2
                    flex items-center justify-center
                    text-[11px]
                    font-medium
                    text-muted
                    shrink-0
                  "
                >
                  {index + 1}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-medium text-ink">
                    {item.title}
                  </p>

                  <p className="text-[11px] text-muted mt-1">
                    {item.description}
                  </p>
                </div>

                <span
                  className="
                    hidden sm:block
                    text-[10px]
                    px-2 py-1
                    rounded-full
                    bg-surface2
                    text-faint
                  "
                >
                  {item.source}
                </span>

                <ArrowRight
                  size={14}
                  className="
                    text-faint
                    group-hover:text-accent-purple
                    transition-colors
                  "
                />
              </div>
            ))}
          </div>
        </section>

        {/* Footer */}
        <section
          className="
            mt-6
            rounded-[13px]
            border border-border
            bg-surface
            px-4 py-3
            flex items-center justify-between
            gap-3
          "
        >
          <p className="text-[11px] text-muted">
            Your briefing will become smarter as more apps are connected.
          </p>

          <a
            href="/integrations"
            className="
              shrink-0
              text-[11px]
              font-medium
              text-accent-purple
              hover:underline
            "
          >
            Manage apps
          </a>
        </section>

      </div>
    </AppShell>
  );
}