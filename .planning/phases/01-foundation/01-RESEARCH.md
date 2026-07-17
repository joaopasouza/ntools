# Phase 1: Foundation - Research

**Researched:** 2026-07-17
**Domain:** Next.js 15 App Router scaffolding, Tailwind v4, shadcn/ui, Zustand, dark mode
**Confidence:** MEDIUM (core patterns verified via official docs; package versions verified via npm registry)

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

- **D-01:** Usar Turbopack no dev server — flag `--turbopack` no `create-next-app` (mais rápido para prototipagem, estável no Next.js 15)
- **D-02:** Biome como linter/formatter em vez de ESLint + Prettier — rodar `create-next-app --no-eslint`, instalar `@biomejs/biome` separadamente
- **D-03:** Demais defaults do `create-next-app`: App Router, TypeScript, `src/` directory, import alias `@/`
- **D-04:** Phase 1 cria rotas para as 4 áreas da plataforma (Agent Editor, Playground, MCP Servers, Concierge) com layout + título da página e conteúdo vazio — Walking Skeleton mínimo
- **D-05:** Um único `(platform)/layout.tsx` com sidebar para todas as áreas; Phase 2+ sobrescreve via nested layouts quando precisar de layout customizado
- **D-06:** Style: **New York** — compacto, border-radius menor, alinha com estético de dev tools (Linear, Vercel, Railway). Alinha com "UI densa" do PROJECT.md.
- **D-07:** Base color: **Zinc** — mais próximo do `#111827` / `#1F2937` da UI-SPEC, menos conflito com as CSS vars customizadas
- **D-08:** Zustand 5 + `zustand/middleware` persist para estado cross-route (React Context resetaria na navegação)
- **D-09:** next-themes com `forcedTheme="dark"` + `suppressHydrationWarning` no `<html>` para evitar FOUC
- **D-10:** Mock data em `lib/mock/` como single source of truth, injetado via `MockDataBootstrap` (Client Component no layout do dashboard)
- **D-11:** Três stores Zustand: `useAgentStore`, `usePlaygroundStore`, `useMcpStore` — nunca um store único gigante

### Claude's Discretion

- Detalhes de configuração do Biome (rules habilitadas, severity levels) — usar defaults razoáveis para TypeScript/React
- Naming exato das rotas do App Router além dos definidos na UI-SPEC (`(platform)/layout.tsx`, `/agents/editor`, etc.)

### Deferred Ideas (OUT OF SCOPE)

- CodeMirror 6 via `@uiw/react-codemirror` — escopo de Phase 2 (Agent Editor)
- Sidebar colapsável — UI-SPEC explicita "no sidebar collapse in Phase 1 — fixed width only"
- Avatar, Dialog, Sheet, Dropdown — UI-SPEC explicita "Do not install" para Phase 1
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| SHELL-01 | Dev vê dashboard com lista de agentes criados (cards com nome, modelo, status) | Mock data contract defined in UI-SPEC; Agent type verified; shadcn Card + Badge components confirmed |
| SHELL-02 | Dev navega entre as 4 áreas da plataforma via sidebar persistente com estado ativo | shadcn Sidebar component verified; usePathname() pattern confirmed; isActive prop on SidebarMenuButton confirmed |
| SHELL-03 | UI carrega em dark mode sem flash de tela branca (sem FOUC) | next-themes forcedTheme="dark" + suppressHydrationWarning on `<html>` confirmed; @theme inline Tailwind v4 gotcha documented |
</phase_requirements>

---

## Summary

This is a greenfield Next.js project (no existing code). Phase 1 creates the full app scaffold: project bootstrap, linter config, dark mode, persistent sidebar, and a dashboard with mock agent cards. All other phases depend on the file structure and stores created here.

The stack is fully locked (Next.js 15 + Tailwind v4 + shadcn/ui + Zustand 5). Research focus was on verifying exact CLI flags, confirming Biome setup via `create-next-app` directly, understanding the Tailwind v4 dark mode `@theme inline` requirement, and identifying the hydration pitfalls for the Zustand persist middleware.

**Critical finding:** `npm install next` and `npx create-next-app@latest` now install **Next.js 16.2.10**, not 15.x. The project intends Next.js 15. Use `npx create-next-app@15` to pin to the correct major version (latest 15.x is `15.5.20` on the `backport` dist-tag). [VERIFIED: nextjs.org/docs/app/api-reference/cli/create-next-app]

**Primary recommendation:** Scaffold with `npx create-next-app@15 ntools --typescript --tailwind --app --src-dir --import-alias "@/*" --biome --turbopack`, then run `npx shadcn@latest init` interactively selecting New York + Zinc.

---

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| App shell / routing | Frontend Server (SSR) | — | Next.js App Router handles file-based routing; layout.tsx is a Server Component |
| Sidebar navigation | Browser / Client | Frontend Server | Active route detection (usePathname) requires client-side execution; sidebar shell can be RSC |
| Dark mode (no FOUC) | Frontend Server (SSR) | Browser / Client | next-themes injects blocking script before paint; ThemeProvider must wrap the HTML element |
| Mock data seeding | Browser / Client | — | MockDataBootstrap is a Client Component using useEffect to seed Zustand store |
| Zustand stores | Browser / Client | — | All stores are singleton client-side; no SSR data in stores for this phase |
| Agent card grid | Browser / Client | — | Cards read from Zustand store; require "use client" boundary |
| CSS design tokens | CDN / Static | — | Tailwind v4 CSS-first @theme compiles to static CSS; no runtime JS |

---

## Standard Stack

### Phase 1 Core Packages

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| next | 15.5.20 (via `@15`) | App framework | Locked decision. Pin via `create-next-app@15` — `@latest` gives 16.x |
| react + react-dom | 19.x (bundled) | UI runtime | Bundled by Next.js 15 |
| typescript | 5.x (bundled) | Type safety | Bundled by `create-next-app --typescript` |
| tailwindcss | 4.3.3 | Styling | Locked decision. CSS-first, no tailwind.config.js needed |
| shadcn (CLI) | 4.13.1 | Component system | Locked decision. Run `npx shadcn@latest init` |
| next-themes | 0.4.6 | Dark mode / FOUC | Locked decision. Only library that injects blocking script before paint |
| zustand | 5.0.14 | Cross-route state | Locked decision. Persist middleware bundled |
| tailwind-merge | 3.6.0 | cn() utility | Required for Tailwind v4 class conflict resolution |
| clsx | 2.1.1 | cn() utility | Paired with tailwind-merge |
| lucide-react | 1.25.0 | Icons | Default shadcn/ui icon set |
| @biomejs/biome | 2.5.4 | Linter + formatter | Locked decision. Replaces ESLint + Prettier |

### shadcn Components to Install (Phase 1 Only)

Per UI-SPEC — install no others:

```bash
npx shadcn@latest add card badge button separator tooltip scroll-area sidebar
```

**Do NOT install:** Avatar, Dialog, Sheet, Dropdown (explicitly deferred per UI-SPEC).

### Installation Sequence

```bash
# Step 1: Scaffold (pin to Next.js 15)
npx create-next-app@15 ntools \
  --typescript \
  --tailwind \
  --app \
  --src-dir \
  --import-alias "@/*" \
  --biome \
  --turbopack

# Step 2: Install additional dependencies
cd ntools
npm install zustand next-themes clsx tailwind-merge lucide-react

# Step 3: Initialize shadcn/ui (interactive — select New York + Zinc)
npx shadcn@latest init

# Step 4: Add Phase 1 components
npx shadcn@latest add card badge button separator tooltip scroll-area sidebar
```

**Note on D-02 correction:** The CONTEXT.md says "rodar `create-next-app --no-eslint`" — this flag does NOT exist in Next.js 15.x+. The correct flag is `--biome` (direct Biome support). The `create-next-app@15 --biome` command generates `biome.json` automatically. [VERIFIED: nextjs.org/docs/app/api-reference/cli/create-next-app]

---

## Package Legitimacy Audit

> Packages were run through `gsd-tools query package-legitimacy check` and cross-referenced with official GitHub repositories and npm download counts.

| Package | Registry | Age | Downloads/wk | Source Repo | Verdict | Disposition |
|---------|----------|-----|-------------|-------------|---------|-------------|
| next | npm | 7+ yrs | 42.7M | github.com/vercel/next.js | SUS (too-new publish) | Approved — Vercel official package, 42M downloads/week |
| tailwindcss | npm | 7+ yrs | 113.7M | github.com/tailwindlabs/tailwindcss | SUS (too-new publish) | Approved — Tailwind Labs official, 113M downloads/week |
| zustand | npm | 4+ yrs | 42.5M | github.com/pmndrs/zustand | OK | Approved |
| next-themes | npm | 3+ yrs | 23.6M | github.com/pacocoursey/next-themes | OK | Approved |
| tailwind-merge | npm | 2+ yrs | 70M | github.com/dcastil/tailwind-merge | OK | Approved |
| lucide-react | npm | 4+ yrs | 84.9M | github.com/lucide-icons/lucide | SUS (too-new publish) | Approved — official icon library, 84M downloads/week |
| shadcn | npm | 1+ yr | 6.1M | github.com/shadcn-ui/ui | SUS (too-new publish) | Approved — official shadcn CLI, updated daily |
| clsx | npm | 5+ yrs | 104M | github.com/lukeed/clsx | OK | Approved |
| @biomejs/biome | npm | 2+ yrs | 10.2M | github.com/biomejs/biome | SUS (too-new publish) | Approved — official Biome project, 10M downloads/week |

**Packages removed due to SLOP verdict:** None

**Packages flagged as SUS:** Multiple packages flagged "too-new" because they published updates today (2026-07-17). All are well-established, Vercel/official ecosystem packages with millions of weekly downloads. "Too-new" reflects active maintenance, not suspicious behavior.

**Postinstall script check:** `next` and `@biomejs/biome` — no postinstall scripts found. [VERIFIED: npm view]

---

## Architecture Patterns

### System Architecture Diagram

```
Browser Request
      │
      ▼
┌─────────────────────────────────────┐
│  Next.js 15 App Router              │
│  (Server Component rendering)       │
│                                     │
│  app/layout.tsx (RSC)               │
│    └── ThemeProvider [Client]       │  ← next-themes injects
│          └── SidebarProvider [C]   │    blocking script here
│                ├── AppSidebar [C]  │
│                │    └── NavItems   │  ← usePathname() detects
│                │        (active)   │    active route
│                └── MainContent     │
│                      └── Page.tsx  │  ← RSC or Client
└─────────────────────────────────────┘
         │
         ▼ (Dashboard page only)
  MockDataBootstrap [Client]
    └── useEffect → Zustand store seed
         └── useAgentStore (persist)
               └── localStorage

Data Flow:
  lib/mock/agents.ts → MockDataBootstrap → useAgentStore → AgentGrid → AgentCard
```

### Recommended Project Structure

```
ntools/
  src/
    app/
      layout.tsx                  ← Root layout: ThemeProvider + SidebarProvider
      page.tsx                    ← Dashboard (/ route)
      (platform)/
        layout.tsx                ← Platform layout with sidebar (shared)
        agents/
          page.tsx                ← Agent Editor stub
        playground/
          page.tsx                ← Playground stub
        mcp/
          page.tsx                ← MCP Servers stub
        concierge/
          page.tsx                ← Concierge/Templates stub
    components/
      layout/
        app-sidebar.tsx           ← Sidebar with nav items ("use client")
        sidebar-nav-item.tsx      ← Individual nav item with active state
      dashboard/
        agent-card.tsx            ← Agent Card (Card + Badge)
        agent-grid.tsx            ← Responsive grid + empty state
        mock-data-bootstrap.tsx   ← Client component to seed Zustand store
      ui/                         ← shadcn generated (do not hand-edit)
    lib/
      mock/
        agents.ts                 ← 3-4 Agent objects matching UI-SPEC contract
        index.ts                  ← Re-exports
      utils.ts                    ← cn() helper
    stores/
      use-agent-store.ts          ← Zustand agent store
      use-playground-store.ts     ← Stub for Phase 3
      use-mcp-store.ts            ← Stub for Phase 4
    types/
      agent.ts                    ← Agent type definition
  biome.json
```

### Pattern 1: Root Layout with Dark Mode

**What:** Root layout wraps ThemeProvider and SidebarProvider. Both require `"use client"` internally but can be composed from a Server Component root.

**When to use:** Every Next.js 15 project with next-themes.

```tsx
// Source: nextjs.org/docs (adapted)
// src/app/layout.tsx — NO "use client" on this file
import type { Metadata } from "next"
import { ThemeProvider } from "next-themes"
import { SidebarProvider } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/layout/app-sidebar"

export const metadata: Metadata = {
  title: "ntools",
  description: "Agent Platform",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider
          attribute="class"
          forcedTheme="dark"
          disableTransitionOnChange
        >
          <SidebarProvider>
            <AppSidebar />
            <main className="flex-1 overflow-y-auto">
              {children}
            </main>
          </SidebarProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
```

### Pattern 2: Tailwind v4 globals.css with Dark Mode

**What:** CSS-first config using `@theme inline` (NOT `@theme`) for runtime-overridable CSS vars.

**Critical:** The `inline` keyword tells Tailwind to reference the variable at runtime. Without it, dark mode overrides do nothing.

```css
/* Source: Tailwind v4 docs / community research */
/* src/app/globals.css */
@import "tailwindcss";

/* Dark mode variant using class strategy (for next-themes) */
@custom-variant dark (&:where(.dark, .dark *));

/* Design tokens — MUST use @theme inline, not @theme */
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

### Pattern 3: Sidebar with Active Route Detection

**What:** shadcn Sidebar component with `usePathname()` to mark active nav item.

**When to use:** Any persistent navigation layout.

```tsx
// Source: ui.shadcn.com/docs/components/sidebar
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
import {
  LayoutDashboard, Bot, Play, Server, BookOpen
} from "lucide-react"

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
    <Sidebar>
      <SidebarHeader>
        {/* Brand area: h-14 (56px) */}
        <div className="flex h-14 items-center px-4">
          <span className="text-sm font-semibold text-foreground">ntools</span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Platform</SidebarGroupLabel>
          <SidebarMenu>
            {navItems.map((item) => (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
                  asChild
                  isActive={pathname === item.href}
                >
                  <a href={item.href} aria-current={pathname === item.href ? "page" : undefined}>
                    <item.icon size={16} aria-hidden="true" />
                    <span>{item.label}</span>
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  )
}
```

### Pattern 4: Zustand Agent Store with Persist

**What:** Singleton store with persist middleware. MockDataBootstrap seeds it on mount.

**When to use:** Any client-side global state that must survive route navigation.

```typescript
// Source: zustand.docs.pmnd.rs/learn/guides/nextjs (adapted)
// src/stores/use-agent-store.ts
// Note: No "use client" on the store file — add it in consuming components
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
    // Only seed if store is empty (respects persist)
    if (agents.length === 0) {
      setAgents(mockAgents)
    }
  }, [agents.length, setAgents])

  return null
}
```

### Pattern 5: Agent Type and Mock Data Contract

**What:** The canonical Agent type per UI-SPEC. Mock data must conform exactly.

```typescript
// Source: 01-UI-SPEC.md (project canonical contract)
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

### Pattern 6: Biome Configuration (Claude's Discretion)

**What:** Minimal Biome config for TypeScript + React. Generated by `create-next-app --biome` but may need tweaks.

```json
{
  "$schema": "https://biomejs.dev/schemas/2.5.4/schema.json",
  "organizeImports": {
    "enabled": true
  },
  "linter": {
    "enabled": true,
    "rules": {
      "recommended": true
    }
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

**Note:** React domain rules (`react/...`) are auto-detected when `react` is in `package.json` dependencies in Biome 2.x. No manual domain enablement needed. [ASSUMED]

### Anti-Patterns to Avoid

- **Using `@theme {}` instead of `@theme inline {}`:** CSS vars baked at build time; dark mode silently does nothing.
- **Putting `suppressHydrationWarning` on `<body>` instead of `<html>`:** next-themes sets the class on `<html>`, causing hydration mismatch on body.
- **Running `npx create-next-app@latest`:** Installs Next.js 16.x (not 15.x as decided).
- **Using `--no-eslint` flag:** Does not exist in Next.js 15.x+; use `--biome` directly.
- **Creating `SidebarProvider` in a nested layout instead of root layout:** Sidebar state resets on route navigation.
- **Seeding Zustand store unconditionally in `MockDataBootstrap`:** Overwrites persisted state on every refresh. Check `agents.length === 0` first.
- **Adding `"use client"` to the store file:** Store files are modules, not components. `"use client"` goes in the component that uses the hook.
- **Installing shadcn components before running `npx shadcn init`:** `components.json` must exist first.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| FOUC prevention | Custom `<script>` in `<head>` | `next-themes` ThemeProvider | next-themes script handles localStorage, system preference, and RSC streaming correctly |
| Active route detection | Manual URL string comparison | `usePathname()` from `next/navigation` | Handles dynamic segments, query strings, parallel routes |
| Sidebar overflow scroll | Custom scrollbar CSS | shadcn `scroll-area` component | Cross-browser scroll normalization with Radix UI |
| Tailwind class merging | Custom string concat | `cn()` via clsx + tailwind-merge | Order-dependent Tailwind classes need merge logic |
| Status badges | Custom div with inline styles | shadcn `badge` component | Accessible, variant-driven, consistent sizing |

**Key insight:** The main hand-roll risk in this phase is dark mode — it looks simple but FOUC bugs are subtle and environment-dependent. Always use `next-themes`.

---

## Common Pitfalls

### Pitfall 1: Next.js Version Mismatch
**What goes wrong:** `npx create-next-app@latest` installs Next.js 16.x (current latest), not 15.x as planned. All other phases are designed for 15.x APIs.
**Why it happens:** The `latest` dist-tag has moved to 16.x as of 2026-07-01.
**How to avoid:** Use `npx create-next-app@15` explicitly. Verify with `npm view next@15 version` (15.5.20).
**Warning signs:** `package.json` shows `"next": "^16.x.x"` after scaffolding.

### Pitfall 2: Tailwind v4 Dark Mode Tokens Not Applying
**What goes wrong:** Dark mode CSS vars defined in `@theme {}` don't respond to `.dark` class. Everything looks the same in both modes.
**Why it happens:** Plain `@theme {}` in Tailwind v4 compiles custom properties as static values at build time — they cannot be overridden at runtime.
**How to avoid:** Use `@theme inline {}` instead of `@theme {}`. The `inline` keyword tells Tailwind to keep the property as a CSS variable reference at runtime.
**Warning signs:** Inspecting DevTools shows `--color-background` has a hardcoded value instead of `var(...)`.

### Pitfall 3: FOUC Despite Using next-themes
**What goes wrong:** White flash on first load even with ThemeProvider in place.
**Why it happens:** `suppressHydrationWarning` placed on `<body>` instead of `<html>`. next-themes modifies the `class` attribute on `<html>`, not `<body>`.
**How to avoid:** Put `suppressHydrationWarning` on the `<html>` element. Also ensure `disableTransitionOnChange` is set to prevent animated flash on hydration.
**Warning signs:** Flash persists despite ThemeProvider being present.

### Pitfall 4: Zustand Persist Hydration Mismatch
**What goes wrong:** React hydration error: "Text content does not match server-rendered HTML" when persist middleware restores state from localStorage.
**Why it happens:** Server renders with empty state; client hydrates with localStorage data. If the component renders data conditionally, the tree differs.
**How to avoid:** Seed data only in `useEffect` (client-side). Render a loading state or null for the first render cycle. The `MockDataBootstrap` pattern with `agents.length === 0` guard handles this correctly.
**Warning signs:** `Hydration failed` errors in the browser console after hard refresh.

### Pitfall 5: Biome CLI Flag Confusion
**What goes wrong:** Developer runs `create-next-app --no-eslint` expecting Biome setup.
**Why it happens:** The `--no-eslint` flag doesn't exist in Next.js 15.x+. If it exists at all, it's as `--no-linter` (skips linter setup entirely — no Biome config generated).
**How to avoid:** Use `--biome` flag directly. It generates `biome.json` and configures the project correctly in one step.
**Warning signs:** No `biome.json` in project root after scaffolding.

### Pitfall 6: shadcn Components Installed Before Init
**What goes wrong:** `npx shadcn add sidebar` fails with "components.json not found".
**Why it happens:** shadcn CLI needs `components.json` (generated by `npx shadcn init`) to know where to put components.
**How to avoid:** Always run `npx shadcn init` before any `npx shadcn add` command.
**Warning signs:** Error message: `Missing or invalid configuration file 'components.json'`.

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `--no-eslint` + manual Biome install | `--biome` flag in `create-next-app` | Next.js 15.5 / 2026 | Single flag handles everything |
| `tailwind.config.js` | CSS-first `@theme inline {}` in globals.css | Tailwind v4 (2025) | No config file; CSS-only tokens |
| `<html className="dark">` hardcoded | `next-themes` ThemeProvider + `forcedTheme` | 2024 | FOUC prevention + easy future toggle |
| Zustand v4 with `immer` middleware | Zustand v5 direct | 2024 | Simpler API; no immer needed for flat state |
| `create-next-app` defaults ESLint | ESLint or Biome selectable | Next.js 15.5 | `--biome` generates `biome.json` automatically |
| Next.js 15.x as `@latest` | Next.js **16.x** is `@latest` | 2026-07-01 | Must use `create-next-app@15` to get 15.x |

**Deprecated/outdated:**
- `tailwind.config.js`: Not used in Tailwind v4 (CSS-first config replaces it)
- `next lint` command: Showing deprecation warning in Next.js 15.5; will be removed in Next.js 16
- `--no-eslint` flag: Does not exist in Next.js 15.x+; use `--biome` or `--no-linter`

---

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | Biome 2.x auto-detects React domain rules from package.json | Code Examples (Pattern 6) | May need to manually enable React rules in biome.json; low risk — linter just less complete |
| A2 | The `(platform)` route group with a shared layout.tsx will correctly apply the sidebar to all nested routes without conflict | Architecture Patterns | Phase 2+ may need layout surgery if App Router route groups don't compose as expected |
| A3 | shadcn Sidebar `SidebarProvider` cookie persistence works without explicit server-side `headers()` import for this fixed-width setup | Code Examples (Pattern 3) | If cookie-based state fails, sidebar state resets on reload — low impact since Phase 1 sidebar is fixed-width only |

---

## Open Questions

1. **Next.js 15 vs 16 — Intentional or outdated?**
   - What we know: Project spec says 15.x; npm `latest` is now 16.2.10
   - What's unclear: Was 15.x chosen intentionally (LTS stability) or just the latest at spec time?
   - Recommendation: Use `create-next-app@15` to honor the locked decision. Flag for user confirmation if 16.x APIs become relevant.

2. **Route naming for stub pages**
   - What we know: D-04 says create stubs for Agent Editor, Playground, MCP Servers, Concierge; D-05 says use `(platform)/layout.tsx`
   - What's unclear: Exact route paths (e.g., `/agents`, `/agents/editor`, `/playground`, `/mcp`, `/concierge`)
   - Recommendation: Use `/agents`, `/playground`, `/mcp`, `/concierge` (short, predictable). Claude's discretion applies here per CONTEXT.md.

---

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | Next.js 15 | ✓ | v26.3.0 | — |
| npm | Package install | ✓ | 11.16.0 | — |
| npx / create-next-app | Project scaffold | ✓ | via npm | — |
| Git | Commits | ✓ | (repo exists) | — |

All required dependencies are available. No blockers.

---

## Validation Architecture

### Test Framework

Phase 1 is greenfield — no test infrastructure exists. Vitest is the standard for Next.js 15 App Router in 2026 (replaces Jest for new projects; faster, native ESM). [CITED: nextjs.org/docs/app/guides/testing/vitest]

**Limitation:** Vitest does NOT support async Server Components. Unit tests cover Client Components and stores. E2E (Playwright) covers navigation and FOUC.

| Property | Value |
|----------|-------|
| Framework | Vitest + React Testing Library |
| Config file | `vitest.config.mts` (Wave 0 gap) |
| Quick run command | `npx vitest run` |
| Full suite command | `npx vitest run --coverage` |

### Phase Requirements → Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| SHELL-01 | Dashboard renders 3+ agent cards from mock data | Unit (component) | `npx vitest run src/__tests__/agent-grid.test.tsx` | ❌ Wave 0 |
| SHELL-01 | Agent card shows name, model, status badge | Unit (component) | `npx vitest run src/__tests__/agent-card.test.tsx` | ❌ Wave 0 |
| SHELL-01 | mockAgents conforms to Agent type | Unit (type/data) | `npx vitest run src/__tests__/mock-agents.test.ts` | ❌ Wave 0 |
| SHELL-01 | Zustand store seeds correctly from MockDataBootstrap | Unit (store) | `npx vitest run src/__tests__/use-agent-store.test.ts` | ❌ Wave 0 |
| SHELL-02 | Sidebar nav marks active item based on current route | Unit (component) | `npx vitest run src/__tests__/app-sidebar.test.tsx` | ❌ Wave 0 |
| SHELL-03 | No FOUC — dark mode on initial load | Manual / Visual | N/A — visual inspection in browser | Manual only |

### Sampling Rate

- **Per task commit:** `npx vitest run` (all unit tests, ~5s)
- **Per wave merge:** `npx vitest run --coverage`
- **Phase gate:** Full suite green before `/gsd-verify-work`

### Wave 0 Gaps

- [ ] `src/__tests__/agent-grid.test.tsx` — covers SHELL-01 (card rendering)
- [ ] `src/__tests__/agent-card.test.tsx` — covers SHELL-01 (card content)
- [ ] `src/__tests__/mock-agents.test.ts` — covers SHELL-01 (data contract)
- [ ] `src/__tests__/use-agent-store.test.ts` — covers SHELL-01 (store seeding)
- [ ] `src/__tests__/app-sidebar.test.tsx` — covers SHELL-02 (active state)
- [ ] `vitest.config.mts` — framework config
- [ ] Framework install: `npm install -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom`

---

## Security Domain

> `security_enforcement: true`, `security_asvs_level: 1` in config.json.

Phase 1 is a pure frontend prototype with mock data. No authentication, no APIs, no user input forms, no sensitive data.

### Applicable ASVS Categories (Level 1)

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | No | No auth in prototype |
| V3 Session Management | No | No sessions |
| V4 Access Control | No | No protected routes |
| V5 Input Validation | No | No user input forms in Phase 1 |
| V6 Cryptography | No | No crypto operations |

### Known Threat Patterns (Frontend Prototypes)

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| XSS via mock data rendered as HTML | Tampering | React's JSX escapes by default; never use `dangerouslySetInnerHTML` with mock data |
| Sensitive data in localStorage (persist) | Information Disclosure | Mock data only — no PII, no secrets. The persist store is safe. |
| next-themes inline script | Tampering | next-themes blocking script is bundled library code, not user-generated — safe |

**Security verdict for Phase 1:** No security blockers. Standard React/Next.js defaults are sufficient.

---

## Project Constraints (from CLAUDE.md)

| Directive | Category | Impact on Phase 1 |
|-----------|----------|-------------------|
| Stack: Next.js + Tailwind — não negociável | Required | Use Next.js 15.x + Tailwind 4.x, no substitutions |
| Dark mode como padrão | Required | `forcedTheme="dark"` in ThemeProvider |
| Dados mockados, sem backend real | Required | All data from `lib/mock/`; no API calls |
| Biome como linter/formatter | Required | `--biome` flag in create-next-app |
| `src/` directory | Required | `--src-dir` flag in create-next-app |
| shadcn/ui New York style + Zinc color | Required | Select during `npx shadcn init` |
| Avatar, Dialog, Sheet, Dropdown — DO NOT INSTALL | Prohibited | Skip these shadcn components in Phase 1 |
| Sidebar collapse — deferred | Prohibited | Fixed width only; no collapsible behavior |

---

## Sources

### Primary (MEDIUM confidence — verified via official docs)

- [nextjs.org/docs/app/api-reference/cli/create-next-app](https://nextjs.org/docs/app/api-reference/cli/create-next-app) — CLI flags verified (`--biome`, `--turbopack`, `--src-dir`)
- [ui.shadcn.com/docs/components/sidebar](https://ui.shadcn.com/docs/components/sidebar) — Sidebar component API, `isActive` prop, layout pattern
- [zustand.docs.pmnd.rs/learn/guides/nextjs](https://zustand.docs.pmnd.rs/learn/guides/nextjs) — Next.js App Router store patterns, hydration warnings
- [nextjs.org/docs/app/guides/testing/vitest](https://nextjs.org/docs/app/guides/testing/vitest) — Official Vitest setup guide for Next.js

### Secondary (LOW confidence — websearch verified)

- [devencyclopedia.com/blog/nextjs-dark-mode-without-flash](https://devencyclopedia.com/blog/nextjs-dark-mode-without-flash) — next-themes FOUC prevention pattern
- [biomejs.dev/reference/configuration](https://biomejs.dev/reference/configuration/) — Biome config schema
- [iifx.dev — Enabling Class-Based Dark Mode with Next 15, next-themes, and Tailwind 4](https://iifx.dev/en/articles/456423217/solved-enabling-class-based-dark-mode-with-next-15-next-themes-and-tailwind-4) — @theme inline gotcha
- npm registry: `npm view next@15 version`, `npm view zustand version`, etc. — all package versions verified

### Tertiary (LOW confidence — training knowledge)

- Biome React domain auto-detection behavior [ASSUMED]
- App Router `(platform)` route group composition behavior [ASSUMED]

---

## Metadata

**Confidence breakdown:**
- Standard stack: MEDIUM — versions verified via npm registry; flags verified via official Next.js docs
- Architecture: MEDIUM — patterns verified via official shadcn/Zustand docs; structure is project-specific [ASSUMED]
- Pitfalls: MEDIUM — Tailwind v4 @theme inline gotcha and Next.js version flag verified; others from community sources

**Research date:** 2026-07-17
**Valid until:** 2026-08-17 (stable ecosystem; main risk is Next.js 15 → 16 migration window)
