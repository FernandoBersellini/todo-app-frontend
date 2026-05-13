"use client";

import type { Todo } from "@/app/types";
import { TodoItem } from "./TodoItem";

type TodoListProps = {
  todos: Todo[];
  onToggle: (id: string) => void;
  onUpdate: (id: string, patch: { title: string; description?: string }) => void;
  onDelete: (id: string) => void;
};

export function TodoList({ todos, onToggle, onUpdate, onDelete }: TodoListProps) {
  if (todos.length === 0) {
    return (
      <p className="rounded-3xl border border-dashed border-zinc-700 px-5 py-10 text-center text-zinc-500">
        No tasks yet. Create your first one above.
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-4">
      {todos.map((todo) => (
        <li key={todo.id}>
          <TodoItem
            todo={todo}
            onToggle={onToggle}
            onUpdate={onUpdate}
            onDelete={onDelete}
          />
        </li>
      ))}
    </ul>
  );
}
