// Persistent auth session store backed by localStorage.
// Exposes a tiny subscribe/getSnapshot interface so React can consume it via
// useSyncExternalStore — this keeps the API client able to read the token
// synchronously while letting components re-render on session changes.

import type { AuthUser } from "@/app/lib/api";

const TOKEN_KEY = "todo-app.auth.token";
const USER_KEY = "todo-app.auth.user";

export type AuthSession = {
  token: string | null;
  user: AuthUser | null;
};

const EMPTY_SESSION: AuthSession = { token: null, user: null };

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function readFromStorage(): AuthSession {
  if (!isBrowser()) return EMPTY_SESSION;
  const token = window.localStorage.getItem(TOKEN_KEY);
  // Guard against legacy values like the literal string "undefined" that could
  // have been written by an earlier bug — treat them as no session.
  if (!token || token === "undefined" || token === "null") {
    if (token) {
      window.localStorage.removeItem(TOKEN_KEY);
      window.localStorage.removeItem(USER_KEY);
    }
    return EMPTY_SESSION;
  }
  const rawUser = window.localStorage.getItem(USER_KEY);
  let user: AuthUser | null = null;
  if (rawUser) {
    try {
      user = JSON.parse(rawUser) as AuthUser;
    } catch {
      user = null;
    }
  }
  return { token, user };
}

// Cached snapshot — useSyncExternalStore requires referential stability between
// calls that return logically equivalent data, otherwise it tears.
let currentSnapshot: AuthSession = isBrowser() ? readFromStorage() : EMPTY_SESSION;
const listeners = new Set<() => void>();

function emit(): void {
  for (const listener of listeners) listener();
}

export function subscribeAuthSession(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getAuthSessionSnapshot(): AuthSession {
  return currentSnapshot;
}

// Server snapshot for SSR — always empty (we hydrate on mount).
export function getAuthSessionServerSnapshot(): AuthSession {
  return EMPTY_SESSION;
}

export function getAuthToken(): string | null {
  return currentSnapshot.token;
}

export function setAuthSession(token: string, user: AuthUser | null): void {
  if (typeof token !== "string" || token.length === 0) {
    throw new Error("setAuthSession requires a non-empty string token");
  }
  if (isBrowser()) {
    window.localStorage.setItem(TOKEN_KEY, token);
    if (user) {
      window.localStorage.setItem(USER_KEY, JSON.stringify(user));
    } else {
      window.localStorage.removeItem(USER_KEY);
    }
  }
  currentSnapshot = { token, user };
  emit();
}

export function clearAuthSession(): void {
  if (isBrowser()) {
    window.localStorage.removeItem(TOKEN_KEY);
    window.localStorage.removeItem(USER_KEY);
  }
  currentSnapshot = EMPTY_SESSION;
  emit();
}
