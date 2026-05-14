"use client";

import { useState } from "react";
import { Button } from "./Button";
import { Card } from "./Card";

type CreateTodoFormProps = {
  onCreate: (title: string, description?: string) => Promise<void>;
};

export function CreateTodoForm({ onCreate }: CreateTodoFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim()) return;

    setSubmitting(true);
    try {
      await onCreate(title, description);
      setTitle("");
      setDescription("");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <h2 className="text-lg font-medium">Create a task:</h2>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-zinc-300">Title</span>
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required
            maxLength={120}
            placeholder="What needs to be done?"
            className="h-10 rounded-xl border border-zinc-700 bg-transparent px-3 text-base outline-none placeholder:text-zinc-600 focus:border-zinc-400"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-zinc-300">Description (optional)</span>
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={2}
            maxLength={500}
            className="resize-none rounded-xl border border-zinc-700 bg-transparent px-3 py-2 text-base outline-none placeholder:text-zinc-600 focus:border-zinc-400"
          />
        </label>
        <div className="flex justify-end">
          <Button
            type="submit"
            variant="primary"
            disabled={!title.trim() || submitting}
          >
            {submitting ? "Creating..." : "Create"}
          </Button>
        </div>
      </form>
    </Card>
  );
}
