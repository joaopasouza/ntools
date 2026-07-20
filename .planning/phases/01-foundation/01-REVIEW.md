---
phase: 01-foundation
reviewed: 2026-07-17T22:52:50Z
depth: standard
files_reviewed: 31
files_reviewed_list:
  - src/__tests__/agent-card.test.tsx
  - src/__tests__/agent-grid.test.tsx
  - src/__tests__/app-sidebar.test.tsx
  - src/__tests__/mock-agents.test.ts
  - src/__tests__/setup.ts
  - src/__tests__/use-agent-store.test.ts
  - src/app/(platform)/agents/page.tsx
  - src/app/(platform)/concierge/page.tsx
  - src/app/(platform)/layout.tsx
  - src/app/(platform)/mcp/page.tsx
  - src/app/(platform)/page.tsx
  - src/app/(platform)/playground/page.tsx
  - src/app/globals.css
  - src/app/layout.tsx
  - src/components/dashboard/agent-card.tsx
  - src/components/dashboard/agent-grid.tsx
  - src/components/dashboard/mock-data-bootstrap.tsx
  - src/components/layout/app-sidebar.tsx
  - src/components/ui/badge.tsx
  - src/components/ui/button.tsx
  - src/components/ui/card.tsx
  - src/components/ui/scroll-area.tsx
  - src/components/ui/separator.tsx
  - src/components/ui/sidebar.tsx
  - src/components/ui/tooltip.tsx
  - src/lib/mock/agents.ts
  - src/lib/mock/index.ts
  - src/lib/utils.ts
  - src/stores/use-agent-store.ts
  - src/stores/use-mcp-store.ts
  - src/stores/use-playground-store.ts
  - src/types/agent.ts
findings:
  critical: 2
  warning: 4
  info: 3
  total: 9
status: issues_found
---

# Phase 01: Code Review Report

**Reviewed:** 2026-07-17T22:52:50Z
**Depth:** standard
**Files Reviewed:** 31
**Status:** issues_found

## Summary

Phase 01 establishes the shell layout, agent store, mock data, dashboard grid, and test suite. The foundation is structurally sound — TypeScript types are clean, the Zustand persist store is wired correctly, and the test coverage for the store and mock data contracts is solid.

Two blockers require fixes before the phase ships: (1) every sidebar link uses a native `<a>` tag instead of Next.js `<Link>`, defeating client-side navigation entirely; and (2) `PlatformLayout` nests a `<main>` element inside `SidebarInset`, which already renders `<main>` — producing invalid HTML with nested landmarks.

Four warnings surface latent bugs and accessibility gaps: the `AgentCard` carries interactive styling with no interactive semantics; `MockDataBootstrap` is re-seed-prone when agent count returns to zero; the agent store has no persist version/migration; and the sidebar active-state detection uses exact string equality that silently breaks on any nested route.

---

## Critical Issues

### CR-01: Native `<a>` tag used instead of Next.js `<Link>` — full-page reload on every navigation

**File:** `src/components/layout/app-sidebar.tsx:55`

**Issue:** Every nav item renders `<a href={item.href}>` via the Base UI `render` prop. In Next.js App Router, a native `<a>` bypasses the client-side router entirely: each click triggers a full browser navigation, discarding the React component tree, losing all non-persisted state, and preventing route prefetching. `next/link` is not imported anywhere in the codebase — confirmed by a full-repo grep. The prototype's stated goal is a "navigable" SPA-style interface; full reloads on every sidebar tap directly contradict that goal.

**Fix:** Import `Link` from `next/link` and pass it as the render target:

```tsx
import Link from 'next/link'

// inside the map:
<SidebarMenuButton
  render={
    <Link href={item.href} aria-current={isActive ? 'page' : undefined} />
  }
  isActive={isActive}
  ...
>
```

`Link` from `next/link` is a valid render target for Base UI's `useRender` prop — it renders as an `<a>` in the DOM but routes client-side.

---

### CR-02: Nested `<main>` elements — invalid HTML landmark structure

**File:** `src/app/(platform)/layout.tsx:13`

**Issue:** `SidebarInset` (defined in `src/components/ui/sidebar.tsx:293`) renders a `<main>` element. `PlatformLayout` then passes `<main className="flex-1 overflow-y-auto h-screen">` as a child of `SidebarInset`, nesting one `<main>` inside another. The HTML spec and ARIA spec both require exactly one `<main>` landmark per page. Nested `<main>` elements confuse screen readers, fail automated accessibility audits, and indicate a structural misunderstanding of `SidebarInset`'s role.

**Fix:** Replace the inner `<main>` with a plain `<div>`:

```tsx
// src/app/(platform)/layout.tsx
export default function PlatformLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        {/* SidebarInset already renders <main>; use a plain div here */}
        <div className="flex-1 overflow-y-auto h-screen">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  )
}
```

---

## Warnings

### WR-01: `AgentCard` has interactive styling but zero interactive semantics

**File:** `src/components/dashboard/agent-card.tsx:29`

**Issue:** The `Card` receives `cursor-pointer`, `hover:border-blue-500/40`, and `focus-visible:ring-2 focus-visible:ring-blue-500` classes. These communicate interactivity to both sighted users and keyboards. However, the rendered element is a plain `<div>` with no `onClick`, no `tabIndex`, no `role`, and no `onKeyDown`. Keyboard users cannot reach the card at all. The `focus-visible` ring will never trigger because `<div>` is not in the tab order. The hover is purely cosmetic with no consequence.

**Fix:** Either (a) make the card genuinely interactive for Phase 2 navigation — add `tabIndex={0}`, `role="button"`, `onClick`, and `onKeyDown` handling — or (b) remove the interactive CSS classes until a click handler exists:

```tsx
// Option B — strip deceptive styles until Phase 2 wires the click:
<Card className="bg-card border border-border rounded-lg p-6 transition-colors duration-150">
```

---

### WR-02: `MockDataBootstrap` re-seeds mock data if `agents.length` ever returns to zero

**File:** `src/components/dashboard/mock-data-bootstrap.tsx:11-15`

**Issue:** The `useEffect` depends on `agents.length`. The guard `if (agents.length === 0) { setAgents(mockAgents) }` is correct for the initial load but will re-fire in any future scenario where the agent list is emptied — for example, when Phase 2 adds a "delete all" action or a store reset. Because `mockAgents` replaces whatever was in the store, user-created agents would be silently overwritten with mock data after deletion. The dependency should not be `agents.length` but rather a one-shot initialization flag.

**Fix:** Use a dedicated `initialized` flag instead of relying on length:

```tsx
export function MockDataBootstrap() {
  const setAgents = useAgentStore((s) => s.setAgents)
  const agents = useAgentStore((s) => s.agents)
  const initialized = useAgentStore((s) => s.initialized) // add to store
  const setInitialized = useAgentStore((s) => s.setInitialized)

  useEffect(() => {
    if (!initialized && agents.length === 0) {
      setAgents(mockAgents)
      setInitialized(true)
    }
  }, [initialized, agents.length, setAgents, setInitialized])

  return null
}
```

Alternatively, check that `agents.length === 0` only once and never re-trigger by restructuring the store seeding as a store action rather than a component side effect.

---

### WR-03: Zustand `persist` store has no `version` or `migrate` — schema changes will silently corrupt state

**File:** `src/stores/use-agent-store.ts:13-23`

**Issue:** The persist middleware is configured with only `{ name: 'ntools-agent-store' }`. No `version` field is set (defaults to `0`). When Phase 2 or later phases add, remove, or rename fields in `AgentState` or the `Agent` type, old localStorage data will be hydrated as-is into the new shape with no error and no migration. A user returning after a schema change will get silently malformed state — missing fields will be `undefined` where the TypeScript type declares them as required.

**Fix:** Add a version number and a stub `migrate` function from the start:

```ts
export const useAgentStore = create<AgentState>()(
  persist(
    (set) => ({ ... }),
    {
      name: 'ntools-agent-store',
      version: 1,
      migrate: (persistedState, fromVersion) => {
        // v0 → v1: no-op for initial release; add cases as schema evolves
        return persistedState as AgentState
      },
    }
  )
)
```

---

### WR-04: Sidebar active-state detection breaks silently on nested routes

**File:** `src/components/layout/app-sidebar.tsx:50`

**Issue:** `const isActive = pathname === item.href` uses strict equality. This means that for any nested route under a nav item — for example `/agents/new`, `/agents/agent-001`, or `/playground/session-123` — the parent nav item will NOT be highlighted as active. The sidebar will appear to show no active item, misleading users about their location in the app. Phase 2 (Agent Editor) will immediately expose this bug when it introduces sub-routes under `/agents`.

**Fix:** Use a `startsWith` match for non-root routes and preserve exact match for the root:

```ts
const isActive =
  item.href === '/'
    ? pathname === '/'
    : pathname === item.href || pathname.startsWith(`${item.href}/`)
```

---

## Info

### IN-01: "Create Agent" buttons across two locations have no `onClick` handler

**Files:** `src/app/(platform)/page.tsx:13`, `src/components/dashboard/agent-grid.tsx:17`

**Issue:** Both `<Button>` instances labeled "Create Agent" render without any `onClick`. They appear functional to users but do nothing when clicked. As Phase 1 stubs this is expected, but a `disabled` prop or a placeholder `onClick` that shows a toast ("Coming in Phase 2") would better communicate intent in a navigable prototype.

**Fix:** Add a disabled state until the handler is implemented, or wire a stub action:

```tsx
<Button disabled className="bg-blue-500/50 text-white cursor-not-allowed">
  <Plus size={16} aria-hidden="true" />
  Create Agent
</Button>
```

---

### IN-02: `CardTitle` renders as `<div>`, not a heading element

**File:** `src/components/ui/card.tsx:36-46`

**Issue:** `CardTitle` renders a `<div>` with visual heading styling (`font-medium`, `font-heading`). Any consumer using `CardTitle` expecting heading landmark semantics (e.g., for screen reader navigation by heading level) will get a plain div. `AgentCard` correctly sidesteps this by using `<h2>` directly, but this is a footgun in the shared component.

**Fix:** Change `CardTitle` to render a `<div role="heading" aria-level={2}>` or accept a `as` prop, or document clearly that it carries no heading semantics.

---

### IN-03: `font-heading` utility in `CardTitle` may not resolve

**File:** `src/components/ui/card.tsx:41`

**Issue:** `font-heading` is a Tailwind utility that requires a `--font-heading` CSS variable or a `fontFamily.heading` entry in Tailwind configuration. Neither is defined in `globals.css` (which defines `--font-sans` and `--font-mono`) nor in the `@theme inline` block. If the class silently goes unresolved, text falls back to the body font with no visual error — the bug is invisible during development.

**Fix:** Either define the token in `globals.css`:
```css
@theme inline {
  --font-heading: var(--font-geist-sans); /* or a distinct heading font */
}
```
Or remove `font-heading` from `CardTitle` and rely on `font-medium` alone.

---

_Reviewed: 2026-07-17T22:52:50Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
