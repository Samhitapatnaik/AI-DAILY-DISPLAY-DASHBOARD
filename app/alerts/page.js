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
} from "lucide-react";
import { alertsList, alertStats, aiSuggestedAlerts } from "@/data/mock";

const STAT_ICON = { bell: Bell, clock: Clock, flag: Flag, check: CheckCircle2 };
const APP_ICON = { mail: Mail, calendar: Calendar, github: Github, sparkles: Sparkles, message: MessageCircle };

export default function AlertsPage() {
  return (
    <AppShell title="Alerts" subtitle="Important alerts from your connected apps, monitored in the background by Trigger.dev.">
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {alertStats.map((s) => (
          <AlertStatCard key={s.label} icon={STAT_ICON[s.icon]} value={s.value} label={s.label} tone={s.tone} />
        ))}
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-[1.6fr_1fr] gap-6">
        <div className="rounded-card border border-border bg-surface px-5 md:px-6 py-5">
          <div className="flex items-center justify-between mb-1">
            <div>
              <h3 className="font-display text-[15px] text-ink font-medium">Recent Alerts Timeline</h3>
              <p className="text-[12.5px] text-faint mt-0.5">Realtime updates from AI and custom Trigger.dev monitoring jobs.</p>
            </div>
            <button
              aria-label="Refresh"
              className="w-8 h-8 rounded-full border border-border flex items-center justify-center text-muted hover:text-ink hover:border-faint transition-colors shrink-0"
            >
              <RefreshCw size={14} />
            </button>
          </div>

          <div className="mt-4 mb-2 rounded-[8px] bg-accent-blue/8 border border-accent-blue/15 px-4 py-2.5 text-[13px] text-accent-blue">
            AI created {alertsList.length} alerts from 34 scanned items.
          </div>

          <div>
            {alertsList.map((alert) => (
              <AlertRow key={alert.title} {...alert} icon={APP_ICON[alert.icon]} />
            ))}
          </div>
        </div>

        <div className="rounded-card border border-border bg-surface p-5 h-fit">
          <div className="flex items-center gap-3 mb-4">
            <span className="w-9 h-9 rounded-[9px] bg-accent-purple/10 text-accent-purple flex items-center justify-center shrink-0">
              <Sparkles size={16} />
            </span>
            <div>
              <h3 className="font-display text-[15px] text-ink font-medium">AI Suggested Alerts</h3>
              <p className="text-[12px] text-faint">Generated from real connected app activity.</p>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            {aiSuggestedAlerts.map((s) => (
              <SuggestedAlertCard
                key={s.title}
                icon={Sparkles}
                title={s.title}
                description={s.description}
                priority={s.priority}
                apps={s.apps.map((a) => APP_ICON[a])}
              />
            ))}
          </div>
        </div>
      </section>
    </AppShell>
  );
}
