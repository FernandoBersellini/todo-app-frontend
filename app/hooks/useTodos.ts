"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { Todo } from "@/app/types";

const STORAGE_KEY = "todo-app:todos";

const listeners = new Set<() => void>();
let cachedSnapshot: Todo[] = [];
let cachedRaw: string | null = null;

function readStorage(): Todo[] {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (raw === cachedRaw) return cachedSnapshot;
  cachedRaw = raw;
  try {
    cachedSnapshot = raw ? (JSON.parse(raw) as Todo[]) : [];
  } catch {
    cachedSnapshot = [];
  }
  return cachedSnapshot;
}

function writeStorage(next: Todo[]) {
  cachedSnapshot = next;
  cachedRaw = JSON.stringify(next);
  window.localStorage.setItem(STORAGE_KEY, cachedRaw);
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      cachedRaw = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

const EMPTY: Todo[] = [];

export function useTodos() {
  const todos = useSyncExternalStore(
    subscribe,
    readStorage,
    () => EMPTY,
  );

  const addTodo = useCallback((title: string, description?: string) => {
    const todo: Todo = {
      id: crypto.randomUUID(),
      title: title.trim(),
      description: description?.trim() || undefined,
      done: false,
      createdAt: new Date().toISOString(),
    };
    writeStorage([todo, ...readStorage()]);
  }, []);

  const toggleTodo = useCallback((id: string) => {
    writeStorage(
      readStorage().map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
    );
  }, []);

  const updateTodo = useCallback(
    (id: string, patch: { title: string; description?: string }) => {
      writeStorage(
        readStorage().map((t) =>
          t.id === id
            ? {
                ...t,
                title: patch.title.trim(),
                description: patch.description?.trim() || undefined,
              }
            : t,
        ),
      );
    },
    [],
  );

  const deleteTodo = useCallback((id: string) => {
    writeStorage(readStorage().filter((t) => t.id !== id));
  }, []);

  return { todos, addTodo, toggleTodo, updateTodo, deleteTodo };
}
