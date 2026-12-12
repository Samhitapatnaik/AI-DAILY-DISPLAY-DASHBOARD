"use client";

import { useEffect, useState } from "react";
import {
  Plug,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";

import AppShell from "@/components/AppShell";
import IntegrationCard from "@/components/IntegrationCard";
import { integrationsList } from "@/data/mock";

export default function IntegrationsPage() {
  const [integrations, setIntegrations] = useState(integrationsList);

  // Check real Gmail, Calendar, GitHub & Notion connections from backend
  useEffect(() => {
    async function checkIntegrations() {
      try {
        const res = await fetch("/api/integrations/status", {
          cache: "no-store",
        });
        const data = res.ok ? await res.json() : {};

        const gmailData = data.gmail || { connected: false };
        const calData = data.calendar || { connected: false };
        const githubData = data.github || { connected: false };
        const notionData = data.notion || { connected: false };

        setIntegrations((prev) =>
          prev.map((item) => {
            if (item.name === "Gmail") {
              return {
                ...item,
                status: gmailData.connected ? "connected" : "disconnected",
                lastSync: gmailData.connected
                  ? gmailData.email || "Connected"
                  : "Never connected",
              };
            }
            if (item.name === "Google Calendar") {
              return {
                ...item,
                status: calData.connected ? "connected" : "disconnected",
                lastSync: calData.connected
                  ? calData.email || "Connected"
                  : "Never connected",
              };
            }
            if (item.name === "GitHub") {
              return {
                ...item,
                status: githubData.connected ? "connected" : "disconnected",
                lastSync: githubData.connected
                  ? `@${githubData.username}`
                  : "Never connected",
              };
            }
            if (item.name === "Notion") {
              return {
                ...item,
                status: notionData.connected ? "connected" : "disconnected",
                lastSync: notionData.connected
                  ? `${notionData.workspaceName}`
                  : "Never connected",
              };
            }
            return item;
          })
        );
      } catch (error) {
        console.error("Failed to check integrations status:", error);
      }
    }

    checkIntegrations();
  }, []);

  const connectedCount = integrations.filter(
    (i) => i.status === "connected"
  ).length;

  function handleConnect(name) {
    if (name === "Gmail" || name === "Google Calendar") {
      window.location.href = "/api/google/auth";
      return;
    }

    if (name === "GitHub") {
      window.location.href = "/api/github/auth";
      return;
    }

    if (name === "Notion") {
      window.location.href = "/api/notion/auth";
      return;
    }

    // Other integrations remain mocked
    setIntegrations((prev) =>
      prev.map((item) =>
        item.name === name
          ? {
              ...item,
              status: "connected",
              lastSync: "Just now",
            }
          : item
      )
    );
  }

  function handleDisconnect(name) {
    setIntegrations((prev) =>
      prev.map((item) =>
        item.name === name
          ? {
              ...item,
              status: "disconnected",
              lastSync: "Never connected",
            }
          : item
      )
    );
  }

  return (
    <AppShell
      title="Integrations"
      subtitle={`${connectedCount} of ${integrations.length} connected`}
    >
      {/* Hero */}
      <section className="mb-8">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-7 h-7 rounded-[8px] bg-accent-blue/10 text-accent-blue flex items-center justify-center">
                <Plug size={14} />
              </span>

              <span className="text-[11px] uppercase tracking-[0.12em] text-faint font-medium">
                Your data sources
              </span>
            </div>

            <h2 className="font-display text-[24px] md:text-[28px] text-ink leading-tight">
              Connect your everyday tools.
            </h2>

            <p className="text-[13.5px] text-muted mt-1.5 max-w-[60ch]">
              Compass uses your connected apps to understand your work,
              build your daily briefing, and answer questions through your
              AI agent.
            </p>
          </div>

          {/* Connection status */}
          <div className="flex items-center gap-2 self-start lg:self-auto">
            <span className="w-2 h-2 rounded-full bg-accent-green animate-pulse" />

            <span className="text-[12px] text-muted">
              {connectedCount > 0
                ? `${connectedCount} connection${
                    connectedCount > 1 ? "s" : ""
                  } active`
                : "No connections yet"}
            </span>
          </div>
        </div>
      </section>

      {/* Connection overview */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-7">
        <div className="rounded-card border border-border bg-surface p-4">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-[9px] bg-accent-green/10 text-accent-green flex items-center justify-center">
              <CheckCircle2 size={16} />
            </span>

            <div>
              <p className="text-[18px] font-display text-ink">
                {connectedCount}
              </p>
              <p className="text-[11px] text-faint">
                Connected apps
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-card border border-border bg-surface p-4">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-[9px] bg-accent-purple/10 text-accent-purple flex items-center justify-center">
              <Sparkles size={16} />
            </span>

            <div>
              <p className="text-[18px] font-display text-ink">
                AI
              </p>
              <p className="text-[11px] text-faint">
                Intelligence enabled
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-card border border-border bg-surface p-4">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-[9px] bg-accent-blue/10 text-accent-blue flex items-center justify-center">
              <ShieldCheck size={16} />
            </span>

            <div>
              <p className="text-[18px] font-display text-ink">
                Read only
              </p>
              <p className="text-[11px] text-faint">
                Your data stays protected
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Integrations */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-display text-[15px] text-ink font-medium">
              Available integrations
            </h3>

            <p className="text-[12px] text-faint mt-1">
              Connect the tools you want Compass to understand.
            </p>
          </div>

          <span className="hidden sm:block text-[10px] font-mono text-faint">
            {integrations.length} SERVICES
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {integrations.map((item) => (
            <div
              key={item.name}
              className="group transition-transform duration-200 hover:-translate-y-0.5"
            >
              <IntegrationCard
                {...item}
                onConnect={handleConnect}
                onDisconnect={handleDisconnect}
              />
            </div>
          ))}
        </div>
      </section>

      {/* Security note */}
      <section className="mt-7 rounded-card border border-border bg-surface p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="w-8 h-8 rounded-[8px] bg-accent-green/10 text-accent-green flex items-center justify-center shrink-0">
              <ShieldCheck size={15} />
            </span>

            <div>
              <p className="text-[13px] text-ink font-medium">
                You stay in control
              </p>

              <p className="text-[11.5px] text-faint mt-1 max-w-[60ch] leading-relaxed">
                Connected services provide the information your AI agent
                needs. Compass will not send or modify anything without
                your approval.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 text-[11px] text-muted shrink-0">
            Manage permissions
            <ArrowRight size={13} />
          </div>
        </div>
      </section>
    </AppShell>
  );
}