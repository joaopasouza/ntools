# Project Research Summary

**Project:** ntools — Agent Platform Frontend
**Domain:** Developer-facing AI agent creation platform (YAML editor + MCP + playground + templates)
**Researched:** 2026-07-17
**Confidence:** HIGH

## Executive Summary

ntools is a developer-facing prototype for creating and operating conversational AI agents. The recommended approach is a Next.js 15 App Router shell with four independently routable areas (agent editor, MCP server management, playground, template catalog) sharing a persistent sidebar layout via a `(dashboard)` route group. All data is mocked — the goal is to validate UX flows before any backend exists. Research cross-validated against LangSmith, AgentOps, Dify, Flowise, Botpress, and OpenAI Assistants Playground confirms a clear set of table-stakes features; missing any of them causes immediate credibility loss with the technical audience.

The biggest architectural risk is state crossing route boundaries. React Context resets on navigation; Zustand must be wired up before any feature page is built. The second biggest risk is mock data inconsistency: if the agent shown in the editor differs from the one in the playground, stakeholders dismiss the prototype as fake. Both risks are Phase 1 concerns, not afterthoughts.

The prototype should be built in five phases: foundation first (shell + Zustand + mock data), then agent editor (the "wow" moment), then playground (closes the create→test loop), then MCP management (gives tools their meaning), then templates (lowest-friction demo entry point). This order mirrors user mental model and maximizes demo impact at each step.

## Key Findings

### Recommended Stack

Next.js 15 with App Router, React 19, TypeScript 5, and Tailwind CSS 4 (CSS-first config, no `tailwind.config.js`) form the non-negotiable foundation. Component system is shadcn/ui — components are copied into the project so there is no version lock and no conflict with Tailwind. The code editor is CodeMirror 6 via `@uiw/react-codemirror` (not Monaco): ~300KB vs Monaco's 5-10MB, with equivalent UX for YAML/JSON editing at prototype scale. Global state is Zustand 5 — the only option that works correctly across App Router route boundaries. The playground chat UI uses `@assistant-ui/react` to avoid rebuilding scroll, streaming, and bubble layout from scratch. Split-pane layouts use `react-resizable-panels` v3 with `autoSaveId` for localStorage persistence.

**Core technologies:**
- Next.js 15 + App Router: file-based routing maps cleanly to 4 platform areas; Server Components reduce bundle for non-interactive pages
- shadcn/ui (CLI): accessible Radix UI primitives, Tailwind-native, full code ownership — no version lock
- CodeMirror 6 (`@uiw/react-codemirror` 4.25.x): 300KB vs Monaco's 10MB; SSR-safe with `next/dynamic ssr:false`
- Zustand 5 + `persist` middleware: cross-route state that survives navigation and page refresh
- `@assistant-ui/react`: chat thread primitives with mock runtime support — avoids custom scroll/streaming bugs
- `react-resizable-panels` v3: VS Code-style split panes, SSR-safe, `autoSaveId` for panel size persistence
- `js-yaml` 4.x: YAML parse/validate client-side, debounced 300ms for live preview
- `next-themes` 0.4.x with `forcedTheme="dark"`: anti-FOUC script, zero toggle complexity
- `tailwind-merge` v3: required for Tailwind v4 class conflict resolution (v2 does not understand v4 class names)

### Expected Features

**Must have (table stakes) — missing any causes immediate credibility loss:**
- Syntax-highlighted YAML/JSON editor (CodeMirror 6, not a plain textarea)
- Inline parse error feedback — silent-fail editor looks broken to any developer
- Live preview of agent config (name, model, system prompt excerpt, tool count)
- Agent dashboard with cards showing status badges (Draft/Active/Error)
- Sidebar navigation between all 4 areas with active state
- MCP server list with connection status indicators (Connected/Error/Offline/Connecting)
- MCP tool inspection — expandable panel per server showing tool name, description, parameter list
- Connect MCP server to agent — modal/drawer with agent picker
- Playground chat interface (user/agent bubbles, send input, clear conversation)
- Execution trace panel — tool calls, latency, token counts per step
- Template catalog with domain tags and "Use Template" CTA
- Create agent from template — writes YAML into editor and navigates to editor
- Save / publish agent (updates mock store, changes status to Active)

**Should have (differentiators — include at least 2-3):**
- Split-pane YAML editor + rendered live preview (nobody in the surveyed landscape offers YAML-with-live-preview for this audience)
- Mock response streaming, character-by-character (makes playground feel like real product)
- Execution trace with progressive reveal — trace steps appear one-by-one as mock response runs
- Template YAML preview before creating — no surveyed platform exposes this
- Tool schema viewer formatted as table (Parameter / Type / Required / Description) — more useful than raw JSON
- Domain-coherent mock data narrative — 3-4 named agents (Support, Sales, HR, Finance) that appear consistently across all 4 areas

**Defer to v2+ (explicit anti-features for this prototype):**
- Drag-and-drop visual flow builder — different product paradigm, weeks of work, contradicts YAML-first design
- Login / authentication
- Historical analytics / token usage dashboards
- Multi-agent orchestration
- RAG / knowledge base / document upload
- Version history / agent changelog
- A/B prompt testing, side-by-side model comparison
- Billing, RBAC, team management, real-time collaboration
- Deploy agent to production (webhook/embed/API key)

### Architecture Approach

Single persistent shell layout (`(dashboard)/layout.tsx` with sidebar + main content area) wraps four independently routable areas. Mock data is seeded into Zustand stores once at app startup via a `MockDataBootstrap` client component in the dashboard layout — no API calls, no loaders, no prop drilling. The agent editor and playground each use `react-resizable-panels` for split-pane layout. `"use client"` boundaries are pushed as low as possible: page files remain Server Components; only the editor panel, chat composer, and interactive controls become Client Components.

**Major components:**
1. `(dashboard)/layout.tsx` — DashboardShell: AppSidebar + main content slot; never unmounts; holds `SidebarProvider` + `MockDataBootstrap`
2. `agents/[id]/layout.tsx` — AgentContext: loads agent once, provides to editor and playground sub-routes
3. `AgentEditorPage` — ResizablePanelGroup with EditorPanel (CodeMirror) + PreviewPanel (live AgentPreviewCard)
4. `PlaygroundPage` — ResizablePanelGroup with ChatPanel (`@assistant-ui/react`) + TracePanel (progressive reveal)
5. `McpCatalogPage` / `McpServerDetailPage` — server list with status badges + ToolList with schema accordion + AgentConnectModal
6. `TemplateCatalogPage` / `TemplateDetailPage` — grid with domain tags, YAML preview in drawer, create-from action
7. Zustand stores: `useAgentStore`, `usePlaygroundStore`, `useMcpStore` — three focused stores, never one giant store
8. `lib/mock/` — single source of truth: `agents.ts`, `mcp-servers.ts`, `templates.ts`, `traces.ts`, `conversations.ts`

### Critical Pitfalls

1. **Global state not crossing route boundaries** — install Zustand with `persist` middleware in Phase 1, before any feature page; never use React Context for cross-route state
2. **Mock data inconsistency across pages** — create `lib/mock/` with a coherent narrative (3-4 named agents) in Phase 1 before any component is built; no mock data in component files
3. **CodeMirror SSR crash** — always load with `next/dynamic ssr:false`; wrap in explicit-height container or editor renders at 0px
4. **Dark mode FOUC** — add `className="dark"` directly to `<html>` in root `layout.tsx` with `suppressHydrationWarning` in Phase 1
5. **YAML/JSON editor with no validation feedback** — parse on every change (debounced 300ms) with `js-yaml`, show inline error banner, hold last valid `parsedConfig` so preview does not flash empty on typo

**Moderate pitfalls (phase-specific):**
- Phase 2: Two-way sync between form fields and YAML — treat Zustand store as single source of truth, never bind form fields directly to YAML string
- Phase 3: MCP server list with no status states — design all status variants upfront; include at least one erroring server in mock data
- Phase 4: Playground with no simulated latency — add 1.5-3s artificial delay, typing indicator, character-by-character streaming, progressive trace reveal
- Phase 5: Placeholder template names — write realistic domain templates in `lib/mock/` from the start
- All phases: `"use client"` boundary placed too high; dynamic Tailwind class interpolation (purged in production); array index as React `key`

## Implications for Roadmap

Based on combined research, the suggested phase structure is:

### Phase 1: Foundation
**Rationale:** Everything else depends on this. State loss across routes and mock data inconsistency are the two most destructive pitfalls — both must be solved before the first feature page exists.
**Delivers:** App shell with sidebar navigation, root layout with dark mode (no FOUC), Zustand stores initialized, `lib/mock/` with coherent narrative data, semantic Tailwind color tokens, custom scrollbar styles, `"use client"` boundary pattern established.
**Addresses:** Sidebar navigation (table stakes), agent dashboard skeleton
**Avoids:** C-2 (state loss), C-4 (mock inconsistency), C-5 (FOUC), M-7 (hardcoded colors)

### Phase 2: Agent Editor
**Rationale:** Most visually impressive feature — CodeMirror + live preview produces the "wow" moment that anchors the entire prototype. Must come before playground because the story breaks if you test an agent before showing how it is created.
**Delivers:** YAML/JSON editor with syntax highlighting, inline parse error feedback, live preview card, mode toggle (YAML/JSON) with round-trip conversion, save/publish actions, dirty indicator.
**Uses:** `@uiw/react-codemirror`, `js-yaml`, `react-resizable-panels`, Zustand `useAgentStore`
**Avoids:** C-1 (SSR crash), C-3 (no validation feedback), M-1 (two-way sync bug), M-5 (editor height collapse)

### Phase 3: Playground
**Rationale:** Closes the "create → test" loop. Makes the prototype feel like a real tool. Trace panel is table-stakes for the developer audience (everyone has used LangSmith or AgentOps).
**Delivers:** Chat interface with `@assistant-ui/react`, simulated latency + character streaming, typing indicator, execution trace panel with progressive reveal, metrics tab (tokens, latency, cost estimate).
**Uses:** `@assistant-ui/react`, Zustand `usePlaygroundStore`, `react-resizable-panels`
**Avoids:** M-3 (no simulated latency), trace not correlated with conversation

### Phase 4: MCP Server Management
**Rationale:** Adds depth to the agent story — "here are the tools your agent has." Depends on the agent concept being established (Phase 2). Templates reference MCP tools, so MCP must exist before templates or the demo falls apart.
**Delivers:** Server catalog with status badges, server detail page with tool inspection (schema table), connect-to-agent modal, add custom server form, empty states for all lists.
**Uses:** Zustand `useMcpStore`, shadcn Dialog/Sheet, mock MCP data with all status variants
**Avoids:** M-4 (no status states), M-8 (missing empty states)

### Phase 5: Concierge Templates
**Rationale:** Lowest-friction demo entry point — "click a template and you get an agent instantly." Best saved for last because it depends on the full agent creation flow being understood. Templates reference MCP tools so Phase 4 must be complete.
**Delivers:** Template catalog grid with domain tag filter, template detail with YAML preview (read-only CodeMirror), create-from-template action that pre-populates editor and navigates.
**Uses:** Zustand `useAgentStore.createAgentFromTemplate`, `lib/mock/templates.ts`, read-only CodeMirror pane
**Avoids:** M-2 (placeholder template names), no preview before creating

### Phase Ordering Rationale

- Foundation before everything: Zustand and `lib/mock/` are dependencies of all 4 feature areas. Building any feature before these exist means rework.
- Editor before playground: The demo narrative ("create agent → test it") requires the editor to be understood first.
- MCP before templates: Templates reference MCP tool names. Showing a template that says "uses Jira + Confluence" before MCP management exists breaks the demo story.
- Templates last: Best positioned as the demo's finale — the audience already understands agents and tools, so one click to a pre-built agent lands with maximum impact.

### Research Flags

Phases with well-documented patterns (skip `--research-phase`):
- **Phase 1:** Standard Next.js App Router shell + Zustand setup; patterns are fully documented in official docs
- **Phase 2:** CodeMirror 6 + `js-yaml` integration is well-documented; `react-resizable-panels` has stable API
- **Phase 3:** `@assistant-ui/react` mock runtime is documented; streaming simulation is a `setInterval` pattern
- **Phase 4:** shadcn Dialog/Sheet + Zustand are standard; no novel integration required
- **Phase 5:** Read-only CodeMirror pane + Zustand action is a combination of Phase 2 patterns

Phases that may benefit from targeted research during planning:
- **Phase 3:** Verify `@assistant-ui/react` current version and mock runtime API before implementation (confidence: MEDIUM-HIGH)
- **Phase 2:** Confirm `@uiw/react-codemirror` v4.25.x + `@codemirror/lang-yaml` compatibility before wiring up the editor

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Cross-validated against official docs and npm data as of July 2026; Tailwind v4 + shadcn v4 CLI confirmed |
| Features | HIGH | Benchmarked against 7 production platforms (LangSmith, AgentOps, Dify, Flowise, Botpress, Voiceflow, OpenAI Assistants) |
| Architecture | HIGH | Next.js App Router patterns from official docs; MEDIUM for exact state shapes (derived from comparable tools) |
| Pitfalls | HIGH | Established Next.js/Tailwind community patterns; CodeMirror SSR issues are well-documented |

**Overall confidence:** HIGH

### Gaps to Address

- `@assistant-ui/react` mock runtime API: exact API surface should be verified against current npm version before Phase 3 planning
- Split-pane drag handle styling with Tailwind v4 tokens: validate early in Phase 2 to avoid visual inconsistency
- Tailwind v4 `@theme` token consumption in shadcn/ui components: CSS custom properties from `@theme` should be verified to work with shadcn's `cn()` pattern in Phase 1

## Sources

### Primary (HIGH confidence)
- [Next.js App Router official docs](https://nextjs.org/docs/app) — layouts, route groups, Server/Client Components
- [shadcn/ui Changelog March 2026 CLI v4](https://ui.shadcn.com/docs/changelog/2026-03-cli-v4) — Tailwind v4 support confirmed
- [Zustand with Next.js App Router](https://zustand.docs.pmnd.rs/learn/guides/nextjs) — official guidance
- [@uiw/react-codemirror npm](https://www.npmjs.com/package/@uiw/react-codemirror) — v4.25.x active May 2026
- [react-resizable-panels](https://react-resizable-panels.vercel.app/) — v3.x SSR-safe confirmed

### Secondary (MEDIUM confidence)
- [CodeMirror vs Monaco — pkgpulse 2026](https://www.pkgpulse.com/guides/monaco-editor-vs-codemirror-6-vs-sandpack-in-browser-2026) — bundle size comparison
- LangSmith, AgentOps, Dify, Flowise, Botpress, Voiceflow — feature benchmarking
- [assistant-ui](https://www.assistant-ui.com/) — mock runtime confirmed, exact API version needs pre-Phase-3 check

---
*Research completed: 2026-07-17*
*Ready for roadmap: yes*
