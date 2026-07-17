# Walking Skeleton — ntools Agent Platform Frontend

**Phase:** 1
**Generated:** 2026-07-17

## Capability Proven End-to-End

> A technical developer opens the running ntools dev server and lands on a dark-mode dashboard that lists mock agents, then navigates to any of the four platform areas via a persistent sidebar that highlights the active route — with no flash of white on first load or hard refresh.

This single capability exercises the full frontend stack: project scaffold + build (Turbopack), routing (App Router route group), UI (shadcn sidebar + cards), client state (Zustand persist), and mock data layer — all rendered dark-mode-first.

## Architectural Decisions

| Decision | Choice | Rationale |
|---|---|---|
| Framework | Next.js 15 App Router, Turbopack dev server | Locked stack (CLAUDE.md). App Router file-based routing maps cleanly to the 4 platform areas. Pinned via `create-next-app@15` because `@latest` now installs Next 16 (D-01, D-03). |
| Styling | Tailwind CSS v4, CSS-first `@theme inline` | Locked. No `tailwind.config.js`. `@theme inline` (not `@theme`) keeps design tokens overridable at runtime so dark-mode class strategy works. |
| Component system | shadcn/ui — New York style, Zinc base color | Locked. Components copied into repo (no version lock). New York = compact dev-tool aesthetic matching "UI densa" (D-06, D-07). |
| Dark mode | next-themes `forcedTheme="dark"` + `suppressHydrationWarning` on `<html>` + `disableTransitionOnChange` | Injects blocking anti-FOUC script before paint. `suppressHydrationWarning` must be on `<html>`, not `<body>` (SHELL-03, D-09). |
| Client state | Zustand 5 + `zustand/middleware` persist; three focused stores | Survives route navigation (React Context would reset). Persisted to localStorage. Never one giant store (D-08, D-11). |
| Mock data | `src/lib/mock/` single source of truth, seeded via `MockDataBootstrap` client component | No backend. Same agent objects render identically on every route (D-10). |
| Linter / formatter | Biome 2.x (replaces ESLint + Prettier) | Locked. Single-flag setup via `create-next-app --biome` (`--no-eslint` does not exist in Next 15.x) (D-02). |
| Test runner | Vitest + React Testing Library, jsdom env | Standard for Next.js 15 App Router in 2026. Covers client components + stores; FOUC verified manually. |
| Routing / shell | `(platform)` route group wraps the dashboard + all 4 areas with one shared sidebar `layout.tsx` | Single shared shell; Phase 2+ overrides via nested layouts only when needed (D-05). Route groups do not add URL segments, so the dashboard lives at `/` inside the shell. |
| Directory layout | `src/{app,components,lib,stores,types}` with import alias `@/` | `create-next-app --src-dir --import-alias "@/*"` (D-03). |

## Stack Touched in Phase 1

- [x] Project scaffold (Next.js 15, Biome, Turbopack, Vitest)
- [x] Routing — real routes: `/` (dashboard) plus `/agents`, `/playground`, `/mcp`, `/concierge`
- [x] UI — interactive persistent sidebar with active-route highlight; agent cards
- [x] Data — `src/lib/mock/agents.ts` wired through `useAgentStore` to the dashboard grid
- [x] Deployment — running on dev with `npm run dev` (localhost:3000)

## Out of Scope (Deferred to Later Slices)

- CodeMirror 6 YAML/JSON editor and live preview — Phase 2 (deferred per CONTEXT.md).
- Agent create/edit/delete write flows — dashboard is read-only in Phase 1; "Create Agent" button is a non-functional CTA.
- Collapsible sidebar — fixed width only in Phase 1; collapse deferred to v2 (UI-SPEC).
- shadcn Avatar, Dialog, Sheet, Dropdown — explicitly not installed in Phase 1 (UI-SPEC).
- Real backend, LLM APIs, authentication, sessions — out of scope for the prototype (REQUIREMENTS.md).
- Playground chat, MCP catalog, Concierge templates — Phases 3/4/5; their routes are titled stubs only.

## Subsequent Slice Plan

Each later phase adds one vertical slice on top of this skeleton without altering its architectural decisions:

- **Phase 2 — Agent Editor:** CodeMirror 6 YAML/JSON editing, live preview card, YAML↔JSON round-trip, save/publish to `useAgentStore`, dirty flag.
- **Phase 3 — Playground:** Simulated streaming chat, trace panel revealing progressively, token/cost metrics, clear-session — backed by `usePlaygroundStore`.
- **Phase 4 — MCP Server Management:** Server catalog with status badges, tool inspection table, add custom server, connect server to agent — backed by `useMcpStore`.
- **Phase 5 — Concierge Templates:** Template catalog with domain filter, read-only YAML preview, create-from-template that pre-populates the editor.
