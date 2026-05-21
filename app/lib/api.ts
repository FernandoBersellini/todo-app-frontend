// API client with error handling, retries, and type safety
// Best practice: Centralize all API calls in one place for maintainability

import type { Todo } from "@/app/types";
import { getAuthToken } from "@/app/lib/authStorage";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

if (!API_BASE_URL) {
  throw new Error(
    "NEXT_PUBLIC_API_URL environment variable is not set",
  );
}

export class ApiError extends Error {
  constructor(
    public status: number,
    public message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type RequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  retries?: number;
  // Skip Authorization header (used for public endpoints like signIn)
  auth?: boolean;
};

/**
 * Core fetch wrapper with:
 * - Automatic JSON serialization/parsing
 * - Error handling with meaningful messages
 * - Retry logic for transient failures
 * - Type safety
 * - Bearer auth token injection for protected endpoints
 */
async function request<T>(
  endpoint: string,
  options: RequestOptions = {},
): Promise<T> {
  const {
    method = "GET",
    body,
    retries = 3,
    auth = true,
  } = options;

  const url = `${API_BASE_URL}${endpoint}`;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (auth) {
    const token = getAuthToken();
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }

  let lastError: Error | null = null;

  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      const response = await fetch(url, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
      });

      // Handle non-OK responses
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new ApiError(
          response.status,
          errorData.message ||
            `HTTP ${response.status}: ${response.statusText}`,
        );
      }

      // Parse and return response
      const data = await response.json() as T;
      return data;
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));

      // Don't retry on client errors (4xx), only server errors (5xx) and network errors
      const isClientError =
        error instanceof ApiError && error.status >= 400 && error.status < 500;
      if (isClientError) {
        throw error;
      }

      // Wait before retrying (exponential backoff)
      if (attempt < retries - 1) {
        const delay = Math.pow(2, attempt) * 100; // 100ms, 200ms, 400ms...
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError || new Error("Unknown request error");
}

// ============================================================================
// Types
// ============================================================================

export type TodoResponse = Todo;
export type TodoListResponse = Todo[];

export type SignInPayload = {
  email: string;
  password: string;
};

export type AuthUser = {
  id: string;
  email: string;
};

// Matches the backend signIn response:
//   { access_token: string, userId: string, email: string }
export type SignInResponse = {
  access_token: string;
  userId: string;
  email: string;
};

export function extractAuthToken(response: SignInResponse): string | null {
  return response.access_token ?? null;
}

export function extractAuthUser(response: SignInResponse): AuthUser | null {
  if (!response.userId || !response.email) return null;
  return { id: response.userId, email: response.email };
}

// ============================================================================
// API Methods - Organized by resource
// ============================================================================

export const authApi = {
  /**
   * Authenticate with email/password.
   * POST /api/auth/signIn
   */
  signIn: (payload: SignInPayload) =>
    request<SignInResponse>("/auth/signIn", {
      method: "POST",
      body: payload,
      auth: false,
      retries: 1,
    }),
};

export const todoApi = {
  /**
   * Fetch all todos for the authenticated user
   * GET /api/todo
   */
  getAll: () => request<TodoListResponse>("/todo"),

  /**
   * Create a new todo
   * POST /api/todo
   */
  create: (data: { title: string; description?: string }) =>
    request<TodoResponse>("/todo", {
      method: "POST",
      body: data,
    }),

  /**
   * Update a todo by ID
   * PATCH /api/todo/:id
   */
  update: (id: string, data: { title: string; description?: string; completed?: boolean }) =>
    request<TodoResponse>(`/todo/${id}`, {
      method: "PATCH",
      body: data,
    }),

  /**
   * Delete a todo by ID
   * DELETE /api/todo/:id
   */
  delete: (id: string) =>
    request<TodoResponse>(`/todo/${id}`, {
      method: "DELETE",
    }),

  /**
   * Toggle completed status
   * PATCH /api/todo/:id
   */
  toggleCompleted: (id: string, completed: boolean) =>
    request<TodoResponse>(`/todo/${id}`, {
      method: "PATCH",
      body: { completed },
    }),
};
