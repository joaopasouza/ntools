---
phase: 02-agent-editor
plan: 04
subsystem: ui

tags: [zustand, next-link, next-navigation, agent-card, agents-list, empty-state]

# Dependency graph
requires:
  - phase: 02-agent-editor
    plan: 01
    provides: createDraftAgent + addAgent (store action) — consumed by New Agent flow
  - phase: 01-foundation
    provides: AgentCard, useAgentStore, Agent type, shadcn/ui components

provides:
  - AgentsList client component (src/components/agents/agents-list.tsx)
  - /agents page rewritten to render AgentsList (src/app/(platform)/agents/page.tsx)
  - Text-only Edit link on AgentCard routing to /agents/[id]/edit (src/components/dashboard/agent-card.tsx)

affects:
  - /agents route — now functional list page (was stub)
  - AgentCard — gains Edit link used everywhere the card is rendered
  - Dashboard grid page still uses AgentCard (now with Edit links)

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Base UI render prop pattern for Button-as-Link: <Button render={<Link href=... />}>Text</Button> (no asChild, shadcn v4)"
    - "selector form for Zustand in client components: useAgentStore((s) => s.agents)"
    - "vi.mock('next/navigation') with push spy for components using useRouter in tests"
    - "crypto.randomUUID() for client-generated draft IDs (T-02-05 — collision-resistant, no Math.random)"

key-files:
  created:
    - src/components/agents/agents-list.tsx
    - src/__tests__/agents-list.test.tsx
  modified:
    - src/components/dashboard/agent-card.tsx
    - src/app/(platform)/agents/page.tsx

key-decisions:
  - "AgentCard Edit link uses Button render prop (Base UI) not asChild (Radix) — consistent with shadcn v4 pattern already established in Phase 01-03 and 02-02"
  - "AgentsList reads addAgent via selector (not getState()) — keeps component reactive to store updates"
  - "/agents page stays a Server Component thin wrapper — AgentsList is the only client boundary"

patterns-established:
  - "agents-list.tsx: double New Agent button pattern — one in header always visible, one in empty state CTA"
  - "crypto.randomUUID() in handleNewAgent — native API, no polyfill, no import needed"

requirements-completed: [EDITOR-01, EDITOR-05]

# Metrics
duration: ~8min
completed: 2026-07-18
---

# Phase 02 Plan 04: Agent Editor Entry Points Summary

**Edit link on every AgentCard + AgentsList with New Agent flow (crypto.randomUUID → addAgent → router.push) + empty state — completes the create→edit loop started in Plans 01–02**

## Performance

- **Duration:** ~8 min
- **Started:** 2026-07-18T01:35:00Z
- **Completed:** 2026-07-18T01:43:00Z
- **Tasks:** 2 auto
- **Files created:** 2 (agents-list.tsx, agents-list.test.tsx)
- **Files modified:** 2 (agent-card.tsx, agents/page.tsx)

## Accomplishments

- D-05: Every AgentCard now exposes a text-only "Edit" `next/link` pointing to `/agents/[id]/edit` — no icon, no `aria-hidden`, existing accessibility test stays green
- D-06: "+ New Agent" button creates a draft agent via `addAgent(createDraftAgent(crypto.randomUUID()))` and navigates immediately to its editor
- Empty state with exact UI-SPEC copy: "No agents yet" / "Create your first agent to get started." / "+ New Agent" CTA
- 59/59 tests green across 9 test files; `npx tsc --noEmit` clean

## Task Commits

1. **Task 1: Add Edit link to AgentCard** — `27136a0` (feat)
2. **Task 2: AgentsList + /agents page rewrite + tests** — `8515198` (feat)

## Files Created/Modified

- `src/components/dashboard/agent-card.tsx` — +Link import, +Button import; Edit button via Base UI render prop (`<Button render={<Link href={/agents/[id]/edit} />} variant="ghost" size="sm">Edit</Button>`)
- `src/components/agents/agents-list.tsx` — new client component; useAgentStore selectors; handleNewAgent; responsive grid; empty state
- `src/app/(platform)/agents/page.tsx` — thin Server Component wrapper rendering AgentsList (replaced stub "Agent Editor" heading)
- `src/__tests__/agents-list.test.tsx` — 3 behavior tests: Edit link href, empty-state heading, empty-state copy; vi.mock('next/navigation') with push spy

## Decisions Made

- **Button render prop for Edit link:** The `asChild` pattern specified in the plan is a Radix UI concept; shadcn v4 uses Base UI which requires `render={<Link>}`. This was already known from Phase 01-03 (SidebarMenuButton) and Phase 02-02 (back button). Applied consistently here.

- **addAgent via selector not getState():** `const addAgent = useAgentStore((s) => s.addAgent)` rather than `useAgentStore.getState().addAgent` in the click handler. The selector form is the idiomatic Zustand pattern and keeps the component subscribed to the correct action reference.

## Deviations from Plan

None — plan executed exactly as written. The render-prop-vs-asChild pattern was anticipated from prior phases and applied directly without requiring a deviation fix.

## Known Stubs

None. All components are fully implemented:
- AgentCard Edit link routes to `/agents/[id]/edit` (Plan 02 created that route)
- AgentsList `handleNewAgent` creates a real draft agent in the persisted Zustand store
- Empty state matches the exact UI-SPEC copy

## Threat Flags

No new security surface beyond the plan's threat_model:
- T-02-05 (id generation): `crypto.randomUUID()` confirmed via grep — no `Math.random` in agents-list.tsx
- T-02-03 (addAgent → localStorage): accepted in threat register; prototype mock state only
- T-02-02 (AgentCard field rendering): AgentCard still uses pure JSX text, no `dangerouslySetInnerHTML`

## User Setup Required

None.

## Next Phase Readiness

- Plan 02-03 can proceed independently — it extends `AgentEditorClient` (not agents-list)
- After Plan 02-03: the full create→edit→publish loop is complete
- Phase 03 (playground) can reach the editor via Edit links on the agents list

## Self-Check: PASSED

| Check | Result |
|-------|--------|
| agents-list.tsx exists | FOUND |
| agents/page.tsx exists | FOUND |
| agents-list.test.tsx exists | FOUND |
| 02-04-SUMMARY.md exists | FOUND |
| Task commit 27136a0 | VERIFIED |
| Task commit 8515198 | VERIFIED |
| Metadata commit 6d586c5 | VERIFIED |
