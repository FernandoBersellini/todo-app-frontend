# API Quick Reference

## Setup

1. Copy environment file:
   ```bash
   cp .env.local.example .env.local
   ```

2. Update `.env.local` with your backend URL:
   ```bash
   NEXT_BASE_URL=http://localhost:5555/api/todo
   ```

3. Start dev server:
   ```bash
   npm run dev
   ```

## File Structure

```
app/
├── lib/
│   ├── api.ts              # Core API client (fetching, retries, error handling)
│   ├── useApi.ts           # Generic data fetching hooks (not currently used, but available)
│   └── env.ts              # Environment variable helpers
├── hooks/
│   └── useTodos.ts         # Todo state management with optimistic updates
├── components/
│   ├── TodoApp.tsx         # Main container (loading, error, layout)
│   ├── CreateTodoForm.tsx  # Create form with optimistic updates
│   ├── TodoItem.tsx        # Individual todo with edit/delete
│   ├── TodoList.tsx        # List of todos
│   ├── Button.tsx          # Reusable button component
│   ├── Card.tsx            # Reusable card container
│   └── ErrorBoundary.tsx   # Error boundary for React errors
├── types.ts                # Todo type definition
├── page.tsx                # Home page (Server Component)
└── layout.tsx              # Root layout
```

## Key Concepts

### 1. API Client (`app/lib/api.ts`)

**Purpose**: Centralize all HTTP calls

**Features**:
- Automatic retries for transient failures
- Exponential backoff (100ms, 200ms, 400ms)
- Type-safe generic `request<T>()` function
- Meaningful error messages via `ApiError`

**Usage**:
```typescript
// Import the API client
import { todoApi } from "@/app/lib/api";

// Use it in hooks
const todos = await todoApi.getAll();
const created = await todoApi.create({ title: "Buy milk" });
```

### 2. State Hook (`app/hooks/useTodos.ts`)

**Purpose**: Manage todo state and sync with backend

**Features**:
- Loads todos on component mount
- Optimistic updates (UI changes immediately)
- Automatic rollback on error
- Loading and error states

**Usage**:
```typescript
const { todos, loading, error, addTodo, toggleTodo, updateTodo, deleteTodo } =
  useTodos();

if (loading) return <p>Loading...</p>;
if (error) return <p>Error: {error.message}</p>;

return (
  <ul>
    {todos.map(todo => (
      <li key={todo.id}>
        {todo.title}
        <button onClick={() => toggleTodo(todo.id)}>
          {todo.done ? "Undo" : "Done"}
        </button>
      </li>
    ))}
  </ul>
);
```

### 3. Components

#### TodoApp
- **Role**: Main container component
- **Responsibilities**: Loading/error UI, layout
- **Children**: CreateTodoForm, TodoList

#### CreateTodoForm
- **Role**: Create new todos
- **Features**: Optimistic updates, form validation, loading state
- **Callback**: Calls `addTodo(title, description)`

#### TodoItem
- **Role**: Individual todo display and editing
- **Features**: Edit mode toggle, delete, done/undo toggle
- **Callbacks**: `onToggle`, `onUpdate`, `onDelete`

#### TodoList
- **Role**: Display list of todos
- **Features**: Empty state message
- **Passes props** to TodoItem

## Common Tasks

### Add a new field to todos

1. Update backend schema
2. Update `Todo` type in `app/types.ts`
3. Update API methods in `app/lib/api.ts` if needed
4. Update UI components to display/edit the field

Example:

```typescript
// app/types.ts
export type Todo = {
  id: string;
  title: string;
  description?: string;
  priority: "low" | "medium" | "high"; // New field
  done: boolean;
  createdAt: string;
};

// Update CreateTodoForm to accept priority
<select value={priority} onChange={e => setPriority(e.target.value)}>
  <option value="low">Low</option>
  <option value="medium">Medium</option>
  <option value="high">High</option>
</select>

// Update API call
await todoApi.create({ title, description, priority });
```

### Handle different API response format

If your backend wraps responses in an object:

```typescript
// Before:
const todos = await todoApi.getAll();

// After:
const response = await fetch(`${API_BASE_URL}/`);
const wrapped = await response.json();
const todos = wrapped.data; // Extract from wrapper
```

### Add loading indicator to button

```typescript
const [loading, setLoading] = useState(false);

async function handleClick() {
  setLoading(true);
  try {
    await todoApi.delete(id);
  } finally {
    setLoading(false);
  }
}

<button disabled={loading}>
  {loading ? "Deleting..." : "Delete"}
</button>
```

### Retry failed operation

```typescript
const [error, setError] = useState<Error | null>(null);

async function retry() {
  setError(null);
  try {
    await operation();
  } catch (err) {
    setError(err instanceof Error ? err : new Error(String(err)));
  }
}

{error && (
  <div>
    <p>{error.message}</p>
    <button onClick={retry}>Retry</button>
  </div>
)}
```

## Debugging Tips

### 1. Check network requests
Open browser DevTools → Network tab
- See all API calls
- Check request/response bodies
- Verify status codes

### 2. Add console logging
```typescript
console.log("Request to:", url);
console.log("Response:", data);
console.error("Error:", error);
```

### 3. Use React DevTools
- Inspect component state
- Check props passed to components
- Profile performance

### 4. Check environment variables
```typescript
console.log("API_BASE_URL:", process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_BASE_URL);
```

## Troubleshooting

| Issue | Solution |
|-------|----------|
| API calls fail with 404 | Check API_BASE_URL in .env.local matches backend |
| CORS errors | Backend needs CORS headers for localhost:3000 |
| Todos not persisting | Check backend is saving to database |
| Optimistic update shows then hides | Check error handling in hook |
| Loading state never stops | Verify loading is set to false in catch block |
| TypeScript errors about types | Check Todo type matches backend response |

## Performance Considerations

1. **Optimistic updates** make UI feel instant (even on slow networks)
2. **Retry logic** handles temporary network issues
3. **Type safety** catches errors at compile time
4. **Separation of concerns** makes code testable

For large todo lists, consider:
- Pagination (`limit` and `offset` parameters)
- Virtual scrolling (render only visible items)
- Debouncing rapid updates
