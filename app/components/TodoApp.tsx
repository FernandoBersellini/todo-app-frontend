"use client";

import { useTodos } from "@/app/hooks/useTodos";
import { CreateTodoForm } from "./CreateTodoForm";
import { TodoList } from "./TodoList";

export function TodoApp() {
  const { todos, loading, error, addTodo, toggleTodo, updateTodo, deleteTodo } =
    useTodos();

  return (
    <div className="flex flex-col gap-8">
      {/* Loading state */}
      {loading && (
        <div className="rounded-3xl border border-zinc-700 bg-zinc-950/40 p-5 text-center">
          <p className="text-sm text-zinc-400">Loading todos...</p>
        </div>
      )}

      {/* Error state with retry */}
      {error && (
        <div className="rounded-3xl border border-red-900/60 bg-red-950/20 p-5">
          <h3 className="text-sm font-semibold text-red-300">
            Failed to load todos
          </h3>
          <p className="mt-1 text-sm text-red-400">{error.message}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-3 h-9 rounded-xl border border-red-900/60 px-4 text-sm font-medium text-red-300 transition-colors hover:bg-red-950/40"
          >
            Retry
          </button>
        </div>
      )}

      {/* Form is always available for creating (optimistic updates) */}
      <CreateTodoForm onCreate={addTodo} />

      {/* List shows loaded todos or empty state */}
      {!loading && (
        <TodoList
          todos={todos}
          onToggle={toggleTodo}
          onUpdate={updateTodo}
          onDelete={deleteTodo}
        />
      )}
    </div>
  );
}
