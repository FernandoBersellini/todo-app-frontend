"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  ApiError,
  authApi,
  extractAuthToken,
  extractAuthUser,
  type AuthUser,
  type SignInPayload,
} from "@/app/lib/api";
import {
  clearAuthSession,
  getAuthSessionServerSnapshot,
  getAuthSessionSnapshot,
  setAuthSession,
  subscribeAuthSession,
} from "@/app/lib/authStorage";

type AuthContextValue = {
  user: AuthUser | null;
  isAuthenticated: boolean;
  signingIn: boolean;
  error: Error | null;
  signIn: (payload: SignInPayload) => Promise<boolean>;
  signOut: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  // Source of truth lives in the external store (localStorage-backed).
  // useSyncExternalStore returns the empty session during SSR, then the real
  // snapshot on the client — no setState-in-effect, no hydration mismatch.
  const session = useSyncExternalStore(
    subscribeAuthSession,
    getAuthSessionSnapshot,
    getAuthSessionServerSnapshot,
  );

  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const signIn = useCallback(async (payload: SignInPayload) => {
    setSigningIn(true);
    setError(null);
    try {
      const result = await authApi.signIn(payload);
      const token = extractAuthToken(result);
      if (!token) {
        throw new Error("Sign-in response did not include an access_token.");
      }
      setAuthSession(token, extractAuthUser(result));
      return true;
    } catch (err) {
      const normalized =
        err instanceof ApiError && err.status === 401
          ? new Error("Invalid email or password")
          : err instanceof Error
            ? err
            : new Error(String(err));
      setError(normalized);
      return false;
    } finally {
      setSigningIn(false);
    }
  }, []);

  const signOut = useCallback(() => {
    clearAuthSession();
    setError(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session.user,
      isAuthenticated: Boolean(session.token),
      signingIn,
      error,
      signIn,
      signOut,
    }),
    [session, signingIn, error, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
