"use client";

import { useState } from "react";

const PRIORITY_TONE = {
  high: "bg-accent-red",
  medium: "bg-accent-amber",
  low: "bg-faint",
};

export default function TaskList({ items }) {
  const [tasks, setTasks] = useState(items);

  function toggle(title) {
    setTasks((prev) =>
      prev.map((t) => (t.title === title ? { ...t, done: !t.done } : t))
    );
  }

  return (
    <ul className="flex flex-col divide-y divide-border">
      {tasks.map((task) => (
        <li key={task.title} className="flex items-center gap-3 py-3">
          <button
            onClick={() => toggle(task.title)}
            aria-pressed={task.done}
            aria-label={task.done ? `Mark ${task.title} as not done` : `Mark ${task.title} as done`}
            className={`shrink-0 w-[18px] h-[18px] rounded-[5px] border flex items-center justify-center transition-colors
            ${task.done ? "bg-accent-green/20 border-accent-green" : "border-faint hover:border-muted"}`}
          >
            {task.done && <span className="w-2 h-2 rounded-[2px] bg-accent-green" />}
          </button>

          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${PRIORITY_TONE[task.priority]}`} />

          <div className="min-w-0 flex-1">
            <p className={`text-[14px] truncate ${task.done ? "text-faint line-through" : "text-ink"}`}>
              {task.title}
            </p>
          </div>

          <span className="font-mono text-[11px] text-faint shrink-0">{task.project}</span>
        </li>
      ))}
    </ul>
  );
}
