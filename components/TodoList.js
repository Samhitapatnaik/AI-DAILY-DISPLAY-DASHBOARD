"use client";

import { useEffect, useState } from "react";

export default function TodoList() {
  const [showInput, setShowInput] = useState(false);
  const [taskInput, setTaskInput] = useState("");
  const [tasks, setTasks] = useState([]);

  // ADD TASK
  async function handleAddTask() {
    if (taskInput.trim() === "") {
      return;
    }

    const response = await fetch("/api/todos", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title: taskInput,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error(data.message);
      return;
    }

    setTasks((prevTasks) => [...prevTasks, data.todo]);

    setTaskInput("");
    setShowInput(false);

    // Tell ScheduleSection that todos changed
    window.dispatchEvent(new Event("todosUpdated"));
  }

  // TOGGLE TASK COMPLETED
  async function handleToggleTask(todoId, currentStatus) {
    const response = await fetch(`/api/todos/${todoId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        completed: !currentStatus,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error(data.message);
      return;
    }

    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task._id === todoId ? data.todo : task
      )
    );

    // Tell ScheduleSection that todo completion changed
    window.dispatchEvent(new Event("todosUpdated"));
  }

  // DELETE TASK
  async function handleDeleteTask(todoId) {
    const response = await fetch(`/api/todos/${todoId}`, {
      method: "DELETE",
    });

    const data = await response.json();

    if (!response.ok) {
      console.error(data.message);
      return;
    }

    setTasks((prevTasks) =>
      prevTasks.filter((task) => task._id !== todoId)
    );

    // Tell ScheduleSection that todos changed
    window.dispatchEvent(new Event("todosUpdated"));
  }

  // FETCH TASKS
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

        setTasks(data.todos);
      } catch (error) {
        console.error("Failed to fetch todos:", error);
      }
    }

    fetchTodos();
  }, []);

  return (
    <div
      className="
        lg:col-span-2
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
            Today's To-Do List
          </h3>

          <p className="text-[11px] text-faint mt-1">
            Things you want to accomplish today
          </p>
        </div>

        <span className="font-mono text-[11px] text-faint">
          {tasks.length} tasks
        </span>
      </div>

      {/* Card content */}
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
        "
      >
        {tasks.length === 0 && !showInput ? (
          <>
            <p className="text-[13px] text-muted">
              No tasks added yet
            </p>

            <p className="text-[11px] text-faint mt-1">
              Add the things you want to accomplish today.
            </p>

            <button
              type="button"
              onClick={() => setShowInput(true)}
              className="
                mt-4
                px-3.5 py-2
                rounded-[8px]
                bg-accent-purple
                text-white
                text-[12px]
                font-medium
                hover:opacity-90
                transition-opacity
              "
            >
              + Add a task
            </button>
          </>
        ) : (
          <>
            {/* Tasks */}
            {tasks.map((task) => (
              <div
                key={task._id}
                className="
                  w-full
                  flex
                  items-center
                  gap-2
                  text-left
                  mb-3
                "
              >
                {/* Checkbox */}
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() =>
                    handleToggleTask(
                      task._id,
                      task.completed
                    )
                  }
                  className="h-4 w-4 cursor-pointer"
                />

                {/* Task title */}
                <span
                  className={
                    task.completed
                      ? "text-[12px] text-faint line-through flex-1"
                      : "text-[12px] text-ink flex-1"
                  }
                >
                  {task.title}
                </span>

                {/* Delete button */}
                <button
                  type="button"
                  onClick={() =>
                    handleDeleteTask(task._id)
                  }
                  className="
                    text-[11px]
                    text-red-500
                    hover:opacity-70
                    transition-opacity
                  "
                >
                  Delete
                </button>
              </div>
            ))}

            {/* Input */}
            {showInput && (
              <div className="w-full mt-2">
                <input
                  type="text"
                  value={taskInput}
                  onChange={(e) =>
                    setTaskInput(e.target.value)
                  }
                  placeholder="What do you want to accomplish today?"
                  className="
                    w-full
                    px-3 py-2
                    rounded-[8px]
                    border border-border
                    bg-background
                    text-[12px]
                    text-ink
                    outline-none
                    focus:border-accent-purple
                  "
                />

                <div className="flex gap-2 mt-3">
                  <button
                    type="button"
                    onClick={handleAddTask}
                    className="
                      px-3.5 py-2
                      rounded-[8px]
                      bg-accent-purple
                      text-white
                      text-[12px]
                      font-medium
                    "
                  >
                    Add Task
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowInput(false);
                      setTaskInput("");
                    }}
                    className="
                      px-3.5 py-2
                      rounded-[8px]
                      border border-border
                      text-muted
                      text-[12px]
                      font-medium
                    "
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Add another task */}
            {!showInput && (
              <button
                type="button"
                onClick={() => setShowInput(true)}
                className="
                  mt-3
                  px-3.5 py-2
                  rounded-[8px]
                  bg-accent-purple
                  text-white
                  text-[12px]
                  font-medium
                "
              >
                + Add a task
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}