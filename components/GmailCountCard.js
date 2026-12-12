"use client";

import { useEffect, useState } from "react";
import StatCard from "@/components/StatCard";
import { getClientCache, setClientCache } from "@/app/lib/clientCache";

const GMAIL_CACHE_KEY = "/api/google/gmail/stats";

export default function GmailStatsCard() {
  const cached = getClientCache(GMAIL_CACHE_KEY);
  const [count, setCount] = useState(cached !== null ? cached : null);

  useEffect(() => {
    async function fetchGmailStats() {
      try {
        const response = await fetch(GMAIL_CACHE_KEY, {
          cache: "no-store",
        });

        const data = await response.json();

        if (response.ok) {
          setCount(data.count);
          setClientCache(GMAIL_CACHE_KEY, data.count);
        }
      } catch (error) {
        console.error("Failed to fetch Gmail stats:", error);
      }
    }

    // Revalidate in background immediately
    fetchGmailStats();

    // Then check for new emails every 2 minutes
    const interval = setInterval(fetchGmailStats, 120000);

    return () => clearInterval(interval);
  }, []);

  return (
    <StatCard
      label="Emails received today"
      value={count === null ? "—" : count}
      trend="From connected Gmail"
      tone="blue"
    />
  );
}
