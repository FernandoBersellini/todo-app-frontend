"use client";

import { useAuth } from "@/app/hooks/useAuth";
import { Button } from "./Button";

export function Header() {
  const { isAuthenticated, user, signOut } = useAuth();

  return (
    <header className="flex flex-col items-center gap-3 text-center">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Todo app</h1>
        <p className="mt-1 text-zinc-400">Keep track of your tasks!</p>
      </div>
      {isAuthenticated && (
        <div className="flex items-center gap-3 text-sm text-zinc-400">
          {user?.email && <span>Signed in as {user.email}</span>}
          <Button variant="secondary" onClick={signOut}>
            Sign out
          </Button>
        </div>
      )}
    </header>
  );
}
