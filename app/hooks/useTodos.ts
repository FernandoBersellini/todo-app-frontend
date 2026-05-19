"use client";

import { useCallback, useEffect, useState } from "react";
import type { Todo } from "@/app/types";
import { todoApi } from "@/app/lib/api";
import { useAuth } from "@/app/hooks/useAuth";

export type UseTodosState = {
  todos: Todo[];
  loading: boolean;
  error: Error | null;
};

/**
 * Hook for managing todo list with backend synchronization
 * Best practice: Separate data fetching/state from presentation
 *
 * Features:
 * - Loads todos from backend when the user is authenticated
 * - Optimistic updates (UI updates immediately, reverted on error)
 * - Error handling with user feedback
 * - Loading states for UI feedback
 */
export function useTodos() {
  const { isAuthenticated } = useAuth();
  const [state, setState] = useState<UseTodosState>({
    todos: [],
    loading: true,
    error: null,
  });

  // Fetch todos for the authenticated user. AuthGate guarantees the
  // unauthenticated branch never mounts this hook, so we only need to handle
  // the authenticated fetch here.
  useEffect(() => {
    if (!isAuthenticated) return;
    let mounted = true;

    (async () => {
      try {
        const todos = await todoApi.getAll();
        if (mounted) {
          setState({
            todos,
            loading: false,
            error: null,
          });
        }
      } catch (err) {
        const error = err instanceof Error ? err : new Error(String(err));
        if (mounted) {
          setState((prev) => ({
            ...prev,
            loading: false,
            error,
          }));
        }
      }
    })();

    return () => {
      mounted = false;
    };
  }, [isAuthenticated]);

  /**
   * Optimistic update pattern:
   * 1. Update UI immediately (optimistic)
   * 2. Call API in background
   * 3. If API fails, revert UI state and show error
   */
  const addTodo = useCallback(
    async (title: string, description?: string) => {
      const newTodo: Todo = {
        id: crypto.randomUUID(),
        title: title.trim(),
        description: description?.trim() || undefined,
        completed: false,
        createdAt: new Date().toISOString(),
      };

      // Optimistic update
      setState((prev) => ({
        ...prev,
        todos: [newTodo, ...prev.todos],
      }));

      try {
        const created = await todoApi.create({ title, description });
        // Update with server response (might have different ID, timestamps, etc.)
        setState((prev) => ({
          ...prev,
          todos: prev.todos.map((t) => (t.id === newTodo.id ? created : t)),
        }));
      } catch (err) {
        const error = err instanceof Error ? err : new Error(String(err));
        // Revert optimistic update
        setState((prev) => ({
          ...prev,
          todos: prev.todos.filter((t) => t.id !== newTodo.id),
          error,
        }));
      }
    },
    [],
  );

  const toggleTodo = useCallback(async (id: string) => {
    const todo = state.todos.find((t) => t.id === id);
    if (!todo) return;

    const newCompletedState = !todo.completed;

    // Optimistic update
    setState((prev) => ({
      ...prev,
      todos: prev.todos.map((t) =>
        t.id === id ? { ...t, completed: newCompletedState } : t,
      ),
    }));

    try {
      await todoApi.toggleCompleted(id, newCompletedState);
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      // Revert optimistic update
      setState((prev) => ({
        ...prev,
        todos: prev.todos.map((t) =>
          t.id === id ? { ...t, completed: !newCompletedState } : t,
        ),
        error,
      }));
    }
  }, [state.todos]);

  const updateTodo = useCallback(
    async (id: string, patch: { title: string; description?: string }) => {
      const todo = state.todos.find((t) => t.id === id);
      if (!todo) return;

      const oldTodo = { ...todo };

      // Optimistic update
      setState((prev) => ({
        ...prev,
        todos: prev.todos.map((t) =>
          t.id === id
            ? {
                ...t,
                title: patch.title.trim(),
                description: patch.description?.trim() || undefined,
              }
            : t,
        ),
      }));

      try {
        await todoApi.update(id, patch);
      } catch (err) {
        const error = err instanceof Error ? err : new Error(String(err));
        // Revert optimistic update
        setState((prev) => ({
          ...prev,
          todos: prev.todos.map((t) => (t.id === id ? oldTodo : t)),
          error,
        }));
      }
    },
    [state.todos],
  );

  const deleteTodo = useCallback(async (id: string) => {
    const deletedTodo = state.todos.find((t) => t.id === id);

    // Optimistic update
    setState((prev) => ({
      ...prev,
      todos: prev.todos.filter((t) => t.id !== id),
    }));

    try {
      await todoApi.delete(id);
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      // Revert optimistic update
      setState((prev) => ({
        ...prev,
        todos: deletedTodo ? [deletedTodo, ...prev.todos] : prev.todos,
        error,
      }));
    }
  }, [state.todos]);

  return {
    todos: state.todos,
    loading: state.loading,
    error: state.error,
    addTodo,
    toggleTodo,
    updateTodo,
    deleteTodo,
  };
}
