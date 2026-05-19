"use client";

import { useState } from "react";
import { Button } from "./Button";
import { Card } from "./Card";
import { useAuth } from "@/app/hooks/useAuth";

export function LoginForm() {
  const { signIn, signingIn, error } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim() || !password) return;
    await signIn({ email: email.trim(), password });
  }

  const canSubmit = email.trim().length > 0 && password.length > 0 && !signingIn;

  return (
    <Card>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <h2 className="text-lg font-medium">Sign in</h2>
        <p className="text-sm text-zinc-400">
          Enter your credentials to access your todos.
        </p>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-zinc-300">Email</span>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            autoComplete="email"
            placeholder="you@example.com"
            className="h-10 rounded-xl border border-zinc-700 bg-transparent px-3 text-base outline-none placeholder:text-zinc-600 focus:border-zinc-400"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-zinc-300">Password</span>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            autoComplete="current-password"
            placeholder="••••••••"
            className="h-10 rounded-xl border border-zinc-700 bg-transparent px-3 text-base outline-none placeholder:text-zinc-600 focus:border-zinc-400"
          />
        </label>

        {error && (
          <p
            role="alert"
            className="rounded-xl border border-red-900/60 bg-red-950/20 px-3 py-2 text-sm text-red-300"
          >
            {error.message}
          </p>
        )}

        <div className="flex justify-end">
          <Button type="submit" variant="primary" disabled={!canSubmit}>
            {signingIn ? "Signing in..." : "Sign in"}
          </Button>
        </div>
      </form>
    </Card>
  );
}
