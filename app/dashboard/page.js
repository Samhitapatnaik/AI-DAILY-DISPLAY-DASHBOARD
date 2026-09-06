import AppShell from "@/components/AppShell";
import StatCard from "@/components/StatCard";
import ScheduleList from "@/components/ScheduleList";
import TaskList from "@/components/TaskList";
import { getUserFromToken } from "@/app/lib/auth";
import { redirect } from "next/navigation";

import { briefing, stats, schedule, tasks } from "@/data/mock";

export default async function OverviewPage() {
  const user=await getUserFromToken();
  if(!user){
    redirect("/login");
  }

  return (
    <AppShell title="Overview" subtitle="Thursday, 3 September">
      <section className="mb-8">
        <h2 className="font-display text-[24px] md:text-[28px] text-ink leading-tight">
          Good afternoon, {briefing.greetingName}.
        </h2>

        <p className="text-[14px] text-muted mt-1.5 max-w-[52ch]">
          {briefing.focusSummary}
        </p>
      </section>

      <section className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
        {stats.map((s) => (
          <StatCard key={s.label} {...s} />
        ))}
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 rounded-card border border-border bg-surface p-5 md:p-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-display text-[15px] text-ink">
              Today's schedule
            </h3>

            <span className="font-mono text-[11px] text-faint">
              5 items
            </span>
          </div>

          <ScheduleList items={schedule} />
        </div>

        <div className="lg:col-span-2 rounded-card border border-border bg-surface p-5 md:p-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-display text-[15px] text-ink">
              Task queue
            </h3>

            <span className="font-mono text-[11px] text-faint">
              {tasks.filter((t) => !t.done).length} open
            </span>
          </div>

          <TaskList items={tasks} />
        </div>
      </section>
    </AppShell>
  );
}