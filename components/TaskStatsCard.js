"use client";

import StatCard from "@/components/StatCard";
import { useTodos } from "@/components/TodoContext";

export default function TaskStatsCard() {
  const { todos, loading, error } = useTodos();

  const total = todos.length;
  const completed = todos.filter((t) => t.completed).length;
  const pending = total - completed;

  let trendText = "Loading tasks...";
  let displayValue = "—";

  if (error) {
    trendText = "Failed to load tasks";
  } else if (!loading) {
    displayValue = total.toString();

    if (total === 0) {
      trendText = "No tasks for today";
    } else if (pending === 0) {
      trendText = "All tasks completed!";
    } else {
      trendText = `${completed} of ${total} completed · ${pending} pending`;
    }
  }

  return (
    <StatCard
      label="Tasks"
      value={displayValue}
      trend={trendText}
      tone="green"
    />
  );
}
