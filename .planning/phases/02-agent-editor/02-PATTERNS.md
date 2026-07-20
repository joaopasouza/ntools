# Phase 2: Agent Editor — Pattern Map

**Mapped:** 2026-07-17
**Files analyzed:** 9 new/modified files
**Analogs found:** 7 / 9

---

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `src/app/(platform)/agents/[id]/edit/page.tsx` | route/page | request-response | `src/app/(platform)/agents/page.tsx` | role-match |
| `src/app/(platform)/agents/page.tsx` | route/page | CRUD | `src/app/(platform)/agents/page.tsx` (self, modify) | self |
| `src/components/editor/agent-editor-client.tsx` | component | event-driven | `src/components/dashboard/agent-grid.tsx` | role-match |
| `src/components/editor/live-preview-card.tsx` | component | transform | `src/components/dashboard/agent-card.tsx` | exact |
| `src/components/editor/yaml-json-toggle.tsx` | component | event-driven | `src/components/dashboard/agent-grid.tsx` (Button pattern) | partial |
| `src/components/editor/error-banner.tsx` | component | transform | `src/components/dashboard/agent-card.tsx` (conditional render) | partial |
| `src/components/ui/sonner.tsx` | utility/ui | request-response | none (shadcn CLI output) | no-analog |
| `src/stores/use-agent-store.ts` | store | CRUD | `src/stores/use-agent-store.ts` (self, modify) | self |
| `src/lib/mock/agent-template.ts` | utility | transform | `src/lib/mock/agents.ts` | exact |

---

## Pattern Assignments

### `src/app/(platform)/agents/[id]/edit/page.tsx` (route/page, request-response)

**Analog:** `src/app/(platform)/agents/page.tsx` (pattern reference) + Next.js App Router docs

**Core pattern — dynamic route with `next/dynamic` for browser-only components:**
```tsx
// next/dynamic with ssr: false is mandatory — CodeMirror uses navigator in module scope
import dynamic from 'next/dynamic'

const AgentEditorClient = dynamic(
  () => import('@/components/editor/agent-editor-client'),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full items-center justify-center">
        <span className="text-muted-foreground text-sm">Loading editor...</span>
      </div>
    ),
  }
)

export default async function AgentEditorPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <AgentEditorClient agentId={id} />
}
```

**Key rules:**
- No `"use client"` — this is a Server Component
- `params` is a `Promise` in Next.js 15 App Router — must be `await`ed
- Do NOT call `next/dynamic` inside a Client Component to avoid SSR of the dynamic import

---

### `src/app/(platform)/agents/page.tsx` (route/page, CRUD — MODIFY)

**Analog:** `src/components/dashboard/agent-grid.tsx` (lines 1–32) + `src/components/dashboard/agent-card.tsx`

**Current file** (lines 1–8): is a stub. Phase 2 replaces it with a full agent listing page.

**Import pattern from `agent-grid.tsx`** (lines 1–5):
```tsx
'use client'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAgentStore } from '@/stores/use-agent-store'
import { AgentCard } from './agent-card'
```

**Store access pattern from `agent-grid.tsx`** (line 7):
```tsx
const agents = useAgentStore((s) => s.agents)
```

**Navigation pattern — use `next/link`, never `<a>`:**
```tsx
import Link from 'next/link'
// ...
<Link href={`/agents/${agent.id}/edit`}>Edit</Link>
```

**New Agent button pattern — create draft then navigate:**
```tsx
import { useRouter } from 'next/navigation'
const router = useRouter()

function handleNewAgent() {
  const id = crypto.randomUUID()
  // add draft to store first, then navigate
  useAgentStore.getState().updateAgent(id, {
    id,
    name: 'New Agent',
    model: 'gpt-4o',
    status: 'draft',
    systemPrompt: 'You are a helpful assistant.',
    tools: [],
    createdAt: new Date().toISOString(),
  })
  router.push(`/agents/${id}/edit`)
}
```

---

### `src/components/editor/agent-editor-client.tsx` (component, event-driven)

**Analog:** `src/components/dashboard/agent-grid.tsx` (store access, client component pattern)

**`"use client"` + store access pattern from `agent-grid.tsx`** (lines 1–7):
```tsx
'use client'
import { useAgentStore } from '@/stores/use-agent-store'

// Selector pattern — subscribe only to what you need
const agents = useAgentStore((s) => s.agents)
```

**Redirect-on-invalid pattern (D-07):**
```tsx
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

const router = useRouter()
const agent = useAgentStore((s) => s.agents.find((a) => a.id === agentId))

useEffect(() => {
  if (!agent) {
    router.replace('/agents')
  }
}, [agent, router])
```

**Local state (never put editorValue in Zustand — see RESEARCH pitfall 3):**
```tsx
const [editorValue, setEditorValue] = useState<string>('')
const [editorMode, setEditorMode] = useState<'yaml' | 'json'>('yaml')
const [parseError, setParseError] = useState<string | null>(null)
const [lastValidParsed, setLastValidParsed] = useState<Partial<Agent>>({})
```

**Dirty flag — derived from string comparison (D-13):**
```tsx
import * as yaml from 'js-yaml'
import { useMemo } from 'react'

const savedYaml = useMemo(() => {
  if (!agent) return ''
  const { id, createdAt, ...editableFields } = agent
  return yaml.dump(editableFields)
}, [agent])

const isDirty = useMemo(() => {
  try {
    if (editorMode === 'yaml') {
      return editorValue !== savedYaml
    }
    const currentObj = JSON.parse(editorValue)
    const savedObj = yaml.load(savedYaml)
    return JSON.stringify(currentObj) !== JSON.stringify(savedObj)
  } catch {
    return true
  }
}, [editorValue, savedYaml, editorMode])
```

**onSave handler:**
```tsx
import { toast } from 'sonner'

function handleSave() {
  updateAgent(agentId, { ...lastValidParsed, status: 'active' })
  toast.success('Agent published successfully')
}
```

**Header dirty flag display (D-04):**
```tsx
<h1 className="text-lg font-semibold text-foreground">
  {agent?.name ?? 'Agent'}
  {isDirty && <span className="ml-1.5 text-orange-400">•</span>}
</h1>
```

---

### `src/components/editor/live-preview-card.tsx` (component, transform)

**Analog:** `src/components/dashboard/agent-card.tsx` (lines 1–46) — same Card/Badge primitives, different fields

**Import pattern from `agent-card.tsx`** (lines 1–4):
```tsx
'use client'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import type { Agent } from '@/types/agent'
```

**Card composition pattern from `agent-card.tsx`** (lines 25–46):
```tsx
<Card className="bg-card border border-border rounded-lg p-6">
  <CardHeader className="p-0 mb-3">
    <h2 className="text-lg font-semibold text-foreground">{name}</h2>
    <Badge variant="secondary" className="text-xs font-semibold">{model}</Badge>
  </CardHeader>
  <CardContent className="p-0">
    <p className="text-sm text-muted-foreground">{truncatedPrompt}</p>
  </CardContent>
</Card>
```

**Truncation pattern for systemPrompt (D-09 — ~120 chars):**
```tsx
const MAX_PROMPT_LENGTH = 120
const truncatedPrompt =
  (systemPrompt?.length ?? 0) > MAX_PROMPT_LENGTH
    ? `${systemPrompt!.slice(0, MAX_PROMPT_LENGTH)}...`
    : systemPrompt ?? ''
```

**Tools count display (D-09):**
```tsx
<p className="text-xs text-muted-foreground mt-2">
  {tools?.length ?? 0} tools configured
</p>
```

**Props — accepts `Partial<Agent>` (D-10, never empty on parse error):**
```tsx
interface LivePreviewCardProps {
  agent: Partial<Agent>  // lastValidParsed — never undefined, only stale
}
```

---

### `src/components/editor/yaml-json-toggle.tsx` (component, event-driven)

**Analog:** `src/components/dashboard/agent-grid.tsx` — Button usage pattern

**Button import from `agent-grid.tsx`** (line 3):
```tsx
import { Button } from '@/components/ui/button'
```

**Toggle pill pattern (tab switcher "YAML" / "JSON"):**
```tsx
'use client'
import { Button } from '@/components/ui/button'

type EditorMode = 'yaml' | 'json'

interface YamlJsonToggleProps {
  mode: EditorMode
  onChange: (mode: EditorMode) => void
}

export function YamlJsonToggle({ mode, onChange }: YamlJsonToggleProps) {
  return (
    <div className="flex gap-1 p-1 rounded-md bg-muted">
      {(['yaml', 'json'] as const).map((m) => (
        <Button
          key={m}
          variant={mode === m ? 'default' : 'ghost'}
          size="sm"
          className="h-6 px-3 text-xs uppercase"
          onClick={() => onChange(m)}
        >
          {m.toUpperCase()}
        </Button>
      ))}
    </div>
  )
}
```

---

### `src/components/editor/error-banner.tsx` (component, transform)

**Analog:** Conditional render pattern from `agent-grid.tsx` (lines 10–23, empty state block)

**Pattern — conditional render with early null return:**
```tsx
interface ErrorBannerProps {
  message: string | null
}

export function ErrorBanner({ message }: ErrorBannerProps) {
  if (!message) return null

  return (
    <div
      role="alert"
      className="flex items-start gap-2 rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400"
    >
      <span className="font-semibold">Parse error:</span>
      <span className="font-mono break-all">{message}</span>
    </div>
  )
}
```

**No `"use client"` needed if purely presentational (no hooks, no handlers).** Add if parent is a Server Component, otherwise inherit.

---

### `src/stores/use-agent-store.ts` (store, CRUD — MODIFY)

**Analog:** Self — existing file (lines 1–23)

**Current store** (lines 1–23): add `updateAgent` action and its type.

**Existing pattern to extend** (lines 6–11):
```typescript
// src/stores/use-agent-store.ts (lines 1-4)
// NO "use client" — this is a module, not a component
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Agent } from '@/types/agent'
```

**New interface entry** (add after `setSelectedAgentId` line 10):
```typescript
updateAgent: (id: string, updates: Partial<Agent>) => void
```

**New action** (add after `setSelectedAgentId` implementation):
```typescript
updateAgent: (id, updates) =>
  set((state) => ({
    agents: state.agents.map((a) =>
      a.id === id ? { ...a, ...updates } : a
    ),
  })),
```

**Full updated store** (for reference):
```typescript
// src/stores/use-agent-store.ts — NO "use client"
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Agent } from '@/types/agent'

interface AgentState {
  agents: Agent[]
  setAgents: (agents: Agent[]) => void
  selectedAgentId: string | null
  setSelectedAgentId: (id: string | null) => void
  updateAgent: (id: string, updates: Partial<Agent>) => void
}

export const useAgentStore = create<AgentState>()(
  persist(
    (set) => ({
      agents: [],
      setAgents: (agents) => set({ agents }),
      selectedAgentId: null,
      setSelectedAgentId: (id) => set({ selectedAgentId: id }),
      updateAgent: (id, updates) =>
        set((state) => ({
          agents: state.agents.map((a) =>
            a.id === id ? { ...a, ...updates } : a
          ),
        })),
    }),
    { name: 'ntools-agent-store' }
  )
)
```

---

### `src/lib/mock/agent-template.ts` (utility, transform)

**Analog:** `src/lib/mock/agents.ts` (lines 1–31)

**Import pattern from `agents.ts`** (line 1):
```typescript
import type { Agent } from '@/types/agent'
```

**Factory function pattern** (no `"use client"`, pure module):
```typescript
import type { Agent } from '@/types/agent'

export function createDraftAgent(id: string): Agent {
  return {
    id,
    name: 'New Agent',
    model: 'gpt-4o',
    status: 'draft',
    systemPrompt: 'You are a helpful assistant.',
    tools: [],
    createdAt: new Date().toISOString(),
  }
}

export const DEFAULT_AGENT_YAML = `name: New Agent
model: gpt-4o
systemPrompt: You are a helpful assistant.
tools: []
`
```

---

## Test File Patterns

### `src/__tests__/use-agent-store.test.ts` (MODIFY — add updateAgent tests)

**Analog:** Existing `src/__tests__/use-agent-store.test.ts` (lines 1–42)

**Existing test structure to follow** (lines 1–5):
```typescript
import { beforeEach, describe, expect, it } from 'vitest'
import { mockAgents } from '@/lib/mock'
import { useAgentStore } from '@/stores/use-agent-store'

describe('useAgentStore', () => {
  beforeEach(() => {
    useAgentStore.setState({ agents: [], selectedAgentId: null })
  })
  // ...
})
```

**New tests to append inside the describe block:**
```typescript
it('updateAgent updates a specific agent by id', () => {
  useAgentStore.getState().setAgents(mockAgents)
  useAgentStore.getState().updateAgent('agent-001', { name: 'Updated Bot', status: 'active' })
  const { agents } = useAgentStore.getState()
  const updated = agents.find((a) => a.id === 'agent-001')
  expect(updated?.name).toBe('Updated Bot')
  expect(updated?.status).toBe('active')
})

it('updateAgent does not affect other agents', () => {
  useAgentStore.getState().setAgents(mockAgents)
  useAgentStore.getState().updateAgent('agent-001', { name: 'Changed' })
  const { agents } = useAgentStore.getState()
  expect(agents.find((a) => a.id === 'agent-002')?.name).toBe('Code Reviewer')
})
```

### `src/__tests__/yaml-parser.test.ts` (NEW)

**Analog:** `src/__tests__/use-agent-store.test.ts` — pure function test structure

**Pattern:**
```typescript
import { describe, expect, it } from 'vitest'
// Import the parseYaml and convertContent functions from their module
// (extract these as pure functions from agent-editor-client.tsx)

describe('parseYaml', () => {
  it('returns ok:true for valid YAML object', () => { ... })
  it('returns ok:false for invalid YAML', () => { ... })
  it('returns ok:true with empty data for empty string', () => { ... })
  it('returns ok:false for YAML array (not object)', () => { ... })
})

describe('convertContent', () => {
  it('converts YAML to JSON round-trip without data loss', () => { ... })
  it('converts JSON to YAML round-trip without data loss', () => { ... })
  it('returns ok:false on parse error', () => { ... })
})
```

### `src/__tests__/live-preview-card.test.tsx` (NEW)

**Analog:** `src/__tests__/agent-card.test.tsx` (lines 1–71)

**Import and structure pattern from `agent-card.test.tsx`** (lines 1–5):
```tsx
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { LivePreviewCard } from '@/components/editor/live-preview-card'
import type { Agent } from '@/types/agent'
```

**Test fixture pattern from `agent-card.test.tsx`** (lines 6–14):
```tsx
const partialAgent: Partial<Agent> = {
  name: 'Test Agent',
  model: 'gpt-4o',
  systemPrompt: 'A short prompt.',
  tools: ['tool-a', 'tool-b'],
}
```

**Test structure to follow:**
```tsx
describe('LivePreviewCard', () => {
  it('renders agent name as heading', () => { ... })
  it('renders model badge', () => { ... })
  it('truncates systemPrompt at 120 chars', () => { ... })
  it('renders tools count text', () => { ... })
  it('renders "0 tools configured" when tools is empty', () => { ... })
})
```

### `src/__tests__/dirty-flag.test.ts` (NEW)

**Analog:** `src/__tests__/use-agent-store.test.ts` — pure function test structure

```typescript
import { describe, expect, it } from 'vitest'
// Import computeIsDirty (or equivalent pure function) from editor module

describe('dirty flag', () => {
  it('is false when editorValue matches savedYaml', () => { ... })
  it('is true when editorValue differs from savedYaml', () => { ... })
  it('is true when YAML has a parse error', () => { ... })
})
```

---

## Shared Patterns

### `"use client"` placement
**Source:** `src/components/dashboard/agent-card.tsx` line 1, `src/components/dashboard/agent-grid.tsx` line 1
**Apply to:** `agent-editor-client.tsx`, `live-preview-card.tsx`, `yaml-json-toggle.tsx`, `agent-grid.tsx` (agents page list component)
**Rule:** Add `'use client'` as the **first line** of any file that uses hooks (`useState`, `useEffect`, `useMemo`, `useRouter`, Zustand selectors) or event handlers. Store files (`use-agent-store.ts`) and pure utilities (`agent-template.ts`) do NOT get `"use client"`.

### Store access (Zustand selector)
**Source:** `src/components/dashboard/agent-grid.tsx` line 7
```tsx
const agents = useAgentStore((s) => s.agents)
```
**Apply to:** `agent-editor-client.tsx`, `agents/page.tsx` list component
**Rule:** Always use selector form `useAgentStore((s) => s.field)`, not `useAgentStore()` to avoid full-store re-renders.

### shadcn component imports
**Source:** `src/components/dashboard/agent-card.tsx` lines 2–3
```tsx
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
```
**Apply to:** `live-preview-card.tsx`, `error-banner.tsx`
**Rule:** Import from `@/components/ui/*` (path alias). Never from `shadcn/ui` directly (shadcn copies files into the project).

### Icon import
**Source:** `src/components/dashboard/agent-grid.tsx` line 2
```tsx
import { Plus } from 'lucide-react'
```
**Apply to:** Any file needing icons (editor toolbar, error icon in banner)
**Rule:** Use `lucide-react`. Always pass `aria-hidden="true"` on decorative icons.

### Path alias
**Source:** All existing files
```tsx
import { ... } from '@/components/...'
import { ... } from '@/stores/...'
import { ... } from '@/lib/...'
import type { ... } from '@/types/...'
```
**Apply to:** All new files. Never use relative paths like `../../stores/`.

### Toaster in layout
**Source:** `src/app/layout.tsx` — pattern to follow (ThemeProvider already there)
**Apply to:** `src/app/layout.tsx` (modify) or `src/app/(platform)/layout.tsx`
```tsx
import { Toaster } from '@/components/ui/sonner'
// Inside the layout body:
<Toaster position="bottom-right" />
```

---

## No Analog Found

| File | Role | Data Flow | Reason |
|------|------|-----------|--------|
| `src/components/ui/sonner.tsx` | utility/ui | request-response | Generated by `npx shadcn@latest add sonner`; no hand-roll; no existing analog |

---

## Metadata

**Analog search scope:** `src/` (all .tsx and .ts files — 34 files scanned)
**Files scanned:** 34
**Pattern extraction date:** 2026-07-17
