"use client";

import { useEffect, useState } from "react";
import StatCard from "@/components/StatCard";
import { getClientCache, setClientCache } from "@/app/lib/clientCache";

const CALENDAR_CACHE_KEY = "/api/google/calendar/events";

export default function CalendarStatsCard() {
  const cached = getClientCache(CALENDAR_CACHE_KEY);
  const hasCache = cached !== null;

  const [data, setData] = useState(
    hasCache
      ? cached
      : {
          count: null,
          trend: "Connect Calendar",
          connected: false,
          loaded: false,
        }
  );

  useEffect(() => {
    let isMounted = true;

    async function fetchCalendarStats() {
      try {
        const response = await fetch(CALENDAR_CACHE_KEY, {
          cache: "no-store",
        });

        if (!response.ok) {
          if (isMounted) {
            const fallback = {
              count: "—",
              trend: "Connect Calendar",
              connected: false,
              loaded: true,
            };
            setData(fallback);
            setClientCache(CALENDAR_CACHE_KEY, fallback);
          }
          return;
        }

        const result = await response.json();
        const events = result.events || [];

        // Count today's events specifically
        const todayStr = new Date().toISOString().split("T")[0];
        const todayEvents = events.filter((evt) => {
          const start = evt.start || "";
          return start.startsWith(todayStr);
        });

        const count = todayEvents.length;
        const trend =
          count === 0
            ? "No events today"
            : `${count} event${count > 1 ? "s" : ""} scheduled`;

        if (isMounted) {
          const freshData = {
            count: count.toString(),
            trend,
            connected: true,
            loaded: true,
          };
          setData(freshData);
          setClientCache(CALENDAR_CACHE_KEY, freshData);
        }
      } catch (error) {
        console.error("Failed to fetch calendar stats:", error);
        if (isMounted && !hasCache) {
          setData({
            count: "—",
            trend: "Failed to load events",
            connected: false,
            loaded: true,
          });
        }
      }
    }

    fetchCalendarStats();

    return () => {
      isMounted = false;
    };
  }, [hasCache]);

  return (
    <StatCard
      label="Calendar events today"
      value={data.count === null ? "—" : data.count}
      trend={data.trend}
      tone="purple"
    />
  );
}
