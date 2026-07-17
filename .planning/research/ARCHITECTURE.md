# Architecture Patterns

**Domain:** AI agent platform frontend prototype — developer-facing, dark-mode, 4-area SPA shell
**Researched:** 2026-07-17
**Confidence:** HIGH for route/component structure (well-documented Next.js patterns); MEDIUM for state shape (derived from comparable tools — Dify, Flowise, LangSmith — plus library API contracts)

---

## Recommended Architecture

A single persistent shell layout (sidebar + top bar) wrapping four independently routable areas. Each area owns its own nested layout and resizable panel groups. Global mock data is seeded into Zustand stores at app startup — no API calls, no loaders.

```
AppShell (root layout.tsx)
└── ThemeProvider + MockDataBootstrap
    └── (dashboard) layout.tsx  ← sidebar lives here, never unmounts
        ├── /                   ← agents overview / dashboard home
        ├── /agents/[id]        ← agent editor (YAML/JSON + live preview)
        ├── /agents/[id]/playground  ← chat + trace
        ├── /mcp                ← MCP server catalog
        ├── /mcp/[id]           ← MCP server detail (tools inspector)
        └── /templates          ← concierge template catalog
            └── /templates/[id] ← template detail / create-from
```

---

## Recommended Next.js App Router Route Structure

```
app/
├── layout.tsx                        # Root: ThemeProvider, global CSS, font
├── globals.css
│
└── (dashboard)/                      # Route group — shared sidebar shell, no URL segment
    ├── layout.tsx                    # DashboardShell: sidebar + <main> content area
    ├── page.tsx                      # /  → Agent list / overview cards
    │
    ├── agents/
    │   ├── page.tsx                  # /agents → redirect to first agent or empty state
    │   └── [id]/
    │       ├── layout.tsx            # Agent context: loads agent by id, provides AgentContext
    │       ├── page.tsx              # /agents/[id] → AgentEditorPage
    │       └── playground/
    │           └── page.tsx          # /agents/[id]/playground → PlaygroundPage
    │
    ├── mcp/
    │   ├── page.tsx                  # /mcp → McpCatalogPage (grid of server cards)
    │   └── [id]/
    │       └── page.tsx              # /mcp/[id] → McpServerDetailPage (tools inspector)
    │
    └── templates/
        ├── page.tsx                  # /templates → TemplateCatalogPage (filter by category)
        └── [id]/
            └── page.tsx              # /templates/[id] → TemplateDetailPage + create-from form
```

**Why route groups instead of flat routes:** `(dashboard)` keeps the sidebar layout shared across all four areas without polluting the URL. If a future public/auth area needs a different shell, it gets its own `(auth)` group with a different layout.

**Why `agents/[id]` has a nested layout:** The agent identity (name, model badge) appears in both the editor header and the playground header. A shared `agents/[id]/layout.tsx` loads the agent once and provides it via React context — avoids re-fetching (or re-resolving from mock) on every sub-route.

**Why `playground` is a sub-route of `agents/[id]` not a top-level route:** The playground is always testing *a specific agent*. Keeping it nested makes the URL self-documenting (`/agents/abc123/playground`) and lets the parent layout pre-populate the agent selector.

---

## Component Hierarchy

### Shell Layer

```
DashboardShell (layout.tsx)
├── AppSidebar
│   ├── SidebarLogo
│   ├── SidebarNavGroup label="Agents"
│   │   ├── NavItem → /             (icon: LayoutDashboard, "Overview")
│   │   └── NavItem → /agents/[id] (icon: Bot, active agent name, truncated)
│   ├── SidebarNavGroup label="Infrastructure"
│   │   ├── NavItem → /mcp          (icon: Server, "MCP Servers")
│   │   └── NavItem → /templates    (icon: BookTemplate, "Templates")
│   └── SidebarFooter
│       └── UserAvatar + settings stub
└── <main className="flex-1 overflow-hidden">
    {children}  ← route page content renders here
</main>
```

Use **shadcn/ui Sidebar** primitive (`sidebar.tsx` from shadcn). It handles collapsible state, keyboard navigation, and mobile sheet. Combine with `SidebarProvider` at the dashboard layout level — not root, since the landing/auth shell (future) won't need it.

### Agent Editor Page

```
AgentEditorPage
├── EditorPageHeader
│   ├── AgentNameInput (inline editable h1)
│   ├── ModelBadge (read-only in preview, editable via config)
│   ├── DirtyIndicator ("Unsaved changes")
│   └── SaveButton + TestInPlaygroundLink
│
└── ResizablePanelGroup direction="horizontal" autoSaveId="agent-editor"
    ├── ResizablePanel defaultSize={55} minSize={35}
    │   └── EditorPanel
    │       ├── EditorToolbar
    │       │   ├── ModeToggle (YAML | JSON)
    │       │   ├── FormatButton
    │       │   └── ValidationStatus (green check | red X)
    │       └── MonacoEditor  ← dynamic import, 'use client', SSR disabled
    │           language={editorMode}  ← 'yaml' or 'json'
    │           onChange={setRawContent}
    │           onMount={configureMonacoYaml}
    │
    ├── ResizableHandle withHandle
    │
    └── ResizablePanel defaultSize={45} minSize={25}
        └── PreviewPanel
            ├── PreviewTabs (Preview | Raw JSON | Diff)
            └── [tab content]
                ├── AgentPreviewCard  ← live-renders from parsedConfig
                │   ├── AgentIdentitySection (name, model, description)
                │   ├── SystemPromptSection (pre-wrap, line-clamp)
                │   └── ToolsSection
                │       └── McpToolChip × n (connected tools)
                ├── RawJsonViewer (JSON.stringify + syntax highlight)
                └── DiffViewer (saved vs current — nice-to-have)
```

### Playground Page

```
PlaygroundPage
├── PlaygroundHeader
│   ├── AgentSelector (auto-populated from URL param, changeable)
│   └── ClearConversationButton
│
└── ResizablePanelGroup direction="horizontal" autoSaveId="playground"
    ├── ResizablePanel defaultSize={65} minSize={50}
    │   └── ChatPanel
    │       ├── MessageThread (overflow-y-auto)
    │       │   ├── UserMessage
    │       │   ├── AssistantMessage
    │       │   │   └── ToolCallBadge (inline, expandable)
    │       │   └── TypingIndicator (during simulated stream)
    │       └── MessageComposer
    │           ├── Textarea (auto-grow, Shift+Enter newline)
    │           └── SendButton
    │
    ├── ResizableHandle withHandle
    │
    └── ResizablePanel defaultSize={35} minSize={25}
        └── TracePanel
            ├── TracePanelTabs (Trace | Metrics | Agent Config)
            └── [tab content]
                ├── TraceTimeline
                │   └── TraceStep × n
                │       ├── StepTypeIcon (llm | tool | retrieval)
                │       ├── StepSummary (name, duration badge)
                │       └── StepDetail (collapsible: input/output JSON)
                ├── MetricsSummary
                │   ├── TotalTokens, PromptTokens, CompletionTokens
                │   ├── TotalLatency, P50/P95 (mocked)
                │   └── EstimatedCost (mocked $/1k tokens)
                └── AgentConfigReadout (read-only view of agent config)
```

### MCP Server Detail Page

```
McpServerDetailPage
├── ServerDetailHeader
│   ├── ServerName + StatusBadge (connected | available | error)
│   ├── ServerUrl/Command (monospaced)
│   └── ConnectToAgentButton → opens AgentConnectModal
│
├── TabGroup (Tools | Prompts | Resources)
│   └── ToolsTab (default)
│       └── ToolList
│           └── ToolCard × n
│               ├── ToolName (monospaced)
│               ├── ToolDescription
│               └── ToolSchemaAccordion (input schema, JSON)
│
└── AgentConnectModal
    ├── AgentMultiSelect (checkbox list of agents)
    └── ConnectButton
```

---

## How Mock Data Should Be Organized

Keep mock data in a single `src/lib/mock/` directory. Every file exports typed arrays. No mock server, no MSW — just plain TypeScript modules imported directly into Zustand store initializers.

```
src/
└── lib/
    └── mock/
        ├── index.ts              # barrel re-export of all collections
        ├── agents.ts             # Agent[] — includes yamlConfig string, parsedConfig object
        ├── mcp-servers.ts        # McpServer[] — tools[], description, status
        ├── templates.ts          # AgentTemplate[] — category, description, baseConfig
        ├── conversations.ts      # Record<agentId, Message[]> — sample threads per agent
        └── traces.ts             # Record<conversationId, TraceStep[]> — sample traces
```

**Data shape conventions:**

```typescript
// agents.ts
export const MOCK_AGENTS: Agent[] = [
  {
    id: "agent-support-001",
    name: "Customer Support Agent",
    model: "claude-3-5-sonnet-20241022",
    description: "Handles tier-1 support queries with escalation logic",
    yamlConfig: `name: Customer Support Agent\nmodel: claude-3-5-sonnet...\n`,
    parsedConfig: { name: "...", model: "...", systemPrompt: "...", tools: [...] },
    connectedMcpServers: ["mcp-jira-001", "mcp-confluence-001"],
    createdAt: "2026-07-10T10:00:00Z",
    isDraft: false,
  }
]

// traces.ts — one trace per simulated conversation turn
export const MOCK_TRACES: Record<string, TraceStep[]> = {
  "conv-001-turn-2": [
    { id: "step-1", type: "llm_call", model: "claude-3-5-sonnet", durationMs: 340, inputTokens: 512, outputTokens: 128 },
    { id: "step-2", type: "tool_call", tool: "jira.search_issues", input: { query: "open bugs" }, output: { issues: [...] }, durationMs: 210 },
    { id: "step-3", type: "llm_call", model: "claude-3-5-sonnet", durationMs: 290, inputTokens: 820, outputTokens: 210 },
  ]
}
```

**Bootstrap pattern:** One `MockDataBootstrap` client component at the `(dashboard)/layout.tsx` level calls `useEffect(() => { initializeStores(MOCK_AGENTS, MOCK_MCP_SERVERS, ...) }, [])` once. All subsequent navigation reads from Zustand — no prop drilling, no refetching.

---

## State Management Patterns

**Recommendation: Zustand for all cross-route state.** React Context only for tightly scoped, layout-level concerns (e.g., the current agent in `agents/[id]/layout.tsx`).

Why not Context everywhere: In Next.js App Router, a top-level Context Provider forces all children into client components. Zustand stores are defined outside the React tree — only the component that reads a store becomes a client component.

### Store 1: Agent Store (`useAgentStore`)

```typescript
interface AgentStore {
  agents: Agent[]
  selectedAgentId: string | null

  // editor sub-state (active when on /agents/[id])
  editorRawContent: string
  editorMode: 'yaml' | 'json'
  parsedConfig: AgentConfig | null
  parseError: string | null
  isDirty: boolean

  // actions
  selectAgent: (id: string) => void
  setEditorRawContent: (raw: string) => void
  toggleEditorMode: () => void
  saveAgent: () => void
  createAgentFromTemplate: (template: AgentTemplate, overrides: Partial<AgentConfig>) => Agent
}
```

**Key behavior:** `setEditorRawContent` triggers a debounced parse (300 ms). On success → `parsedConfig` updates, `parseError` clears. On failure → `parseError` updates, `parsedConfig` holds last valid state (so the preview doesn't flash empty).

### Store 2: Playground Store (`usePlaygroundStore`)

```typescript
interface PlaygroundStore {
  sessions: Record<agentId, ConversationSession>
  activeAgentId: string | null
  activeTab: 'trace' | 'metrics' | 'config'

  // actions
  setActiveAgent: (id: string) => void
  sendMessage: (content: string) => void   // triggers mock stream simulation
  clearSession: (agentId: string) => void
  setActiveTab: (tab: PlaygroundTab) => void
}

interface ConversationSession {
  messages: Message[]
  traces: TraceStep[]
  isStreaming: boolean
}
```

**Key behavior:** `sendMessage` appends a user message, sets `isStreaming: true`, then after a `setTimeout` (500–1500 ms, randomized) appends a mock assistant response + trace steps. This simulates streaming without any real API. The `TypingIndicator` reads `isStreaming`.

### Store 3: MCP Store (`useMcpStore`)

```typescript
interface McpStore {
  servers: McpServer[]
  connections: Record<agentId, string[]>  // agentId → serverId[]
  inspectedServerId: string | null

  // actions
  connectServerToAgent: (serverId: string, agentId: string) => void
  disconnectServerFromAgent: (serverId: string, agentId: string) => void
  addCustomServer: (config: CustomServerConfig) => McpServer
  setInspectedServer: (id: string | null) => void
}
```

---

## Patterns to Follow

### Pattern 1: Dynamic Import for Monaco (mandatory, not optional)

Monaco Editor bundles ~2MB of language workers. In Next.js, always load it with `dynamic()` and `ssr: false`:

```typescript
// components/editor/MonacoEditor.tsx
'use client'
import dynamic from 'next/dynamic'

const Editor = dynamic(() => import('@monaco-editor/react'), {
  ssr: false,
  loading: () => <EditorSkeleton />,
})
```

Without this, the build fails or produces hydration errors. The `loading` fallback prevents CLS while the editor JS loads.

### Pattern 2: YAML/JSON dual-mode with round-trip conversion

The editor stores raw string. Mode toggle converts the string in-place:

```typescript
// in toggleEditorMode action:
if (currentMode === 'yaml') {
  const parsed = yaml.load(rawContent)
  setEditorRawContent(JSON.stringify(parsed, null, 2))
  setEditorMode('json')
} else {
  const parsed = JSON.parse(rawContent)
  setEditorRawContent(yaml.dump(parsed))
  setEditorMode('yaml')
}
```

Only convert on explicit toggle — never auto-convert on every keystroke. This preserves YAML comments and formatting.

### Pattern 3: Debounced live preview (don't parse on every keystroke)

```typescript
// in setEditorRawContent action:
clearTimeout(parseTimer)
setRawContent(raw)  // immediate — editor stays responsive
parseTimer = setTimeout(() => {
  try {
    const config = editorMode === 'yaml' ? yaml.load(raw) : JSON.parse(raw)
    setParsedConfig(config)
    setParseError(null)
  } catch (e) {
    setParseError(e.message)
    // do NOT clear parsedConfig — hold last valid state for preview
  }
}, 300)
```

### Pattern 4: `autoSaveId` on every ResizablePanelGroup

```tsx
<ResizablePanelGroup autoSaveId="agent-editor" direction="horizontal">
```

This persists panel sizes to `localStorage` automatically. Users resize once; it stays. Critical for the editor and playground — developers always want different proportions than the default.

### Pattern 5: Route-group layout for sidebar persistence

The `(dashboard)/layout.tsx` renders the `AppSidebar` and the main content slot. Because it's a layout (not a page), it never unmounts during navigation between sibling routes. The sidebar scroll position, expanded groups, and collapsed state are preserved as users move between editor → MCP → templates.

---

## Anti-Patterns to Avoid

### Anti-Pattern 1: Storing editor content in URL/searchParams

**What:** Putting the YAML/JSON content in the URL query string for "shareable links."
**Why bad:** YAML configs are 500–2000 characters. URLs become unusable, browsers truncate, and the address bar turns into noise. Devs using this tool care about the agent ID, not the config snapshot.
**Instead:** Store content in Zustand (session) + localStorage (persistence). For sharing, use the saved agent ID in the URL (`/agents/abc123`) and share from there.

### Anti-Pattern 2: One giant store for all state

**What:** A single `useAppStore` holding agents, conversations, MCP connections, and UI state together.
**Why bad:** Any component that reads from the store re-renders on any state change. The playground re-renders when you save an agent config. The editor re-renders during a simulated streaming response.
**Instead:** Three focused stores (agent, playground, MCP). Each component subscribes only to what it needs.

### Anti-Pattern 3: Putting Monaco in a Server Component

**What:** Importing Monaco Editor in a file without `'use client'` or in a server component.
**Why bad:** Monaco accesses `window` and `document` at import time. This causes `ReferenceError: window is not defined` at build time or `localStorage is not defined` at runtime.
**Instead:** Always wrap in a `'use client'` component and use `dynamic(() => import(...), { ssr: false })`.

### Anti-Pattern 4: Mock data scattered in component files

**What:** Hardcoded `const mockAgents = [...]` inside `AgentListPage.tsx`.
**Why bad:** The same agent needs to appear in the editor, the playground selector, and the MCP connection view. Scattered mocks diverge. Navigation state breaks ("I created an agent in the editor but it doesn't appear in the playground selector").
**Instead:** Single source of truth in `src/lib/mock/`, hydrated into Zustand on mount. Components read from the store, never from local constants.

### Anti-Pattern 5: Parallel routes for the editor/preview split

**What:** Using Next.js `@slot` parallel routes to render editor and preview independently.
**Why bad:** Parallel routes are designed for independently-navigable, data-fetching segments. The editor preview has no independent URL, no data fetching, and must synchronize with the editor in real time (shared Zustand state). Parallel routes add complexity (default.tsx files, slot naming conventions) for zero benefit here.
**Instead:** Use `react-resizable-panels` inside a single page. The split is a layout concern, not a routing concern.

---

## Suggested Build Order

Build order is chosen for maximum demo impact — each step produces a shippable, demoable screen that tells a coherent story.

| Step | Area | Rationale |
|------|------|-----------|
| 1 | Dashboard shell (sidebar + layout + route structure) | Everything else lives inside this shell. Build once, never touch again. |
| 2 | Agent editor (YAML/JSON + live preview) | Most visually impressive. Shows Monaco + live preview = "whoa" moment. Anchors the whole prototype. |
| 3 | Playground (chat + trace panel) | Closes the "create → test" loop. Makes the prototype feel like a real tool, not just screens. |
| 4 | MCP server management (catalog + tools inspector + connect) | Adds depth to the agent story. "Here are the tools your agent has." Depends on agent concept being established. |
| 5 | Concierge templates (catalog + create-from) | Lowest friction entry point for demos — "click a template and you get an agent instantly." Best saved for last because it depends on the full agent creation flow being understood. |

**Why editor before playground:** The playground selector is pre-populated with mock agents whether or not the editor is done. But the *story* breaks if you demo the playground before showing how agents are created. Build order mirrors user mental model.

**Why MCP before templates:** Templates reference MCP tools. If you show a template that says "uses Jira + Confluence" but MCP management is a blank page, the demo falls apart. MCP management gives the tools section meaning.

---

## Scalability Considerations

This is a prototype with mocked data, so scalability of the infrastructure is out of scope. The scalability concern here is **UI scalability** — what breaks if the mock data grows or a real backend is added later.

| Concern | Prototype approach | Migration path if real backend added |
|---------|-------------------|--------------------------------------|
| Agent list grows to 50+ | Paginate mock array in store | Replace store init with `useQuery` from React Query; route stays the same |
| YAML config parsing performance | 300ms debounce is sufficient for configs up to ~5KB | Web Worker for parse if configs grow beyond 50KB |
| Playground conversation history grows | In-memory session in Zustand, cleared on page refresh | Persist to localStorage via `zustand/middleware/persist`, later swap for API |
| MCP tools list grows to 100+ | Virtualize with `@tanstack/react-virtual` if needed | Same component, just add virtual scroll |
| Multiple users / saved state | Not in scope | Zustand `persist` middleware + server sync layer |

---

## Component Library Decision

Use **shadcn/ui** (not a full component library like MUI or Chakra). Rationale:

- shadcn/ui copies components into your project as source — you own the code, can customize freely for the dense dev aesthetic
- Has first-class `Sidebar`, `ResizablePanel`, `Badge`, `Tabs`, `Card`, `Select` primitives that map directly to this UI
- Tailwind-native — no CSS-in-JS conflict
- Dark mode works via `class="dark"` on `<html>`, which TailAdmin also uses — visual consistency without fighting the framework

`react-resizable-panels` is the only non-shadcn layout dependency. shadcn wraps it as `<Resizable>` components but the underlying library is the same — use the shadcn wrapper for style consistency.

---

## Sources

- [Next.js App Router: Layouts and Pages](https://nextjs.org/docs/app/getting-started/layouts-and-pages) — HIGH confidence (official docs)
- [Next.js Parallel Routes](https://nextjs.org/docs/app/api-reference/file-conventions/parallel-routes) — HIGH confidence (official docs)
- [Next.js Route Groups](https://nextjs.org/docs/14/app/building-your-application/routing/route-groups) — HIGH confidence (official docs)
- [react-resizable-panels](https://react-resizable-panels.vercel.app/) — HIGH confidence (library docs + npm)
- [@monaco-editor/react on npm](https://www.npmjs.com/package/@monaco-editor/react) — HIGH confidence
- [How To Add Monaco Editor to a Next.js app](https://dev.to/swyx/how-to-add-monaco-editor-to-a-next-js-app-ha3) — MEDIUM confidence (community article, patterns verified against official docs)
- [Zustand and React Context — TkDodo](https://tkdodo.eu/blog/zustand-and-react-context) — HIGH confidence (authoritative community source)
- [Managing Global State in Next.js App Router](https://masad.dev/blogs/state-management-nextjs-zustand-context) — MEDIUM confidence (community)
- [Dify frontend structure](https://pages.edgeone.ai/templates/dify-frontend) — MEDIUM confidence (derived from Dify open-source codebase patterns)
- [Advanced Next.js Routing: Parallel Routes, Interception & Nested Layouts](https://jonathansblog.co.uk/advanced-next-js-routing-parallel-routes-interception-nested-layouts) — MEDIUM confidence
- [Essential tools for implementing React panel layouts](https://blog.logrocket.com/essential-tools-implementing-react-panel-layouts/) — MEDIUM confidence
