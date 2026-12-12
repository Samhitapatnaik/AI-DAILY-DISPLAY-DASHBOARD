"use client";

import { useState } from "react";
import { useTodos } from "@/components/TodoContext";

export default function TodoList() {
  const { todos: tasks, addTodo, toggleTodo, deleteTodo } = useTodos();
  const [showInput, setShowInput] = useState(false);
  const [taskInput, setTaskInput] = useState("");
  const [priorityInput, setPriorityInput] = useState("medium");
  const [deadlineInput, setDeadlineInput] = useState("");

  // ADD TASK
  async function handleAddTask() {
    if (taskInput.trim() === "") {
      return;
    }

    const success = await addTodo(taskInput, priorityInput, deadlineInput);
    if (success) {
      setTaskInput("");
      setPriorityInput("medium");
      setDeadlineInput("");
      setShowInput(false);
    }
  }

  // TOGGLE TASK COMPLETED
  async function handleToggleTask(todoId, currentStatus) {
    await toggleTodo(todoId, currentStatus);
  }

  // DELETE TASK
  async function handleDeleteTask(todoId) {
    await deleteTodo(todoId);
  }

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
                  className="h-4 w-4 cursor-pointer shrink-0"
                />

                {/* Task details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span
                      className={
                        task.completed
                          ? "text-[12px] text-faint line-through truncate"
                          : "text-[12px] text-ink truncate"
                      }
                    >
                      {task.title}
                    </span>

                    {/* Priority badge */}
                    {task.priority && (
                      <span
                        className={`text-[9px] font-mono px-1.5 py-0.2 rounded border ${
                          task.priority === "high"
                            ? "border-accent-red/30 text-accent-red bg-accent-red/5"
                            : task.priority === "low"
                            ? "border-border text-faint"
                            : "border-accent-blue/30 text-accent-blue bg-accent-blue/5"
                        }`}
                      >
                        {task.priority}
                      </span>
                    )}

                    {/* Deadline badge */}
                    {task.deadline && (
                      <span className="text-[10px] font-mono text-faint">
                        ⏰ {task.deadline}
                      </span>
                    )}
                  </div>
                </div>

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
                    shrink-0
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                  {/* Priority selector */}
                  <div className="flex items-center gap-1.5 bg-background border border-border rounded-[8px] px-2.5 py-1.5">
                    <span className="text-[11px] text-faint shrink-0">Priority:</span>
                    <select
                      value={priorityInput}
                      onChange={(e) => setPriorityInput(e.target.value)}
                      className="bg-transparent text-[11px] text-ink outline-none flex-1 cursor-pointer"
                    >
                      <option value="high" className="bg-surface text-ink">High</option>
                      <option value="medium" className="bg-surface text-ink">Medium</option>
                      <option value="low" className="bg-surface text-ink">Low</option>
                    </select>
                  </div>

                  {/* Deadline input */}
                  <div className="flex items-center gap-1.5 bg-background border border-border rounded-[8px] px-2.5 py-1.5">
                    <span className="text-[11px] text-faint shrink-0">Due:</span>
                    <input
                      type="text"
                      value={deadlineInput}
                      onChange={(e) => setDeadlineInput(e.target.value)}
                      placeholder="e.g. 2:00 PM or EOD"
                      className="bg-transparent text-[11px] text-ink placeholder:text-faint outline-none w-full"
                    />
                  </div>
                </div>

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
                      setPriorityInput("medium");
                      setDeadlineInput("");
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
