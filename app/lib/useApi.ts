// Custom hook for data fetching with loading/error states
// Best practice: Separate data fetching logic from UI components

"use client";

import { useCallback, useState } from "react";

export type UseApiState<T> = {
  data: T | null;
  loading: boolean;
  error: Error | null;
};

/**
 * Generic hook for API calls with loading/error states
 * Usage example:
 *   const { data: todos, loading, error, execute } = useApi(todoApi.getAll);
 */
export function useApi<T>(
  apiCall: () => Promise<T>,
): UseApiState<T> & { execute: () => Promise<void> } {
  const [state, setState] = useState<UseApiState<T>>({
    data: null,
    loading: false,
    error: null,
  });

  const execute = useCallback(async () => {
    setState({ data: null, loading: true, error: null });
    try {
      const result = await apiCall();
      setState({ data: result, loading: false, error: null });
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setState({ data: null, loading: false, error });
    }
  }, [apiCall]);

  return { ...state, execute };
}

/**
 * Hook for mutation operations (create, update, delete)
 * with optimistic updates support
 */
export function useApiMutation<TInput, TOutput>(
  apiFn: (input: TInput) => Promise<TOutput>,
) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const execute = useCallback(
    async (input: TInput): Promise<TOutput | null> => {
      setLoading(true);
      setError(null);
      try {
        const result = await apiFn(input);
        return result;
      } catch (err) {
        const error = err instanceof Error ? err : new Error(String(err));
        setError(error);
        return null;
      } finally {
        setLoading(false);
      }
    },
    [apiFn],
  );

  return { execute, loading, error };
}
