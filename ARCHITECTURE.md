# Architecture & Design Decisions

## Overview

This Todo app demonstrates professional React patterns and best practices for building a frontend with backend integration.

```
┌─────────────────────────────────────────────────────────────┐
│                    React Components (UI)                     │
│   TodoApp → CreateTodoForm, TodoList → TodoItem, Button     │
└────────────────────────┬────────────────────────────────────┘
                         │ useState, useCallback
┌────────────────────────▼────────────────────────────────────┐
│              Custom Hook (State Management)                   │
│                useTodos()                                     │
│  - Loads data on mount                                       │
│  - Optimistic updates                                        │
│  - Error handling & rollback                                 │
└────────────────────────┬────────────────────────────────────┘
                         │ await
┌────────────────────────▼────────────────────────────────────┐
│                API Client (Network)                           │
│              todoApi (app/lib/api.ts)                        │
│  - HTTP requests                                             │
│  - Error handling                                            │
│  - Retry logic                                               │
│  - Type safety                                               │
└────────────────────────┬────────────────────────────────────┘
                         │ fetch
┌────────────────────────▼────────────────────────────────────┐
│                  Backend Server                              │
│              http://localhost:5555/api/todo                  │
└─────────────────────────────────────────────────────────────┘
```

## Layer Responsibilities

### 1. UI Components Layer

**Files**: `app/components/*.tsx`

**Responsibility**: Render UI and handle user interactions

**Principles**:
- Presentational: Focus on what to display
- Declarative: Describe desired UI state
- Stateless when possible: Get state from props/hooks
- Accessible: Use semantic HTML and ARIA attributes

**Components**:
- `TodoApp`: Main container, layout
- `CreateTodoForm`: New todo form
- `TodoList`: List wrapper
- `TodoItem`: Individual todo
- `Button`, `Card`: Reusable UI elements
- `ErrorBoundary`: Error handling

### 2. State Management Layer

**File**: `app/hooks/useTodos.ts`

**Responsibility**: Manage todo state and sync with backend

**Key Features**:
1. **Data fetching**: `useEffect` to load todos on mount
2. **Optimistic updates**: Update UI immediately, rollback on error
3. **Error handling**: Catch and display errors
4. **State mutations**: `setState` to update local state

**Pattern**: Custom hook instead of Redux/Zustand
- **Pros**: No external dependencies, easy to understand, co-located with usage
- **Cons**: State lives in hook, can't share between distant components

**When to use Redux/Zustand instead**:
- Multiple unrelated parts of app need same state
- Complex state transitions
- Time-travel debugging needed
- Team prefers centralized state management

### 3. API Client Layer

**File**: `app/lib/api.ts`

**Responsibility**: Handle HTTP communication

**Features**:
1. **Centralized**: All API calls in one place
2. **Type-safe**: Generic `request<T>()` with response types
3. **Error handling**: `ApiError` class with meaningful messages
4. **Retries**: Automatic retry for transient failures
5. **Backoff**: Exponential backoff to avoid thundering herd

**Design Decisions**:

**Why `request<T>()`?**
- Generic function allows type-safe responses
- Single place to handle errors, retries, headers
- Easy to add middleware (logging, auth tokens, etc.)

**Why retry logic?**
- Network is unreliable
- Server may be temporarily unavailable
- Improves user experience
- Only retries on 5xx/network errors, not 4xx

**Why not fetch directly in components?**
- Scattered logic is hard to maintain
- Duplicate error handling code
- Can't change API pattern without updating every component

## Data Flow

### Create Todo Flow

```
1. User types in form
   ↓
2. onClick → CreateTodoForm.handleSubmit()
   ↓
3. Calls onCreate(title, description)
   ↓
4. Hook.addTodo(title, description)
   ├─ Optimistic: setState with new todo
   ├─ await todoApi.create(...)
   └─ Success: setState with response (id from server)
      or Error: setState to remove added todo, show error
   ↓
5. Component re-renders with new todos array
```

### Update Todo Flow

```
1. User clicks "Edit" → enters edit mode
   ↓
2. User clicks "Save" → TodoItem.handleSubmit()
   ↓
3. Calls onUpdate(id, { title, description })
   ↓
4. Hook.updateTodo(id, patch)
   ├─ Optimistic: setState with updated todo
   ├─ Save old todo for rollback
   ├─ await todoApi.update(id, patch)
   └─ Success: keep updated UI
      or Error: setState to restore old todo
   ↓
5. Component re-renders with updated todo
```

### Delete Todo Flow

```
1. User clicks "Delete"
   ↓
2. Calls onDelete(id)
   ↓
3. Hook.deleteTodo(id)
   ├─ Optimistic: setState to remove todo
   ├─ Save deleted todo for rollback
   ├─ await todoApi.delete(id)
   └─ Success: keep removed from UI
      or Error: setState to restore todo
   ↓
4. Component re-renders with todo removed/restored
```

## Design Patterns Used

### 1. Custom Hook Pattern

```typescript
function useTodos() {
  const [state, setState] = useState(...);
  
  useEffect(() => {
    // Fetch on mount
  }, []);
  
  const action = useCallback(async (args) => {
    // Optimistic update
    // API call
    // Error handling
  }, [dependencies]);
  
  return { state, action };
}
```

**Benefits**:
- Encapsulates related state and logic
- Reusable across multiple components
- Easy to test
- No external state management library needed

### 2. Optimistic Update Pattern

```typescript
// 1. Update UI immediately
setState(newState);

try {
  // 2. Send to backend
  await api.update(newState);
  // 3. Keep the UI update (already done)
} catch (error) {
  // 4. Revert if failed
  setState(oldState);
}
```

**Benefits**:
- App feels instant
- Good UX even on slow networks
- Automatic rollback on error

**Trade-off**: Extra complexity in state management

### 3. Separation of Concerns

- **Components**: UI only
- **Hooks**: State + logic
- **API client**: Network only
- **Types**: Shared contracts

**Benefits**:
- Each layer can be understood independently
- Easy to test: mock the layer below
- Easy to change: API changes don't affect components

### 4. Error Boundary Pattern

```typescript
class ErrorBoundary extends Component {
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  
  render() {
    if (this.state.hasError) {
      return <ErrorUI />;
    }
    return this.props.children;
  }
}
```

**Purpose**: Catch React rendering errors and prevent blank screen

**Note**: Only catches React errors, not async errors (those are handled in hooks)

## Type Safety Strategy

```
┌─────────────────────────────────┐
│  Backend API Response           │
│  { id, title, done, ... }       │
└──────────────┬──────────────────┘
               │
               ↓ Parse
┌──────────────────────────────────┐
│  Todo Type (app/types.ts)        │
│  export type Todo = { ... }      │
└──────────────┬───────────────────┘
               │
               ├─→ API Response Types
               │   (TodoResponse, TodoListResponse)
               │
               ├─→ Hook Return Type
               │   (UseTodosState)
               │
               └─→ Component Props Types
                   (TodoListProps, TodoItemProps)
```

**Benefits**:
- Single source of truth for Todo structure
- Compiler catches type mismatches
- IDE autocomplete works throughout codebase
- Refactoring is safe

## State Management Decision

### Why Not Redux?

```
Redux: Global state store
├─ Pros: Time-travel debugging, devtools, predictable
└─ Cons: Boilerplate, learning curve, over-engineered for this app

TanStack Query: Server state management
├─ Pros: Caching, background refetch, deduplication
└─ Cons: Another dependency, overkill for simple app

Custom Hook: Local state with API calls
├─ Pros: Simple, no dependencies, easy to understand
└─ Cons: State lives in hook, must use hook to access state
```

### When to Upgrade

As the app grows, consider:
1. **Multiple independent state**: Zustand (lightweight) or Redux
2. **Complex server state**: TanStack Query
3. **Real-time updates**: WebSockets + state management
4. **Offline support**: TanStack Query + offline plugin

## Performance Considerations

### Current Approach
- Loads all todos on mount
- Optimistic updates are instant
- No caching (refetch on unmount/remount)
- No pagination

### Optimizations for Scale
```typescript
// 1. Pagination
const [page, setPage] = useState(1);
await todoApi.getAll({ page, limit: 20 });

// 2. Caching
const cacheRef = useRef(null);
if (cache && Date.now() - cache.time < 30000) {
  return cache.data;
}

// 3. Virtual scrolling
<VirtualList items={todos} renderItem={TodoItem} />

// 4. Debouncing
const updateTimeout = useRef(null);
clearTimeout(updateTimeout.current);
updateTimeout.current = setTimeout(() => api.update(...), 500);
```

## Security Considerations

### Current Approach
- All API calls go through API client
- Environment variables for secrets
- Input validation on form submission
- Error messages don't leak sensitive data

### Future Enhancements
```typescript
// 1. Authentication
headers: {
  Authorization: `Bearer ${token}`,
}

// 2. CSRF protection
const csrfToken = getCsrfToken();
headers: {
  'X-CSRF-Token': csrfToken,
}

// 3. Rate limiting
const rateLimiter = new RateLimiter(100, 60000); // 100 requests/minute
await rateLimiter.acquire();

// 4. Content Security Policy
meta[http-equiv="Content-Security-Policy"]
```

## Testing Strategy

### Unit Tests (Not implemented, but structure allows)

```typescript
// Test API client
test('request retries on 5xx', async () => {
  const fetchMock = vi.fn()
    .mockRejectedValueOnce(new Error('500'))
    .mockResolvedValueOnce({ ok: true, json: () => ({}) });
  
  const result = await request('/path');
  expect(fetchMock).toHaveBeenCalledTimes(2);
});

// Test hook
test('addTodo shows optimistic update', async () => {
  const { result } = renderHook(() => useTodos());
  
  act(() => {
    result.current.addTodo('Test todo');
  });
  
  expect(result.current.todos).toContainEqual({
    title: 'Test todo',
    done: false,
  });
});

// Test component
test('displays error when load fails', async () => {
  vi.mocked(useTodos).mockReturnValue({
    error: new Error('Load failed'),
    todos: [],
    loading: false,
  });
  
  render(<TodoApp />);
  expect(screen.getByText('Failed to load todos')).toBeInTheDocument();
});
```

## Lessons & Learning Takeaways

1. **Separate concerns**: UI, state, network, types each have a place
2. **Type safety**: Saves debugging time, enables refactoring
3. **Optimistic updates**: Great UX pattern
4. **Error handling**: Handle at API layer, state layer, and UI layer
5. **Testability**: Good architecture makes testing easy
6. **Simplicity**: Start simple, optimize when needed

This codebase is a template for building modern React applications with clean architecture and best practices.
