# Todo App — Frontend

A Next.js 16 todo application with email/password authentication, optimistic updates, and a typed API client. Deployed on Vercel against a NestJS backend hosted on Railway.

## Current state

- **Live**: deployed to Vercel; talks to the Railway backend at `https://backend-production-fc052.up.railway.app/api`.
- **Auth**: email/password sign-in flow with bearer-token session storage. No sign-up UI yet — accounts are created out-of-band on the backend.
- **Todos**: full CRUD (create, list, edit, toggle complete, delete) with optimistic updates and rollback on failure.
- **State**: client-side only (React hooks). No SSR data fetching, no caching layer.
- **Tests**: none configured.

## Stack

- **Next.js 16.2.6** (App Router, Turbopack by default)
- **React 19.2.4**
- **TypeScript** (strict, `@/*` path alias maps to repo root)
- **Tailwind CSS v4** via `@tailwindcss/postcss`
- **Geist Sans + Geist Mono** via `next/font/google`

> Heads up: Next.js 16 has breaking changes from earlier versions (`middleware` → `proxy`, `next lint` removed, Turbopack default, etc.). See [CLAUDE.md](CLAUDE.md) for the full list before editing.

## Project structure

```
app/
├── api/                  # Route Handlers (empty — add as app/api/<name>/route.ts)
├── components/           # AuthGate, LoginForm, TodoApp, TodoList, TodoItem, Header, ...
├── hooks/                # useAuth, useTodos
├── lib/
│   ├── api.ts            # Typed API client (fetch, retries, bearer auth, ApiError)
│   ├── authStorage.ts    # Session/token persistence
│   └── env.ts            # Env var helpers
├── types.ts              # Shared types (Todo, ...)
├── layout.tsx            # Root layout (fonts, metadata)
└── page.tsx              # Home (renders AuthGate)
```

The architecture splits responsibilities into three layers: **UI components** render and handle interaction, **custom hooks** (`useAuth`, `useTodos`) own state and orchestrate calls, and the **API client** (`app/lib/api.ts`) handles HTTP, retries, error shaping, and bearer-token injection.

## Local development

```bash
npm install
npm run dev      # Turbopack dev server on http://localhost:3000
npm run build    # production build (Turbopack)
npm run start    # serve the production build
npm run lint     # ESLint directly (next lint is removed in v16)
```

### Environment variables

Create a `.env` file (already gitignored) with the API base URL:

```bash
NEXT_PUBLIC_API_URL=http://localhost:3000/api
```

For the deployed app, this is set in Vercel to the Railway URL **including the `/api` prefix**:

```
NEXT_PUBLIC_API_URL=https://backend-production-fc052.up.railway.app/api
```

`NEXT_PUBLIC_*` values are baked into the build, so changing the value in Vercel requires a redeploy.

## Backend contract

The frontend expects these endpoints under `NEXT_PUBLIC_API_URL`:

| Method | Path             | Auth | Purpose            |
| ------ | ---------------- | ---- | ------------------ |
| POST   | `/auth/signIn`   | no   | Email/password → `{ access_token, userId, email }` |
| GET    | `/todo`          | yes  | List user's todos  |
| POST   | `/todo`          | yes  | Create a todo      |
| PATCH  | `/todo/:id`      | yes  | Update / toggle    |
| DELETE | `/todo/:id`      | yes  | Delete             |

Auth is sent as `Authorization: Bearer <access_token>`.

## Deployment

Hosted on **Vercel**. Pushes to `main` ship to production; PR branches get preview deployments. The only required env var is `NEXT_PUBLIC_API_URL`.

## Previous documentation

This README replaces three earlier docs that have been removed to reduce drift. Their content, in short:

- **`ARCHITECTURE.md`** — layer-by-layer breakdown (UI → hooks → API client → backend) with rationale for each split and a list of design principles (separation of concerns, optimistic UI, type safety end-to-end). The "Project structure" and three-layer description above cover the essentials; the source code is now the source of truth for specifics.
- **`BACKEND_INTEGRATION.md`** — guide to the API client features (auto-retries with exponential backoff for 5xx/network errors, no retry on 4xx, `ApiError` class, JSON serialization), the `useTodos` hook patterns (optimistic create/update/delete with rollback), and env var configuration. The current implementation lives in [app/lib/api.ts](app/lib/api.ts) and [app/hooks/useTodos.ts](app/hooks/useTodos.ts).
- **`API_QUICK_REFERENCE.md`** — setup steps, file-tree map, and a cheat-sheet of the available `todoApi` / `authApi` methods. Superseded by the Local development and Backend contract sections above.

Project-level instructions for AI assistants remain in [CLAUDE.md](CLAUDE.md) and [AGENTS.md](AGENTS.md).
