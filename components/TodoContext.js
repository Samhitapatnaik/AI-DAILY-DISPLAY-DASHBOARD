"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { getClientCache, setClientCache } from "@/app/lib/clientCache";

const CACHE_KEY = "/api/todos";

const TodoContext = createContext({
  todos: [],
  loading: true,
  error: false,
  fetchTodos: async () => {},
  addTodo: async () => false,
  toggleTodo: async () => false,
  deleteTodo: async () => false,
});

export function TodoProvider({ children }) {
  const cached = getClientCache(CACHE_KEY);
  const hasCache = Array.isArray(cached);

  const [todos, setTodos] = useState(hasCache ? cached : []);
  const [loading, setLoading] = useState(!hasCache);
  const [error, setError] = useState(false);

  const fetchTodos = useCallback(async () => {
    try {
      const response = await fetch(CACHE_KEY, {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        console.error(data.message || "Failed to fetch todos");
        setError(true);
        return;
      }

      const freshTodos = data.todos || [];
      setTodos(freshTodos);
      setClientCache(CACHE_KEY, freshTodos);
      setError(false);
    } catch (err) {
      console.error("Failed to fetch todos:", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTodos();

    function handleTodosUpdated() {
      fetchTodos();
    }

    window.addEventListener("todosUpdated", handleTodosUpdated);
    return () => window.removeEventListener("todosUpdated", handleTodosUpdated);
  }, [fetchTodos]);

  const addTodo = useCallback(async (title, priority = "medium", deadline = "") => {
    try {
      const response = await fetch("/api/todos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, priority, deadline }),
      });

      const data = await response.json();

      if (!response.ok) {
        console.error(data.message);
        return false;
      }

      setTodos((prev) => {
        const next = [...prev, data.todo];
        setClientCache(CACHE_KEY, next);
        return next;
      });
      return true;
    } catch (err) {
      console.error("Add todo error:", err);
      return false;
    }
  }, []);

  const toggleTodo = useCallback(async (todoId, currentStatus) => {
    try {
      const response = await fetch(`/api/todos/${todoId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: !currentStatus }),
      });

      const data = await response.json();

      if (!response.ok) {
        console.error(data.message);
        return false;
      }

      setTodos((prev) => {
        const next = prev.map((t) => (t._id === todoId ? data.todo : t));
        setClientCache(CACHE_KEY, next);
        return next;
      });
      return true;
    } catch (err) {
      console.error("Toggle todo error:", err);
      return false;
    }
  }, []);

  const deleteTodo = useCallback(async (todoId) => {
    try {
      const response = await fetch(`/api/todos/${todoId}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        console.error(data.message);
        return false;
      }

      setTodos((prev) => {
        const next = prev.filter((t) => t._id !== todoId);
        setClientCache(CACHE_KEY, next);
        return next;
      });
      return true;
    } catch (err) {
      console.error("Delete todo error:", err);
      return false;
    }
  }, []);

  return (
    <TodoContext.Provider
      value={{
        todos,
        loading,
        error,
        fetchTodos,
        addTodo,
        toggleTodo,
        deleteTodo,
      }}
    >
      {children}
    </TodoContext.Provider>
  );
}

export function useTodos() {
  return useContext(TodoContext);
}
