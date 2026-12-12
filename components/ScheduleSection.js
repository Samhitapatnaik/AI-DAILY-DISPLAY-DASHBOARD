"use client";

import { useEffect, useState } from "react";
import ScheduleList from "./ScheduleList";
import { useTodos } from "@/components/TodoContext";
import { getClientCache, setClientCache } from "@/app/lib/clientCache";

const SCHEDULE_CACHE_KEY = "/api/ai/schedule";

export default function ScheduleSection() {
  const cachedSchedule = getClientCache(SCHEDULE_CACHE_KEY);
  const hasCache = Array.isArray(cachedSchedule);

  const [aiSchedule, setAiSchedule] = useState(hasCache ? cachedSchedule : []);
  const { todos } = useTodos();
  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(!hasCache);
  const [generating, setGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // REGENERATE / GENERATE AI SCHEDULE (Explicit user click only!)
  async function handleRegenerateSchedule() {
    if (generating) return; // Prevent duplicate concurrent requests

    try {
      setGenerating(true);
      setErrorMessage("");

      const response = await fetch("/api/ai/schedule", {
        method: "POST",
      });

      const data = await response.json();

      if (!response.ok) {
        const errorText =
          data.message || "Failed to generate schedule. Please try again.";
        console.error("Schedule generation error:", errorText);
        setErrorMessage(errorText);
        return;
      }

      const freshAiSchedule = data.schedule || [];
      setAiSchedule(freshAiSchedule);
      setClientCache(SCHEDULE_CACHE_KEY, freshAiSchedule);
    } catch (error) {
      console.error("Failed to generate schedule:", error);
      setErrorMessage(
        "Network error. Could not connect to the schedule generation service."
      );
    } finally {
      setGenerating(false);
    }
  }

  // FETCH SAVED AI SCHEDULE ON LOAD (Reads from DB in background, never calls Gemini)
  useEffect(() => {
    async function fetchSchedule() {
      try {
        if (!hasCache) {
          setLoading(true);
        }
        const response = await fetch("/api/ai/schedule", {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          console.error(data.message || "Failed to fetch saved schedule");
          return;
        }

        const freshAiSchedule = data.schedule || [];
        setAiSchedule(freshAiSchedule);
        setClientCache(SCHEDULE_CACHE_KEY, freshAiSchedule);
      } catch (error) {
        console.error("Failed to fetch AI schedule:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchSchedule();
  }, [hasCache]);

  // COMBINE AI SCHEDULE WITH TODO STATUS
  useEffect(() => {
    const formattedSchedule = aiSchedule.map((item, index) => {
      const matchingTodo = todos.find(
        (todo) => String(todo._id) === String(item.todoId)
      );

      let status = "upcoming";

      // If the matching Todo is completed, mark it as done
      if (matchingTodo?.completed) {
        status = "done";
      } else if (item.priority?.toLowerCase() === "high") {
        status = "due";
      }

      // Display label: priority order badge (e.g. #1, #2) or stored time/badge
      const displayBadge = item.order
        ? `#${item.order}`
        : item.time && item.time.startsWith("#")
        ? item.time
        : `#${index + 1}`;

      return {
        todoId: item.todoId,
        time: displayBadge,
        order: item.order || index + 1,
        title: item.task,
        kind: item.priority || "medium",
        reason: item.reason,
        status,
      };
    });

    setSchedule(formattedSchedule);
  }, [aiSchedule, todos]);

  const hasSchedule = schedule.length > 0;
  const buttonLabel = generating
    ? "Generating..."
    : hasSchedule
    ? "Regenerate"
    : "Generate Schedule";

  return (
    <div
      className="
        lg:col-span-3
        rounded-card
        border border-border
        bg-surface
        p-5 md:p-6
        flex flex-col
      "
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="font-display text-[15px] font-medium text-ink">
            Today's schedule
          </h3>

          <p className="text-[11px] text-faint mt-1">
            What your day looks like
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="font-mono text-[11px] text-faint">
            {schedule.length} items
          </span>

          <button
            type="button"
            onClick={handleRegenerateSchedule}
            disabled={generating}
            className="
              text-[12px]
              rounded-[8px]
              border border-border
              bg-surface2
              hover:bg-surface
              hover:border-border-strong
              text-ink
              px-3 py-1.5
              font-medium
              disabled:opacity-50
              disabled:cursor-not-allowed
              transition-all
            "
          >
            {buttonLabel}
          </button>
        </div>
      </div>

      {/* Error Banner */}
      {errorMessage && (
        <div className="mb-4 px-3.5 py-2.5 rounded-[8px] border border-accent-red/20 bg-accent-red/5 flex items-start justify-between gap-2">
          <p className="text-[12px] text-accent-red leading-relaxed">
            {errorMessage}
          </p>
          <button
            type="button"
            onClick={() => setErrorMessage("")}
            className="text-[11px] text-accent-red hover:underline font-mono shrink-0 mt-0.5"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Schedule Body */}
      {loading ? (
        <div className="min-h-[180px] flex items-center justify-center text-center">
          <p className="text-[12px] text-muted font-mono animate-pulse">
            Loading schedule...
          </p>
        </div>
      ) : hasSchedule ? (
        <ScheduleList items={schedule} />
      ) : (
        <div
          className="
            min-h-[180px]
            flex flex-col
            items-center
            justify-center
            text-center
            border border-dashed border-border
            rounded-[10px]
            px-5 py-8
            my-auto
          "
        >
          <p className="text-[13px] text-muted">
            No schedule generated yet
          </p>
          <p className="text-[11px] text-faint mt-1 max-w-[42ch]">
            Add tasks in your to-do list and click &ldquo;Generate Schedule&rdquo; to have AI create an optimized plan for your day.
          </p>
          <button
            type="button"
            onClick={handleRegenerateSchedule}
            disabled={generating}
            className="
              mt-4
              px-3.5 py-2
              rounded-[8px]
              bg-accent-purple
              text-white
              text-[12px]
              font-medium
              hover:opacity-90
              disabled:opacity-50
              transition-opacity
            "
          >
            {generating ? "Generating..." : "Generate Schedule"}
          </button>
        </div>
      )}
    </div>
  );
}
