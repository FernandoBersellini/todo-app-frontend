"use client";

import { useState } from "react";
import type { Todo } from "@/app/types";
import { Button } from "./Button";
import { Card } from "./Card";

// Loading spinner component
function LoadingSpinner() {
  return (
    <div className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-zinc-600 border-t-zinc-300" />
  );
}

type TodoItemProps = {
  todo: Todo;
  onToggle: (id: string) => Promise<void>;
  onUpdate: (
    id: string,
    patch: { title: string; description?: string },
  ) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
};

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
});

export function TodoItem({ todo, onToggle, onUpdate, onDelete }: TodoItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(todo.title);
  const [draftDescription, setDraftDescription] = useState(
    todo.description ?? "",
  );
  const [submitting, setSubmitting] = useState(false);

  function startEditing() {
    setDraftTitle(todo.title);
    setDraftDescription(todo.description ?? "");
    setIsEditing(true);
  }

  function cancelEditing() {
    setIsEditing(false);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draftTitle.trim()) return;

    setSubmitting(true);
    try {
      await onUpdate(todo.id, {
        title: draftTitle,
        description: draftDescription,
      });
      setIsEditing(false);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggle() {
    setSubmitting(true);
    try {
      await onToggle(todo.id);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    setSubmitting(true);
    try {
      await onDelete(todo.id);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card aria-label={`Todo: ${todo.title}`}>
      {isEditing ? (
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            value={draftTitle}
            onChange={(event) => setDraftTitle(event.target.value)}
            required
            maxLength={120}
            aria-label="Edit title"
            className="h-10 rounded-xl border border-zinc-700 bg-transparent px-3 text-base outline-none focus:border-zinc-400"
          />
          <textarea
            value={draftDescription}
            onChange={(event) => setDraftDescription(event.target.value)}
            rows={2}
            maxLength={500}
            aria-label="Edit description"
            placeholder="Description (optional)"
            className="resize-none rounded-xl border border-zinc-700 bg-transparent px-3 py-2 text-base outline-none placeholder:text-zinc-600 focus:border-zinc-400"
          />
          <div className="flex justify-end gap-2">
            <Button onClick={cancelEditing}>Cancel</Button>
            <Button type="submit" variant="primary" disabled={!draftTitle.trim()}>
              Save
            </Button>
          </div>
        </form>
      ) : (
        <div className="flex flex-col gap-3">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <h3
                className={`truncate text-lg font-medium ${
                  todo.completed ? "text-zinc-500 line-through" : "text-zinc-100"
                }`}
              >
                {todo.title}
              </h3>
              {todo.description && (
                <p
                  className={`mt-1 whitespace-pre-wrap text-sm ${
                    todo.completed ? "text-zinc-600 line-through" : "text-zinc-400"
                  }`}
                >
                  {todo.description}
                </p>
              )}
            </div>
            <time
              dateTime={todo.createdAt}
              className="shrink-0 text-sm text-zinc-500"
            >
              {dateFormatter.format(new Date(todo.createdAt))}
            </time>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={handleToggle}
              disabled={submitting}
              aria-pressed={todo.completed}
            >
              {submitting ? (
                <>
                  <LoadingSpinner />
                  <span className="ml-2">
                    {todo.completed ? "Undoing..." : "Marking..."}
                  </span>
                </>
              ) : todo.completed ? (
                "Undo"
              ) : (
                "Done"
              )}
            </Button>
            <Button onClick={startEditing} disabled={submitting}>
              Edit
            </Button>
            <Button
              variant="danger"
              onClick={handleDelete}
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <LoadingSpinner />
                  <span className="ml-2">Deleting...</span>
                </>
              ) : (
                "Delete"
              )}
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
}
