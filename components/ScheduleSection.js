
"use client";

import { useEffect, useState } from "react";
import ScheduleList from "./ScheduleList";

export default function ScheduleSection() {
  const [aiSchedule, setAiSchedule] = useState([]);
  const [todos, setTodos] = useState([]);
  const [schedule, setSchedule] = useState([]);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [generating, setGenerating] = useState(false);

  // REGENERATE AI SCHEDULE
  async function handleRegenerateSchedule() {
    try {
      setGenerating(true);

      const response = await fetch("/api/ai/schedule", {
        method: "POST",
      });

      const data = await response.json();

      if (!response.ok) {
        console.error(data.message || "Failed to regenerate schedule");
        return;
      }

      setAiSchedule(data.schedule || []);
    } catch (error) {
      console.error("Failed to regenerate schedule:", error);
    } finally {
      setGenerating(false);
    }
  }

  // FETCH SAVED AI SCHEDULE
  useEffect(() => {
    async function fetchSchedule() {
      try {
        const response = await fetch("/api/ai/schedule", {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          console.error(data.message);
          return;
        }

        setAiSchedule(data.schedule || []);
      } catch (error) {
        console.error("Failed to fetch AI schedule:", error);
      }
    }

    fetchSchedule();
  }, []);

  // FETCH TODO COMPLETION STATUS
  useEffect(() => {
    async function fetchTodos() {
      try {
        const response = await fetch("/api/todos", {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          console.error(data.message);
          return;
        }

        setTodos(data.todos || []);
      } catch (error) {
        console.error("Failed to fetch todos:", error);
      }
    }

    fetchTodos();

    window.addEventListener("todosUpdated", fetchTodos);

    return () => {
      window.removeEventListener("todosUpdated", fetchTodos);
    };
  }, []);

  // KEEP CURRENT TIME UPDATED
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // COMBINE AI SCHEDULE WITH TODO STATUS
  useEffect(() => {
    const formattedSchedule = aiSchedule.map((item) => {
      const matchingTodo = todos.find(
        (todo) =>
             String(todo._id)===String(item.todoId)
      );

      let status = "upcoming";

      // If the matching Todo is completed, mark it as done
      if (matchingTodo?.completed) {
        status = "done";
      } else {
        // Convert AI time like "09:00 AM" into a JavaScript Date
        const [time, period] = (item.time || "").split(" ");
        const [hours, minutes] = (time || "").split(":").map(Number);

        let hour = hours;

        if (period === "PM" && hour !== 12) {
          hour += 12;
        }

        if (period === "AM" && hour === 12) {
          hour = 0;
        }

        const scheduledTime = new Date();

        scheduledTime.setHours(hour, minutes, 0, 0);

        // Time has arrived → Due
        if (currentTime >= scheduledTime) {
          status = "due";
        }
      }

      return {
        todoId : item.todoId,
        time: item.time,
        title: item.task,
        kind: item.priority,
        status,
      };
    });

    setSchedule(formattedSchedule);
  }, [aiSchedule, todos, currentTime]);

  return (
    <div
      className="
        lg:col-span-3
        rounded-card
        border border-border
        bg-surface
        p-5 md:p-6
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
            onClick={handleRegenerateSchedule}
            disabled={generating}
            className="text-xs rounded-md border border-border px-3 py-2 disabled:opacity-50"
          >
            {generating ? "Generating..." : "Regenerate"}
          </button>
        </div>
      </div>

      {/* Schedule */}
      <ScheduleList items={schedule} />
    </div>
  );
}