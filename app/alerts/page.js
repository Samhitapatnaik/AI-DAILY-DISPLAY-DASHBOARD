import AppShell from "@/components/AppShell";
import AlertRow from "@/components/AlertRow";
import AlertStatCard from "@/components/AlertStatCard";
import SuggestedAlertCard from "@/components/SuggestedAlertCard";

import {
  Bell,
  Clock,
  Flag,
  CheckCircle2,
  Mail,
  Calendar,
  Github,
  Sparkles,
  MessageCircle,
  RefreshCw,
  ArrowUpRight,
  ShieldCheck,
} from "lucide-react";

import {
  alertsList,
  alertStats,
  aiSuggestedAlerts,
} from "@/data/mock";

const STAT_ICON = {
  bell: Bell,
  clock: Clock,
  flag: Flag,
  check: CheckCircle2,
};

const APP_ICON = {
  mail: Mail,
  calendar: Calendar,
  github: Github,
  sparkles: Sparkles,
  message: MessageCircle,
};

export default function AlertsPage() {
  return (
    <AppShell
      title="Alerts"
      subtitle="Stay ahead of important changes, follow-ups, and things that need your attention."
    >
      {/* Header */}
      <section className="mb-7">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-7 h-7 rounded-[8px] bg-accent-pink/10 text-accent-pink flex items-center justify-center">
                <Bell size={14} />
              </span>

              <span className="text-[11px] uppercase tracking-[0.12em] text-faint font-medium">
                Attention center
              </span>
            </div>

            <h2 className="font-display text-[24px] md:text-[28px] text-ink leading-tight">
              Things that need your attention.
            </h2>

            <p className="text-[13.5px] text-muted mt-1.5 max-w-[58ch]">
              AI monitors your connected apps and surfaces important events
              instead of making you search for them.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start md:self-auto">
            <span className="flex items-center gap-1.5 text-[11px] text-accent-green bg-accent-green/10 border border-accent-green/15 rounded-full px-3 py-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-accent-green animate-pulse" />
              Monitoring active
            </span>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-7">
        {alertStats.map((s) => (
          <div
            key={s.label}
            className="group transition-transform duration-200 hover:-translate-y-0.5"
          >
            <AlertStatCard
              icon={STAT_ICON[s.icon]}
              value={s.value}
              label={s.label}
              tone={s.tone}
            />
          </div>
        ))}
      </section>

      {/* Main content */}
      <section className="grid grid-cols-1 xl:grid-cols-[1.65fr_1fr] gap-6">
        {/* Timeline */}
        <div className="rounded-card border border-border bg-surface overflow-hidden">
          <div className="px-5 md:px-6 pt-5 pb-4 border-b border-border">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-display text-[15px] text-ink font-medium">
                    Recent alerts
                  </h3>

                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-surface2 text-faint font-mono">
                    {alertsList.length}
                  </span>
                </div>

                <p className="text-[12px] text-faint mt-1">
                  AI-detected events from your connected apps.
                </p>
              </div>

              <button
                aria-label="Refresh alerts"
                className="w-8 h-8 rounded-[8px] border border-border flex items-center justify-center text-muted hover:text-ink hover:bg-surface2 hover:border-faint transition-all shrink-0"
              >
                <RefreshCw size={14} />
              </button>
            </div>

            {/* Monitoring strip */}
            <div className="mt-4 flex items-center justify-between gap-3 rounded-[9px] bg-accent-blue/6 border border-accent-blue/10 px-3.5 py-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-7 h-7 rounded-[7px] bg-accent-blue/10 text-accent-blue flex items-center justify-center shrink-0">
                  <ShieldCheck size={14} />
                </span>

                <div className="min-w-0">
                  <p className="text-[12px] text-ink font-medium">
                    AI monitoring is active
                  </p>
                  <p className="text-[11px] text-faint truncate">
                    {alertsList.length} alerts created from recent activity
                  </p>
                </div>
              </div>

              <span className="hidden sm:block text-[10px] font-mono text-accent-blue whitespace-nowrap">
                LIVE
              </span>
            </div>
          </div>

          {/* Alert list */}
          <div className="px-5 md:px-6">
            {alertsList.length > 0 ? (
              alertsList.map((alert) => (
                <div
                  key={alert.title}
                  className="transition-colors hover:bg-surface2/40"
                >
                  <AlertRow
                    {...alert}
                    icon={APP_ICON[alert.icon]}
                  />
                </div>
              ))
            ) : (
              <div className="py-12 text-center">
                <CheckCircle2
                  size={24}
                  className="mx-auto text-accent-green mb-3"
                />
                <p className="text-[13px] text-ink font-medium">
                  You&apos;re all clear
                </p>
                <p className="text-[12px] text-faint mt-1">
                  No alerts need your attention right now.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* AI Suggestions */}
        <div className="rounded-card border border-border bg-surface p-5 h-fit">
          <div className="flex items-start justify-between gap-3 mb-5">
            <div className="flex items-start gap-3">
              <span className="w-9 h-9 rounded-[9px] bg-accent-purple/10 text-accent-purple flex items-center justify-center shrink-0">
                <Sparkles size={16} />
              </span>

              <div>
                <h3 className="font-display text-[15px] text-ink font-medium">
                  AI suggested alerts
                </h3>

                <p className="text-[12px] text-faint mt-0.5">
                  Patterns AI thinks may need your attention.
                </p>
              </div>
            </div>

            <button
              aria-label="View all suggestions"
              className="w-7 h-7 rounded-full flex items-center justify-center text-faint hover:text-ink hover:bg-surface2 transition-colors"
            >
              <ArrowUpRight size={14} />
            </button>
          </div>

          <div className="flex flex-col gap-3">
            {aiSuggestedAlerts.length > 0 ? (
              aiSuggestedAlerts.map((s) => (
                <SuggestedAlertCard
                  key={s.title}
                  icon={Sparkles}
                  title={s.title}
                  description={s.description}
                  priority={s.priority}
                  apps={s.apps.map((a) => APP_ICON[a])}
                />
              ))
            ) : (
              <div className="rounded-[9px] border border-dashed border-border p-6 text-center">
                <Sparkles
                  size={20}
                  className="mx-auto text-faint mb-2"
                />
                <p className="text-[12px] text-faint">
                  No new suggestions yet.
                </p>
              </div>
            )}
          </div>

          {/* Bottom CTA */}
          <div className="mt-5 pt-4 border-t border-border">
            <p className="text-[11px] text-faint leading-relaxed">
              AI suggestions are generated from activity across your
              connected apps. You stay in control of what gets monitored.
            </p>
          </div>
        </div>
      </section>
    </AppShell>
  );
}