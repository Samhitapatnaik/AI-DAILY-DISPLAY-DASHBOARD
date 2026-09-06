"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import AppShell from "@/components/AppShell";
import ToggleRow from "@/components/ToggleRow";

export default function SettingsPage() {
  const router = useRouter();
  const [notifications, setNotifications] = useState({
    critical: true,
    digest: true,
    mentions: false,
    weekly: true,
  });

  function flip(key) {
    setNotifications((prev) => ({ ...prev, [key]: !prev[key] }));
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
    <AppShell title="Settings" subtitle="Profile, notifications, and briefing preferences">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-1 rounded-card border border-border bg-surface p-6 h-fit">
          <h3 className="font-display text-[15px] text-ink mb-5">Profile</h3>
          <div className="flex items-center gap-3 mb-5">
            <div className="w-12 h-12 rounded-full bg-surface2 border border-border flex items-center justify-center font-mono text-[14px] text-ink">
              SP
            </div>
            <div>
              <p className="text-[14px] text-ink">Samhita Patnaik</p>
              <p className="text-[12px] text-faint">samhita.dev</p>
            </div>
          </div>
          <label className="block mb-4">
            <span className="text-[12px] text-muted">Display name</span>
            <input
              defaultValue="Samhita"
              className="mt-1.5 w-full bg-surface2 border border-border rounded-[7px] px-3 py-2 text-[14px] text-ink focus:border-accent-blue outline-none"
            />
          </label>
          <label className="block">
            <span className="text-[12px] text-muted">Time zone</span>
            <select className="mt-1.5 w-full bg-surface2 border border-border rounded-[7px] px-3 py-2 text-[14px] text-ink focus:border-accent-blue outline-none">
              <option>Asia/Kolkata (IST, UTC+5:30)</option>
              <option>UTC</option>
            </select>
          </label>

          <button
            type="button"
            onClick={handleLogout}
            className="mt-6 w-full flex items-center justify-center gap-2 rounded-[7px] border border-border text-accent-pink py-2.5 text-[13.5px] font-medium hover:bg-surface2 transition-colors"
          >
            <LogOut size={15} />
            Log out
          </button>
        </section>

        <section className="lg:col-span-2 rounded-card border border-border bg-surface p-6">
          <h3 className="font-display text-[15px] text-ink mb-1">Notifications</h3>
          <p className="text-[12px] text-faint mb-2">Choose what Compass should interrupt you for.</p>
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

        <section className="lg:col-span-3 rounded-card border border-border bg-surface p-6">
          <h3 className="font-display text-[15px] text-ink mb-5">Briefing preferences</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="block">
              <span className="text-[12px] text-muted">Briefing delivered at</span>
              <input
                type="time"
                defaultValue="08:00"
                className="mt-1.5 w-full bg-surface2 border border-border rounded-[7px] px-3 py-2 text-[14px] text-ink focus:border-accent-blue outline-none font-mono"
              />
            </label>
            <label className="block">
              <span className="text-[12px] text-muted">Focus block length</span>
              <select className="mt-1.5 w-full bg-surface2 border border-border rounded-[7px] px-3 py-2 text-[14px] text-ink focus:border-accent-blue outline-none">
                <option>25 minutes</option>
                <option>50 minutes</option>
                <option>90 minutes</option>
              </select>
            </label>
            <label className="block">
              <span className="text-[12px] text-muted">Week starts on</span>
              <select className="mt-1.5 w-full bg-surface2 border border-border rounded-[7px] px-3 py-2 text-[14px] text-ink focus:border-accent-blue outline-none">
                <option>Monday</option>
                <option>Sunday</option>
              </select>
            </label>
          </div>
        </section>
      </div>
    </AppShell>
  );
}