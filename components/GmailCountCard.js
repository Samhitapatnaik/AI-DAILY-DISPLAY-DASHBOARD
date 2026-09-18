
"use client";

import { useEffect, useState } from "react";
import StatCard from "@/components/StatCard";

export default function GmailStatsCard() {
  const [count, setCount] = useState(null);

  useEffect(() => {
    async function fetchGmailStats() {
      try {
        const response = await fetch("/api/google/gmail/stats", {
          cache: "no-store",
        });

        const data = await response.json();

        if (response.ok) {
          setCount(data.count);
        }
      } catch (error) {
        console.error("Failed to fetch Gmail stats:", error);
      }
    }

    // Fetch immediately when the component loads.
    fetchGmailStats();

    // Then check for new emails every 2 minutes.
    const interval = setInterval(fetchGmailStats, 120000);

    // Clear interval when component unmounts.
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