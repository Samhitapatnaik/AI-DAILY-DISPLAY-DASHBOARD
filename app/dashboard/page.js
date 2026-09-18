import AppShell from "@/components/AppShell";
import StatCard from "@/components/StatCard";
import ScheduleSection from "@/components/ScheduleSection";
import TodoList from "@/components/TodoList";
import GmailCountCard from "@/components/GmailCountCard";

import { getUserFromToken } from "@/app/lib/auth";
import { redirect } from "next/navigation";

import { briefing, stats } from "@/data/mock";

export default async function OverviewPage() {
  const user = await getUserFromToken();

  if (!user) {
    redirect("/login");
  }

  return (
    <AppShell
      title="Overview"
      subtitle="Thursday, 3 September"
    >
      {/* ───────────────── Welcome ───────────────── */}
      <section className="mb-8">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.12em] font-semibold text-accent-purple mb-2">
              Your daily command center
            </p>

            <h2 className="font-display text-[24px] md:text-[30px] text-ink leading-tight tracking-tight">
              Good afternoon, {briefing.greetingName}.
            </h2>

            <p className="text-[14px] text-muted mt-2 max-w-[58ch] leading-relaxed">
              Here's what needs your attention today.
            </p>
          </div>

          <div className="hidden md:flex items-center gap-2 px-3 py-2 rounded-[9px] bg-surface border border-border">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full rounded-full bg-accent-green opacity-50 animate-ping" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-accent-green" />
            </span>

            <span className="text-[11px] font-medium text-muted">
              AI synced
            </span>
          </div>
        </div>
      </section>

      {/* ───────────────── Stats ───────────────── */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
  <div className="transition-transform duration-150 hover:-translate-y-[1px]">
    <GmailCountCard />
  </div>

  {stats.slice(1).map((stat) => (
    <div
      key={stat.label}
      className="transition-transform duration-150 hover:-translate-y-[1px]"
    >
      <StatCard {...stat} />
    </div>
  ))}
</section>

      {/* ───────────────── Main Content ───────────────── */}
      <section className="grid grid-cols-1 lg:grid-cols-5 gap-5">

        {/* Schedule */}
        
          <ScheduleSection />

        {/* Today's To-Do List */}
        <TodoList />

      </section>

      {/* ───────────────── AI Hint ───────────────── */}
      <section className="mt-5">
        <div
          className="
            rounded-card
            border border-accent-purple/10
            bg-accent-purple/5
            px-5 py-4
            flex flex-col sm:flex-row
            sm:items-center
            justify-between
            gap-3
          "
        >
          <div>
            <p className="text-[13px] font-medium text-ink">
              Need a quick answer?
            </p>

            <p className="text-[11px] text-muted mt-0.5">
              Ask your AI Agent about emails, meetings, tasks or your day.
            </p>
          </div>

          <a
            href="/agent"
            className="
              shrink-0
              inline-flex
              items-center
              justify-center
              px-3.5 py-2
              rounded-[8px]
              bg-accent-purple
              text-white
              text-[12px]
              font-medium
              hover:opacity-90
              transition-opacity
            "
          >
            Ask AI
          </a>
        </div>
      </section>
    </AppShell>
  );
}