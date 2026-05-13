@AGENTS.md

# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # start dev server (Turbopack, localhost:3000)
npm run build    # production build (also uses Turbopack by default)
npm run start    # serve production build
npm run lint     # run ESLint directly (note: next lint is removed in v16)
```

No test framework is configured yet.

## Stack

- **Next.js 16.2.6** with **React 19.2.4** — App Router only
- **TypeScript** (strict mode, `@/*` path alias maps to repo root)
- **Tailwind CSS v4** via `@tailwindcss/postcss`
- Fonts: Geist Sans + Geist Mono loaded via `next/font/google`

## Architecture

This is a fresh Create Next App scaffold using the App Router. The only routes so far are:

- [app/layout.tsx](app/layout.tsx) — root layout: sets fonts, metadata, full-height flex body
- [app/page.tsx](app/page.tsx) — home page (placeholder content)
- [app/globals.css](app/globals.css) — global styles
- [app/api/](app/api/) — empty; add Route Handlers here as `app/api/<name>/route.ts`

## Next.js 16 breaking changes to know

This version differs significantly from what most training data covers. Always read `node_modules/next/dist/docs/` before writing code. Key changes:

- **`middleware` → `proxy`**: The `middleware.ts` file and export are deprecated. Use `proxy.ts` with a named `proxy` export instead. The `edge` runtime is NOT supported in proxy files.
- **`next lint` removed**: Use `eslint` CLI directly (`npm run lint`). `next build` no longer runs linting.
- **Turbopack is the default**: Both `next dev` and `next build` use Turbopack. Webpack configs won't apply unless you explicitly use `--no-turbo`.
- **`serverRuntimeConfig`/`publicRuntimeConfig` removed**: Use `process.env` directly; prefix client-accessible vars with `NEXT_PUBLIC_`.
- **`revalidateTag` requires a second argument**: Pass a `cacheLife` profile as the second arg.
- **`cacheLife`/`cacheTag` stable**: Import from `next/cache` without the `unstable_` prefix.
- **AMP removed**: All AMP APIs and `next/amp` are gone.
- **`experimental.dynamicIO` renamed** to `cacheComponents` (top-level config, not under `experimental`).
- **`unstable_rootParams` removed**: No replacement yet.
