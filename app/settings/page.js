"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  LogOut,
  User,
  Bell,
  Sparkles,
  Clock3,
  ShieldCheck,
  Brain,
  SlidersHorizontal,
} from "lucide-react";

import AppShell from "@/components/AppShell";
import ToggleRow from "@/components/ToggleRow";

export default function SettingsPage() {
  const router = useRouter();

  const [userProfile, setUserProfile] = useState({
    name: "",
    gmail: "",
  });

  useEffect(() => {
    async function fetchProfile() {
      try {
        const response = await fetch("/api/profile");
        if (response.ok) {
          const data = await response.json();
          if (data.user) {
            setUserProfile({
              name: data.user.name,
              gmail: data.user.gmail,
            });
          }
        }
      } catch (err) {
        console.error("Failed to load profile in Settings:", err);
      }
    }
    fetchProfile();
  }, []);

  const [notifications, setNotifications] = useState({
    critical: true,
    digest: true,
    mentions: false,
    weekly: true,
  });

  const [agentSettings, setAgentSettings] = useState({
    proactive: true,
    suggestions: true,
  });

  function flip(key) {
    setNotifications((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  }

  function flipAgent(key) {
    setAgentSettings((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  }

  async function handleLogout() {
    try {
      const response = await fetch("/api/logout", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Logout failed");
      }

      localStorage.removeItem("compass_user");

      router.push("/login");
    } catch (error) {
      console.error(error);
    }
  }

  return (
    <AppShell
      title="Settings"
      subtitle="Control how your AI agent works, communicates, and keeps you informed."
    >
      {/* Page intro */}
      <section className="mb-7">
        <div className="flex items-center gap-2 mb-2">
          <span className="w-7 h-7 rounded-[8px] bg-accent-purple/10 text-accent-purple flex items-center justify-center">
            <SlidersHorizontal size={14} />
          </span>

          <span className="text-[11px] uppercase tracking-[0.12em] text-faint font-medium">
            Control center
          </span>
        </div>

        <h2 className="font-display text-[24px] md:text-[28px] text-ink leading-tight">
          Make Compass work your way.
        </h2>

        <p className="text-[13.5px] text-muted mt-1.5 max-w-[60ch]">
          Configure your profile, AI behavior, notifications, and daily
          briefing preferences.
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Profile */}
        <section className="rounded-card border border-border bg-surface p-5 md:p-6 h-fit">
          <div className="flex items-center gap-3 mb-5">
            <span className="w-9 h-9 rounded-[9px] bg-accent-blue/10 text-accent-blue flex items-center justify-center">
              <User size={16} />
            </span>

            <div>
              <h3 className="font-display text-[15px] text-ink font-medium">
                Profile
              </h3>

              <p className="text-[11px] text-faint">
                Your personal details
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 mb-5 p-3 rounded-[9px] bg-surface2 border border-border">
            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-accent-blue to-accent-purple flex items-center justify-center text-[12px] text-white font-medium shrink-0">
              {userProfile.name
                ? userProfile.name
                    .split(" ")
                    .map((n) => n[0])
                    .filter(Boolean)
                    .slice(0, 2)
                    .join("")
                    .toUpperCase()
                : "—"}
            </div>

            <div className="min-w-0">
              <p className="text-[13px] text-ink font-medium truncate">
                {userProfile.name || "Loading..."}
              </p>

              <p className="text-[11px] text-faint truncate">
                {userProfile.gmail || ""}
              </p>
            </div>
          </div>

          <label className="block mb-4">
            <span className="text-[12px] text-muted">
              Display name
            </span>

            <input
              readOnly
              value={userProfile.name || ""}
              placeholder="Your name"
              className="mt-1.5 w-full bg-surface2 border border-border rounded-[7px] px-3 py-2 text-[13px] text-ink focus:border-accent-blue outline-none transition-colors"
            />
          </label>

          <label className="block mb-4">
            <span className="text-[12px] text-muted">
              Email
            </span>

            <input
              readOnly
              value={userProfile.gmail || ""}
              placeholder="Your email"
              className="mt-1.5 w-full bg-surface2 border border-border rounded-[7px] px-3 py-2 text-[13px] text-ink focus:border-accent-blue outline-none transition-colors"
            />
          </label>

          <label className="block">
            <span className="text-[12px] text-muted">
              Time zone
            </span>

            <select
              defaultValue="Asia/Kolkata (IST, UTC+5:30)"
              className="mt-1.5 w-full bg-surface2 border border-border rounded-[7px] px-3 py-2 text-[13px] text-ink focus:border-accent-blue outline-none"
            >
              <option>Asia/Kolkata (IST, UTC+5:30)</option>
              <option>UTC</option>
            </select>
          </label>

          <button
            type="button"
            onClick={handleLogout}
            className="mt-6 w-full flex items-center justify-center gap-2 rounded-[7px] border border-border text-accent-pink py-2.5 text-[13px] font-medium hover:bg-accent-pink/5 hover:border-accent-pink/20 transition-colors"
          >
            <LogOut size={14} />
            Log out
          </button>
        </section>

        {/* AI Agent settings */}
        <section className="lg:col-span-2 rounded-card border border-border bg-surface p-5 md:p-6">
          <div className="flex items-start justify-between gap-4 mb-5">
            <div className="flex items-start gap-3">
              <span className="w-9 h-9 rounded-[9px] bg-accent-purple/10 text-accent-purple flex items-center justify-center shrink-0">
                <Brain size={16} />
              </span>

              <div>
                <h3 className="font-display text-[15px] text-ink font-medium">
                  AI Agent behavior
                </h3>

                <p className="text-[12px] text-faint mt-0.5">
                  Decide how proactive your personal agent should be.
                </p>
              </div>
            </div>

            <span className="hidden sm:flex items-center gap-1.5 text-[10px] text-accent-green bg-accent-green/10 px-2.5 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-accent-green" />
              Active
            </span>
          </div>

          <div>
            <ToggleRow
              label="Proactive suggestions"
              description="Let the agent surface useful insights before you ask."
              checked={agentSettings.suggestions}
              onChange={() => flipAgent("suggestions")}
            />

            <ToggleRow
              label="Proactive monitoring"
              description="Monitor connected apps for important changes and events."
              checked={agentSettings.proactive}
              onChange={() => flipAgent("proactive")}
            />
          </div>

          <div className="mt-4 rounded-[9px] bg-accent-purple/5 border border-accent-purple/10 p-3.5">
            <div className="flex items-start gap-2.5">
              <Sparkles
                size={14}
                className="text-accent-purple mt-0.5 shrink-0"
              />

              <p className="text-[11.5px] text-muted leading-relaxed">
                Your agent will eventually use these preferences when
                deciding what to summarize, prioritize, and bring to your
                attention.
              </p>
            </div>
          </div>
        </section>

        {/* Notifications */}
        <section className="lg:col-span-3 rounded-card border border-border bg-surface p-5 md:p-6">
          <div className="flex items-start gap-3 mb-4">
            <span className="w-9 h-9 rounded-[9px] bg-accent-pink/10 text-accent-pink flex items-center justify-center shrink-0">
              <Bell size={16} />
            </span>

            <div>
              <h3 className="font-display text-[15px] text-ink font-medium">
                Notifications
              </h3>

              <p className="text-[12px] text-faint mt-0.5">
                Choose what Compass should interrupt you for.
              </p>
            </div>
          </div>

          <div>
            <ToggleRow
              label="Critical alerts"
              description="Deploy failures, missed deadlines, urgent blockers"
              checked={notifications.critical}
              onChange={() => flip("critical")}
            />

            <ToggleRow
              label="Daily digest"
              description="Morning summary of tasks, meetings, and unread mail"
              checked={notifications.digest}
              onChange={() => flip("digest")}
            />

            <ToggleRow
              label="Mentions and replies"
              description="When someone tags you or replies directly"
              checked={notifications.mentions}
              onChange={() => flip("mentions")}
            />

            <ToggleRow
              label="Weekly review"
              description="Focus-time summary sent every Sunday evening"
              checked={notifications.weekly}
              onChange={() => flip("weekly")}
            />
          </div>
        </section>

        {/* Briefing preferences */}
        <section className="lg:col-span-3 rounded-card border border-border bg-surface p-5 md:p-6">
          <div className="flex items-start gap-3 mb-5">
            <span className="w-9 h-9 rounded-[9px] bg-accent-amber/10 text-accent-amber flex items-center justify-center shrink-0">
              <Clock3 size={16} />
            </span>

            <div>
              <h3 className="font-display text-[15px] text-ink font-medium">
                Daily briefing
              </h3>

              <p className="text-[12px] text-faint mt-0.5">
                Customize when and how your daily intelligence is prepared.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="block">
              <span className="text-[12px] text-muted">
                Briefing delivered at
              </span>

              <input
                type="time"
                defaultValue="08:00"
                className="mt-1.5 w-full bg-surface2 border border-border rounded-[7px] px-3 py-2 text-[13px] text-ink focus:border-accent-blue outline-none font-mono"
              />
            </label>

            <label className="block">
              <span className="text-[12px] text-muted">
                Focus block length
              </span>

              <select
                defaultValue="25 minutes"
                className="mt-1.5 w-full bg-surface2 border border-border rounded-[7px] px-3 py-2 text-[13px] text-ink focus:border-accent-blue outline-none"
              >
                <option>25 minutes</option>
                <option>50 minutes</option>
                <option>90 minutes</option>
              </select>
            </label>

            <label className="block">
              <span className="text-[12px] text-muted">
                Week starts on
              </span>

              <select
                defaultValue="Monday"
                className="mt-1.5 w-full bg-surface2 border border-border rounded-[7px] px-3 py-2 text-[13px] text-ink focus:border-accent-blue outline-none"
              >
                <option>Monday</option>
                <option>Sunday</option>
              </select>
            </label>
          </div>
        </section>

        {/* Privacy */}
        <section className="lg:col-span-3 rounded-card border border-border bg-surface p-5">
          <div className="flex items-start gap-3">
            <span className="w-8 h-8 rounded-[8px] bg-accent-green/10 text-accent-green flex items-center justify-center shrink-0">
              <ShieldCheck size={15} />
            </span>

            <div>
              <p className="text-[13px] text-ink font-medium">
                Your control and privacy
              </p>

              <p className="text-[11.5px] text-faint mt-1 leading-relaxed max-w-[70ch]">
                Connected apps provide the information your agent needs.
                These preferences control how Compass uses that information
                to organize your experience.
              </p>
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}