"use client";

import { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import IntegrationCard from "@/components/IntegrationCard";
import { integrationsList } from "@/data/mock";

export default function IntegrationsPage() {
  const [integrations, setIntegrations] = useState(integrationsList);

  // Check real Gmail connection from backend
  useEffect(() => {
    async function checkGmailStatus() {
      try {
        const response = await fetch("/api/google/status");

        if (!response.ok) {
          return;
        }

        const data = await response.json();

        setIntegrations((prev) =>
          prev.map((item) =>
            item.name === "Gmail"
              ? {
                  ...item,
                  status: data.connected
                    ? "connected"
                    : "disconnected",
                 lastSync: data.connected
  ? data.email
  : "Never connected",
                }
              : item
          )
        );
      } catch (error) {
        console.error("Failed to check Gmail status:", error);
      }
    }

    checkGmailStatus();
  }, []);

  const connectedCount = integrations.filter(
    (i) => i.status === "connected"
  ).length;

  function handleConnect(name) {
    if (name === "Gmail") {
      window.location.href = "/api/google/auth";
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
      <section className="mb-6">
        <p className="text-[14px] text-muted max-w-[60ch]">
          Compass reads from these services to build your daily briefing.
          Nothing is written back without your review.
        </p>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {integrations.map((item) => (
          <IntegrationCard
            key={item.name}
            {...item}
            onConnect={handleConnect}
            onDisconnect={handleDisconnect}
          />
        ))}
      </section>
    </AppShell>
  );
}