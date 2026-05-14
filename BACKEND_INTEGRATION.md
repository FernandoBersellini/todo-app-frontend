# Backend Integration Guide

This document explains the best practices used in this Todo app for backend integration.

## Architecture Overview

The backend integration is organized into three layers:

```
UI Components (React)
        ↓
Custom Hooks (useTodos)
        ↓
API Client (app/lib/api.ts)
        ↓
Backend Server
```

This separation of concerns makes the code:
- **Testable**: Each layer can be tested independently
- **Maintainable**: Changes to API endpoints only need updates in one place
- **Reusable**: The hook can be used by multiple components
- **Type-safe**: Full TypeScript support end-to-end

## Configuration

### Environment Variables

Create a `.env.local` file in the project root (copy from `.env.local.example`):

```bash
NEXT_BASE_URL=http://localhost:5555/api/todo
```

Or use `NEXT_PUBLIC_API_URL` if you need the URL on the client side:

```bash
NEXT_PUBLIC_API_URL=http://localhost:5555/api/todo
```

**Why two names?**
- `NEXT_BASE_URL`: Server-only environment variable (never exposed to client)
- `NEXT_PUBLIC_API_URL`: Client-accessible environment variable (prefixed with `NEXT_PUBLIC_`)

The code uses both for flexibility: `process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_BASE_URL`

## API Client (`app/lib/api.ts`)

### Features

1. **Centralized API calls**: All backend communication happens here
2. **Error handling**: `ApiError` class for meaningful error messages
3. **Automatic retries**: Retries transient failures (5xx, network errors) but not client errors (4xx)
4. **Exponential backoff**: Waits longer between retries (100ms, 200ms, 400ms)
5. **Type safety**: Generic `request<T>()` function ensures correct response types

### Example: Adding a new API method

```typescript
export const todoApi = {
  // Existing methods...
  
  // New method: Archive todos
  archiveCompleted: () =>
    request<TodoResponse[]>("/archive", {
      method: "POST",
    }),
};
```

## Custom Hook (`app/hooks/useTodos.ts`)

### Features

1. **State management**: Manages todos, loading, error states
2. **Optimistic updates**: UI updates immediately, reverts on error
3. **Automatic fetching**: Loads todos on component mount
4. **Error recovery**: Provides rollback if API calls fail

### Usage

```typescript
const { todos, loading, error, addTodo, toggleTodo, updateTodo, deleteTodo } =
  useTodos();
```

### Optimistic Updates Pattern

This is a key best practice implemented here. When the user clicks "Delete":

1. **Immediately** remove the todo from the UI (optimistic)
2. **Send request** to the backend
3. **If successful**: Keep the UI as-is (already updated)
4. **If failed**: Revert the todo back and show error

This makes the app feel fast and responsive, even on slow networks.

```typescript
// Example from useTodos
const deleteTodo = useCallback(async (id: string) => {
  const deletedTodo = state.todos.find((t) => t.id === id);

  // Step 1: Optimistic update
  setState((prev) => ({
    ...prev,
    todos: prev.todos.filter((t) => t.id !== id),
  }));

  try {
    // Step 2: Send to backend
    await todoApi.delete(id);
    // Step 3a: Success - nothing to do, already updated
  } catch (err) {
    // Step 3b: Failure - revert
    setState((prev) => ({
      ...prev,
      todos: deletedTodo ? [deletedTodo, ...prev.todos] : prev.todos,
      error,
    }));
  }
}, [state.todos]);
```

## Component Integration

### TodoApp (Main Container)

Handles:
- Loading state while fetching todos
- Error state with retry button
- Passing callbacks to children

```typescript
{loading && <p>Loading todos...</p>}
{error && <ErrorAlert error={error} />}
<CreateTodoForm onCreate={addTodo} />
<TodoList todos={todos} {...handlers} />
```

### TodoItem (Individual Todo)

Handles:
- Local edit mode state
- Async operations with loading indicators
- Disabled state during submission

```typescript
async function handleToggle() {
  setSubmitting(true);
  try {
    await onToggle(todo.id);
  } finally {
    setSubmitting(false);
  }
}
```

## Best Practices Demonstrated

### 1. Separation of Concerns
- **API layer** handles HTTP, retries, error handling
- **Hook layer** handles state, optimistic updates, data loading
- **Component layer** handles UI, user interaction

### 2. Type Safety
- Types defined at API boundary (`TodoResponse`, `TodoListResponse`)
- Flow of data is fully typed end-to-end
- TypeScript catches errors at compile time

### 3. Error Handling
- Network errors are caught and displayed to users
- Optimistic updates are reverted on failure
- Retry mechanism for transient failures
- Error boundaries for React component errors

### 4. User Experience
- Loading indicators show work in progress
- Optimistic updates make the app feel responsive
- Disabled buttons during async operations
- Error messages help users understand what went wrong

### 5. Testing Strategy
- API client can be mocked: `vi.mock("@/app/lib/api")`
- Hook can be tested with mock API responses
- Components can be tested with mock hook

Example:

```typescript
// Test the hook with a mock API
vi.mock("@/app/lib/api", () => ({
  todoApi: {
    getAll: vi.fn(() => Promise.resolve([{ id: "1", title: "Test", done: false, createdAt: "" }])),
  },
}));

// Test the component with a mock hook
vi.mock("@/app/hooks/useTodos", () => ({
  useTodos: vi.fn(() => ({
    todos: [],
    loading: false,
    error: null,
    addTodo: vi.fn(),
  })),
}));
```

## API Contract

The backend should implement these endpoints:

### GET /api/todo
Fetch all todos

**Response**: Array of Todo objects

```json
[
  {
    "id": "uuid",
    "title": "Buy milk",
    "description": null,
    "done": false,
    "createdAt": "2024-01-01T12:00:00Z",
    "updatedAt": "2024-01-01T12:00:00Z"
  }
]
```

### POST /api/todo
Create a new todo

**Request Body**:

```json
{
  "title": "Buy milk",
  "description": "Whole milk, 2L"
}
```

**Response**: The created Todo object (with server-generated id, timestamps, etc.)

### PUT /api/todo/:id
Update a todo

**Request Body**:

```json
{
  "title": "Buy milk",
  "description": "Whole milk, 2L",
  "done": true
}
```

**Response**: The updated Todo object

### DELETE /api/todo/:id
Delete a todo

**Response**: 204 No Content or the deleted Todo object

## Handling Different API Responses

If your backend returns data in a different format, update the type definitions:

### If the backend returns data wrapped in a response object:

```json
{
  "data": [{ id: "1", title: "...", ... }],
  "success": true
}
```

Update `app/lib/api.ts`:

```typescript
// Define response wrapper
type ApiResponse<T> = {
  data: T;
  success: boolean;
};

// Update the request function
async function request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  // ... existing code ...
  const response = await fetch(url, { ... });
  const wrapper = await response.json() as ApiResponse<T>;
  return wrapper.data; // Extract the data field
}
```

### If todos have a different structure:

Update `app/types.ts`:

```typescript
export type Todo = {
  id: string;
  // Change field names to match backend
  task: string; // instead of "title"
  notes?: string; // instead of "description"
  completed: boolean; // instead of "done"
  created: string; // instead of "createdAt"
};
```

Then update `todoApi` method bodies to transform data if needed.

## Debugging

### Enable detailed logging

Add this to `app/lib/api.ts`:

```typescript
const DEBUG = process.env.NODE_ENV === "development";

async function request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  if (DEBUG) console.log(`📡 ${options.method || "GET"} ${url}`, options.body);
  
  try {
    const data = await response.json() as T;
    if (DEBUG) console.log(`✅ Response:`, data);
    return data;
  } catch (error) {
    if (DEBUG) console.error(`❌ Error:`, error);
    throw error;
  }
}
```

### Check browser DevTools

1. **Network tab**: See HTTP requests, status codes, response bodies
2. **Console**: Check for API errors
3. **Storage**: View localStorage for persistence (if implemented)

## Common Issues & Solutions

### "API_BASE_URL not set"
- Ensure `.env.local` exists with `NEXT_BASE_URL` or `NEXT_PUBLIC_API_URL`
- Restart dev server after changing `.env.local`

### CORS errors
- Backend needs to allow requests from `http://localhost:3000`
- Add CORS headers to backend responses

### Todos not updating
- Check that optimistic update is being reverted in catch block
- Verify API returns the updated todo

### Infinite loading state
- Check that `loading` is being set to `false` in both success and error cases
- Look for unhandled promise rejections in console

## Performance Optimization

### 1. Debounce rapid updates
If users can trigger many updates quickly, debounce to reduce API calls:

```typescript
const [pendingUpdates, setPendingUpdates] = useState<Map<string, Todo>>(new Map());
const updateTimeoutRef = useRef<NodeJS.Timeout | null>(null);

const updateTodo = useCallback((id: string, patch: any) => {
  setPendingUpdates(prev => new Map(prev).set(id, { ...prev.get(id), ...patch }));
  
  clearTimeout(updateTimeoutRef.current!);
  updateTimeoutRef.current = setTimeout(() => {
    todoApi.update(id, pendingUpdates.get(id)!);
    setPendingUpdates(prev => { const next = new Map(prev); next.delete(id); return next; });
  }, 1000);
}, []);
```

### 2. Pagination
For large todo lists, implement pagination:

```typescript
const [page, setPage] = useState(1);
const todos = await todoApi.getAll({ page, limit: 20 });
```

### 3. Cache invalidation
Store the last fetch time and skip re-fetching if recent:

```typescript
const cacheTimeoutRef = useRef<number>(0);
const CACHE_DURATION = 30 * 1000; // 30 seconds

const shouldRefetch = Date.now() - cacheTimeoutRef.current > CACHE_DURATION;
```
