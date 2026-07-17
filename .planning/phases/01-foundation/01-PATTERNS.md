# Phase 1: Foundation — Pattern Map

**Mapped:** 2026-07-17
**Files analyzed:** 16 (new files — greenfield project)
**Analogs found:** 0 / 16 (no existing source code)
**Analog source:** All patterns sourced from RESEARCH.md code examples and UI-SPEC.md contract

---

## Note on Greenfield Status

The `ntools/` repository contains only `CLAUDE.md`. No `src/` directory, no `package.json`, no scaffold exists yet. There are **zero codebase analogs** to extract from. Every pattern below is sourced directly from:

1. `01-RESEARCH.md` — verified patterns with citations (official Next.js, shadcn, Zustand docs)
2. `01-UI-SPEC.md` — design contract with exact hex values, spacing tokens, component inventory
3. `01-CONTEXT.md` — locked decisions (D-01 through D-11)

The planner must treat RESEARCH.md patterns as the authoritative source for all implementation. No "copy from existing file" actions are possible in Wave 1 (project scaffold). Subsequent waves reuse files created within the same phase.

---

## File Classification

| New File | Role | Data Flow | Closest Analog | Match Quality |
|----------|------|-----------|----------------|---------------|
| `biome.json` | config | — | None in repo | No analog — use RESEARCH.md Pattern 6 |
| `src/app/layout.tsx` | layout (RSC) | request-response | None in repo | No analog — use RESEARCH.md Pattern 1 |
| `src/app/globals.css` | config/style | — | None in repo | No analog — use RESEARCH.md Pattern 2 |
| `src/app/page.tsx` | page (RSC/Client) | request-response | None in repo | No analog — use RESEARCH.md + UI-SPEC |
| `src/app/(platform)/layout.tsx` | layout (RSC) | request-response | None in repo | No analog — mirrors root layout pattern |
| `src/app/(platform)/agents/page.tsx` | page stub (RSC) | request-response | None in repo | No analog — minimal stub |
| `src/app/(platform)/playground/page.tsx` | page stub (RSC) | request-response | None in repo | No analog — minimal stub |
| `src/app/(platform)/mcp/page.tsx` | page stub (RSC) | request-response | None in repo | No analog — minimal stub |
| `src/app/(platform)/concierge/page.tsx` | page stub (RSC) | request-response | None in repo | No analog — minimal stub |
| `src/components/layout/app-sidebar.tsx` | component (Client) | event-driven | None in repo | No analog — use RESEARCH.md Pattern 3 |
| `src/components/dashboard/agent-card.tsx` | component (Client) | CRUD (read) | None in repo | No analog — use UI-SPEC card contract |
| `src/components/dashboard/agent-grid.tsx` | component (Client) | CRUD (read) | None in repo | No analog — use UI-SPEC grid contract |
| `src/components/dashboard/mock-data-bootstrap.tsx` | component (Client) | event-driven | None in repo | No analog — use RESEARCH.md Pattern 4 |
| `src/stores/use-agent-store.ts` | store | CRUD | None in repo | No analog — use RESEARCH.md Pattern 4 |
| `src/stores/use-playground-store.ts` | store (stub) | — | None in repo | No analog — minimal stub |
| `src/stores/use-mcp-store.ts` | store (stub) | — | None in repo | No analog — minimal stub |
| `src/types/agent.ts` | type/model | — | None in repo | No analog — use RESEARCH.md Pattern 5 |
| `src/lib/mock/agents.ts` | utility/data | — | None in repo | No analog — use RESEARCH.md Pattern 5 |
| `src/lib/mock/index.ts` | utility | — | None in repo | No analog — re-export barrel |
| `src/lib/utils.ts` | utility | — | None in repo | No analog — shadcn cn() standard |
| `vitest.config.mts` | config/test | — | None in repo | No analog — use RESEARCH.md Validation section |
| `src/__tests__/*.test.{ts,tsx}` | test | — | None in repo | No analog — use RESEARCH.md test map |

---

## Pattern Assignments

### `biome.json` (config)

**Source:** RESEARCH.md — Pattern 6 (lines 478–509)
**Created by:** `npx create-next-app@15 ... --biome` (auto-generated). May need manual tweaks.

**Pattern to follow:**
```json
{
  "$schema": "https://biomejs.dev/schemas/2.5.4/schema.json",
  "organizeImports": { "enabled": true },
  "linter": {
    "enabled": true,
    "rules": { "recommended": true }
  },
  "formatter": {
    "enabled": true,
    "indentStyle": "space",
    "indentWidth": 2,
    "lineWidth": 100
  },
  "javascript": {
    "formatter": {
      "quoteStyle": "single",
      "jsxQuoteStyle": "double",
      "trailingCommas": "es5",
      "semicolons": "asNeeded"
    }
  },
  "files": {
    "includes": ["**/*.ts", "**/*.tsx", "**/*.js", "**/*.jsx", "**/*.json"],
    "ignores": [".next/**", "node_modules/**"]
  }
}
```

**Note:** Biome 2.x auto-detects React domain rules from `package.json` — no manual domain config needed.

---

### `src/app/globals.css` (config/style)

**Source:** RESEARCH.md — Pattern 2 (lines 276–294)
**Critical:** Must use `@theme inline` — NOT `@theme`. Plain `@theme` bakes vars at build time; dark mode overrides silently do nothing.

**Pattern to follow:**
```css
@import "tailwindcss";

/* Dark mode variant using class strategy (required by next-themes) */
@custom-variant dark (&:where(.dark, .dark *));

/* Design tokens — MUST use @theme inline, not @theme */
/* Values from UI-SPEC.md Color section */
@theme inline {
  --color-background: #111827;
  --color-card: #1f2937;
  --color-border: #374151;
  --color-muted-foreground: #9ca3af;
  --color-foreground: #f9fafb;
  --color-primary: #3b82f6;
  --color-destructive: #ef4444;
}
```

**shadcn CSS vars** (also required — shadcn init generates these under `:root` / `.dark`):
Override the generated shadcn values to match the UI-SPEC hex values above. The `--background`, `--card`, `--border`, `--muted-foreground`, `--foreground`, `--primary` vars are what shadcn components read. Set them in the `.dark` selector block that `npx shadcn init` generates.

---

### `src/app/layout.tsx` (RSC layout — root)

**Source:** RESEARCH.md — Pattern 1 (lines 235–267)
**Rule:** Do NOT add `"use client"` to this file. ThemeProvider and SidebarProvider are Client Components internally but can be composed from an RSC root.

**Critical attributes:**
- `suppressHydrationWarning` goes on `<html>`, NOT `<body>`
- `disableTransitionOnChange` on ThemeProvider prevents animated flash on hydration

**Pattern to follow:**
```tsx
// src/app/layout.tsx — NO "use client" directive
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { ThemeProvider } from "next-themes"
import "./globals.css"

export const metadata: Metadata = {
  title: "ntools",
  description: "Agent Platform",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={GeistSans.variable}>
      <body>
        <ThemeProvider
          attribute="class"
          forcedTheme="dark"
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
```

**Note:** `SidebarProvider` and `AppSidebar` are placed in `(platform)/layout.tsx`, not the root layout — so the root layout stays minimal and the sidebar only wraps platform routes (not the dashboard root `/`).

---

### `src/app/(platform)/layout.tsx` (RSC layout — platform shell)

**Source:** RESEARCH.md — Pattern 1 + Architecture Diagram (lines 160–185)
**Purpose:** Wraps all 4 platform areas (agents, playground, mcp, concierge) with the shared sidebar shell.

**Pattern to follow:**
```tsx
// src/app/(platform)/layout.tsx — NO "use client"
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/layout/app-sidebar"

export default function PlatformLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <main className="flex-1 overflow-y-auto h-screen">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
```

**Layout dimensions (from UI-SPEC.md Layout Contract):**
- Sidebar: `w-60` (240px), `h-screen`, `sticky top-0`
- Main: `flex-1`, `overflow-y-auto`, `h-screen`

---

### `src/app/page.tsx` (Dashboard — RSC or Client boundary)

**Source:** RESEARCH.md Architecture Diagram + UI-SPEC.md Dashboard section
**Pattern:** RSC page that renders `MockDataBootstrap` (Client) and `AgentGrid` (Client).

**Pattern to follow:**
```tsx
// src/app/page.tsx — NO "use client" (RSC delegates to client children)
import { MockDataBootstrap } from "@/components/dashboard/mock-data-bootstrap"
import { AgentGrid } from "@/components/dashboard/agent-grid"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"

export default function DashboardPage() {
  return (
    <>
      <MockDataBootstrap />
      <div className="px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-semibold text-foreground">Dashboard</h1>
          <Button className="bg-blue-500 hover:bg-blue-600 text-white">
            <Plus size={16} aria-hidden="true" />
            Create Agent
          </Button>
        </div>
        <AgentGrid />
      </div>
    </>
  )
}
```

**Typography (UI-SPEC.md):**
- Page title: `text-2xl font-semibold` (24px/600, display role)
- Page padding: `px-8 py-8` (32px)

---

### `src/app/(platform)/agents/page.tsx` (stub)
### `src/app/(platform)/playground/page.tsx` (stub)
### `src/app/(platform)/mcp/page.tsx` (stub)
### `src/app/(platform)/concierge/page.tsx` (stub)

**Source:** CONTEXT.md D-04 — Walking Skeleton stubs
**Pattern (same for all 4):**
```tsx
// Example: src/app/(platform)/agents/page.tsx
export default function AgentsPage() {
  return (
    <div className="px-8 py-8">
      <h1 className="text-2xl font-semibold text-foreground">Agent Editor</h1>
    </div>
  )
}
```

Page titles per area: "Agent Editor", "Playground", "MCP Servers", "Concierge".

---

### `src/components/layout/app-sidebar.tsx` (Client Component)

**Source:** RESEARCH.md — Pattern 3 (lines 298–363) + UI-SPEC.md Sidebar Nav Item section

**Pattern to follow:**
```tsx
// src/components/layout/app-sidebar.tsx
"use client"
import { usePathname } from "next/navigation"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
} from "@/components/ui/sidebar"
import { LayoutDashboard, Bot, Play, Server, BookOpen } from "lucide-react"

const navItems = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Agent Editor", href: "/agents", icon: Bot },
  { label: "Playground", href: "/playground", icon: Play },
  { label: "MCP Servers", href: "/mcp", icon: Server },
  { label: "Concierge", href: "/concierge", icon: BookOpen },
]

export function AppSidebar() {
  const pathname = usePathname()

  return (
    <Sidebar className="w-60 h-screen sticky top-0 bg-card border-r border-border">
      <SidebarHeader>
        <div className="flex h-14 items-center px-4">
          <span className="text-sm font-semibold text-foreground">ntools</span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Platform
          </SidebarGroupLabel>
          <SidebarMenu>
            {navItems.map((item) => {
              const isActive = pathname === item.href
              return (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    asChild
                    isActive={isActive}
                    className={isActive
                      ? "bg-blue-500/8 text-foreground font-semibold border-l-[3px] border-blue-500 rounded-l-none"
                      : "text-muted-foreground hover:bg-white/4"
                    }
                  >
                    <a
                      href={item.href}
                      aria-current={isActive ? "page" : undefined}
                    >
                      <item.icon size={16} aria-hidden="true" className="shrink-0" />
                      <span>{item.label}</span>
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )
            })}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  )
}
```

**Active state spec (UI-SPEC.md Sidebar Nav Item):**
- Height: `h-10` (40px)
- Active bg: `rgba(59,130,246,0.08)` → `bg-blue-500/8`
- Active left border: `border-l-[3px] border-blue-500`, `rounded-l-none`
- Inactive text: `text-muted-foreground` (`#9CA3AF`)
- Hover: `hover:bg-white/4`
- `aria-current="page"` on active item (accessibility requirement)

---

### `src/types/agent.ts` (type/model)

**Source:** RESEARCH.md — Pattern 5 (lines 426–437) + UI-SPEC.md Mock Data Contract

**Pattern to follow:**
```typescript
// src/types/agent.ts
export type AgentStatus = "active" | "draft" | "inactive"

export type Agent = {
  id: string           // e.g. "agent-001"
  name: string         // e.g. "Support Bot"
  model: string        // e.g. "gpt-4o" | "claude-3-5-sonnet" | "gemini-2.0-flash"
  status: AgentStatus
  systemPrompt: string // first 120 chars shown in card excerpt (Phase 2+)
  tools: string[]      // tool names — count shown in Phase 2 preview
  createdAt: string    // ISO date string
}
```

---

### `src/lib/mock/agents.ts` (utility/data)

**Source:** RESEARCH.md — Pattern 5 (lines 441–471) + UI-SPEC.md Mock Data Contract
**Constraint:** Minimum 3 agents, maximum 4, spanning all three status values.

**Pattern to follow:**
```typescript
// src/lib/mock/agents.ts
import type { Agent } from "@/types/agent"

export const mockAgents: Agent[] = [
  {
    id: "agent-001",
    name: "Support Bot",
    model: "gpt-4o",
    status: "active",
    systemPrompt: "You are a helpful customer support agent...",
    tools: ["search_kb", "create_ticket", "escalate"],
    createdAt: "2026-07-01T10:00:00Z",
  },
  {
    id: "agent-002",
    name: "Code Reviewer",
    model: "claude-3-5-sonnet",
    status: "draft",
    systemPrompt: "You are a senior engineer reviewing pull requests...",
    tools: ["read_file", "post_comment", "approve_pr"],
    createdAt: "2026-07-10T14:30:00Z",
  },
  {
    id: "agent-003",
    name: "Data Analyst",
    model: "gemini-2.0-flash",
    status: "inactive",
    systemPrompt: "You analyze data and produce structured reports...",
    tools: ["query_db", "generate_chart", "export_csv"],
    createdAt: "2026-07-15T09:00:00Z",
  },
]
```

### `src/lib/mock/index.ts` (barrel re-export)

```typescript
// src/lib/mock/index.ts
export { mockAgents } from "./agents"
```

---

### `src/lib/utils.ts` (utility)

**Source:** shadcn/ui standard — generated by `npx shadcn init`
**Do not hand-write** — shadcn init generates this file. Shown here for reference:

```typescript
// src/lib/utils.ts (generated by shadcn init)
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

---

### `src/stores/use-agent-store.ts` (Zustand store)

**Source:** RESEARCH.md — Pattern 4 (lines 371–397)
**Rule:** Do NOT add `"use client"` to the store file. Add it in consuming components.

**Pattern to follow:**
```typescript
// src/stores/use-agent-store.ts — NO "use client"
import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { Agent } from "@/types/agent"

interface AgentState {
  agents: Agent[]
  setAgents: (agents: Agent[]) => void
  selectedAgentId: string | null
  setSelectedAgentId: (id: string | null) => void
}

export const useAgentStore = create<AgentState>()(
  persist(
    (set) => ({
      agents: [],
      setAgents: (agents) => set({ agents }),
      selectedAgentId: null,
      setSelectedAgentId: (id) => set({ selectedAgentId: id }),
    }),
    { name: "ntools-agent-store" }
  )
)
```

### `src/stores/use-playground-store.ts` (stub)
### `src/stores/use-mcp-store.ts` (stub)

**Pattern (same stub structure):**
```typescript
// src/stores/use-playground-store.ts — stub for Phase 3
import { create } from "zustand"

interface PlaygroundState {
  // Phase 3 will define state shape
  _stub: true
}

export const usePlaygroundStore = create<PlaygroundState>()(() => ({
  _stub: true,
}))
```

---

### `src/components/dashboard/mock-data-bootstrap.tsx` (Client Component)

**Source:** RESEARCH.md — Pattern 4 (lines 399–418)
**Critical:** Seed guard `agents.length === 0` prevents overwriting persisted state on every refresh.

**Pattern to follow:**
```tsx
// src/components/dashboard/mock-data-bootstrap.tsx
"use client"
import { useEffect } from "react"
import { useAgentStore } from "@/stores/use-agent-store"
import { mockAgents } from "@/lib/mock/agents"

export function MockDataBootstrap() {
  const setAgents = useAgentStore((s) => s.setAgents)
  const agents = useAgentStore((s) => s.agents)

  useEffect(() => {
    // Only seed if store is empty (respects persisted state)
    if (agents.length === 0) {
      setAgents(mockAgents)
    }
  }, [agents.length, setAgents])

  return null
}
```

---

### `src/components/dashboard/agent-card.tsx` (Client Component)

**Source:** UI-SPEC.md — Agent Card section + Component Inventory
**Components used:** shadcn `Card`, `Badge` + lucide-react icons

**Pattern to follow:**
```tsx
// src/components/dashboard/agent-card.tsx
"use client"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import type { Agent } from "@/types/agent"

const statusConfig = {
  active: {
    label: "Active",
    className: "bg-green-500/15 text-green-500 hover:bg-green-500/15",
  },
  draft: {
    label: "Draft",
    className: "bg-slate-400/15 text-slate-400 hover:bg-slate-400/15",
  },
  inactive: {
    label: "Inactive",
    className: "bg-amber-500/15 text-amber-500 hover:bg-amber-500/15",
  },
} satisfies Record<Agent["status"], { label: string; className: string }>

interface AgentCardProps {
  agent: Agent
}

export function AgentCard({ agent }: AgentCardProps) {
  const status = statusConfig[agent.status]

  return (
    <Card className="bg-card border border-border rounded-lg p-6 hover:border-blue-500/40 transition-colors duration-150 cursor-pointer focus-visible:ring-2 focus-visible:ring-blue-500">
      <CardHeader className="p-0 mb-3">
        <div className="flex items-start justify-between gap-2">
          <h2 className="text-lg font-semibold text-foreground">{agent.name}</h2>
          <Badge className={status.className} variant="secondary">
            {status.label}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <Badge variant="secondary" className="text-xs font-semibold mb-3">
          {agent.model}
        </Badge>
        <p className="text-sm text-muted-foreground line-clamp-2">
          {agent.systemPrompt}
        </p>
      </CardContent>
    </Card>
  )
}
```

**Status badge colors (UI-SPEC.md Color section):**
- active: bg `rgba(34,197,94,0.15)` / text `#22C55E`
- draft: bg `rgba(148,163,184,0.15)` / text `#94A3B8`
- inactive: bg `rgba(245,158,11,0.15)` / text `#F59E0B`

---

### `src/components/dashboard/agent-grid.tsx` (Client Component)

**Source:** UI-SPEC.md — Dashboard Agent Cards Grid section + Copywriting Contract

**Pattern to follow:**
```tsx
// src/components/dashboard/agent-grid.tsx
"use client"
import { useAgentStore } from "@/stores/use-agent-store"
import { AgentCard } from "./agent-card"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"

export function AgentGrid() {
  const agents = useAgentStore((s) => s.agents)

  if (agents.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <h2 className="text-lg font-semibold text-foreground mb-2">No agents yet</h2>
        <p className="text-sm text-muted-foreground mb-6">
          Create your first agent to start building.
        </p>
        <Button className="bg-blue-500 hover:bg-blue-600 text-white">
          <Plus size={16} aria-hidden="true" />
          Create Agent
        </Button>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
      {agents.map((agent) => (
        <AgentCard key={agent.id} agent={agent} />
      ))}
    </div>
  )
}
```

**Grid spec (UI-SPEC.md):** `grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3`

---

### Test files: `src/__tests__/*.test.{ts,tsx}` + `vitest.config.mts`

**Source:** RESEARCH.md — Validation Architecture section (lines 638–676)

**vitest.config.mts pattern:**
```typescript
// vitest.config.mts
import { defineConfig } from "vitest/config"
import react from "@vitejs/plugin-react"
import { resolve } from "path"

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/__tests__/setup.ts"],
  },
  resolve: {
    alias: {
      "@": resolve(__dirname, "./src"),
    },
  },
})
```

**Test requirement map (RESEARCH.md lines 655–659):**

| Test file | Covers | Requirement |
|-----------|--------|-------------|
| `agent-grid.test.tsx` | Dashboard renders 3+ cards from mock data | SHELL-01 |
| `agent-card.test.tsx` | Card shows name, model, status badge | SHELL-01 |
| `mock-agents.test.ts` | mockAgents conforms to Agent type | SHELL-01 |
| `use-agent-store.test.ts` | Store seeds correctly from MockDataBootstrap | SHELL-01 |
| `app-sidebar.test.tsx` | Nav marks active item from route | SHELL-02 |

**Install command:**
```bash
npm install -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom
```

---

## Shared Patterns

### Import Alias
**Apply to:** All `src/` files
**Convention:** `@/` maps to `src/` (configured via `create-next-app --import-alias "@/*"`)
```typescript
// Correct
import { useAgentStore } from "@/stores/use-agent-store"
import type { Agent } from "@/types/agent"
import { cn } from "@/lib/utils"

// Incorrect — never use relative paths across feature boundaries
import { useAgentStore } from "../../stores/use-agent-store"
```

### `"use client"` Boundary Rule
**Apply to:** All components that use hooks, browser APIs, or event handlers
**Source:** RESEARCH.md Architecture Responsibility Map + CLAUDE.md file structure conventions
```
"use client" required:      "use client" NOT required:
- app-sidebar.tsx           - app/layout.tsx (RSC)
- agent-card.tsx            - app/(platform)/layout.tsx (RSC)
- agent-grid.tsx            - app/page.tsx (RSC — delegates to client children)
- mock-data-bootstrap.tsx   - types/agent.ts
                            - stores/use-agent-store.ts (module, not component)
                            - lib/mock/agents.ts
```

### cn() Utility
**Apply to:** All components with conditional or merged Tailwind classes
**Source:** shadcn standard (generated by `npx shadcn init`)
```typescript
import { cn } from "@/lib/utils"

// Usage
<div className={cn("base-class", isActive && "active-class", className)} />
```

### No Analog Anti-Patterns (Do Not Invent)
Per RESEARCH.md "Don't Hand-Roll" section:

| Problem | Do NOT build | Use instead |
|---------|-------------|-------------|
| FOUC prevention | Custom `<script>` in `<head>` | `next-themes` ThemeProvider |
| Active route detection | Manual `window.location` string | `usePathname()` from `next/navigation` |
| Sidebar overflow scroll | Custom scrollbar CSS | shadcn `scroll-area` |
| Tailwind class merging | Custom string concat | `cn()` from `@/lib/utils` |
| Status badges | Custom `div` with inline styles | shadcn `badge` with variant |

---

## No Analog Found

All 22 files have no codebase analog — this is a greenfield project. The table below summarizes the pattern source for each file category:

| File Category | Pattern Source | Section |
|---------------|---------------|---------|
| Config files (biome.json, vitest.config.mts) | RESEARCH.md Patterns 6 + Validation | Lines 478–509, 638–676 |
| Layout files (layout.tsx × 2) | RESEARCH.md Pattern 1 + Architecture | Lines 235–267, 160–185 |
| CSS (globals.css) | RESEARCH.md Pattern 2 | Lines 276–294 |
| Sidebar component | RESEARCH.md Pattern 3 | Lines 298–363 |
| Zustand stores | RESEARCH.md Pattern 4 | Lines 371–397 |
| MockDataBootstrap | RESEARCH.md Pattern 4 | Lines 399–418 |
| Agent type + mock data | RESEARCH.md Pattern 5 | Lines 426–471 |
| Dashboard components | UI-SPEC.md Layout + Color contracts | Lines 75–99, 169–180 |
| Page stubs | CONTEXT.md D-04 | Line 22 |
| Test files | RESEARCH.md Validation Architecture | Lines 638–676 |

---

## Metadata

**Analog search scope:** `/Users/joao.paulo.a.souza/Workspace/web/ntools/` (full repo)
**Files scanned:** 1 (only `CLAUDE.md` exists)
**Source files read:** `01-CONTEXT.md`, `01-RESEARCH.md`, `01-UI-SPEC.md`
**Pattern extraction date:** 2026-07-17
**Greenfield:** true — no source code existed at pattern mapping time
