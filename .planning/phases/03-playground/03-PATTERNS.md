# Phase 3: Playground — Pattern Map

**Mapped:** 2026-07-20
**Files analyzed:** 11 new/modified files
**Analogs found:** 10 / 11

---

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `src/app/(platform)/playground/page.tsx` | route (RSC wrapper) | request-response | `src/app/(platform)/agents/[id]/edit/page.tsx` | role-match |
| `src/components/playground/playground-client.tsx` | component (root client) | event-driven | `src/components/editor/agent-editor-client.tsx` | exact |
| `src/components/playground/playground-header.tsx` | component (header) | request-response | `src/components/editor/agent-editor-client.tsx` lines 196–218 | exact (inline extraction) |
| `src/components/playground/agent-selector.tsx` | component (form) | request-response | `src/components/editor/agent-editor-client.tsx` Select pattern | exact |
| `src/components/playground/chat-panel.tsx` | component | event-driven | `src/components/editor/agent-editor-client.tsx` left Panel | role-match |
| `src/components/playground/message-bubble.tsx` | component | request-response | no direct analog | no-analog |
| `src/components/playground/chat-input.tsx` | component (form) | request-response | `src/components/editor/agent-editor-client.tsx` Textarea | role-match |
| `src/components/playground/trace-panel.tsx` | component | event-driven | `src/components/editor/agent-editor-client.tsx` right Panel | role-match |
| `src/components/playground/trace-step-card.tsx` | component | event-driven | no direct analog (collapsible card) | no-analog |
| `src/components/playground/metrics-panel.tsx` | component | batch | `src/lib/mock/agents.ts` (data shape) | partial |
| `src/hooks/use-streaming-simulation.ts` | hook | event-driven | `src/hooks/use-mobile.ts` (hook structure) | partial |
| `src/stores/use-playground-store.ts` | store | CRUD | `src/stores/use-agent-store.ts` | exact |
| `src/lib/mock/playground-responses.ts` | utility (mock data) | batch | `src/lib/mock/agents.ts` | exact |
| `src/__tests__/use-playground-store.test.ts` | test | CRUD | `src/__tests__/use-agent-store.test.ts` | exact |
| `src/__tests__/use-streaming-simulation.test.ts` | test | event-driven | `src/__tests__/use-agent-store.test.ts` (structure) | role-match |
| `src/__tests__/trace-step-card.test.tsx` | test | request-response | `src/__tests__/agent-card.test.tsx` | role-match |
| `src/__tests__/metrics-panel.test.tsx` | test | batch | `src/__tests__/agent-card.test.tsx` | role-match |

---

## Pattern Assignments

### `src/app/(platform)/playground/page.tsx` (route, RSC wrapper)

**Analog:** `src/components/editor/agent-editor-client.tsx` (RSC wrapping pattern)

**Pattern — RSC with Suspense for useSearchParams** (RESEARCH.md Pattern 1):
```typescript
import { Suspense } from 'react'
import { PlaygroundClient } from '@/components/playground/playground-client'

export default function PlaygroundPage() {
  return (
    <Suspense fallback={<div className="h-full bg-background" />}>
      <PlaygroundClient />
    </Suspense>
  )
}
```

Note: No `"use client"` directive — this is a pure RSC. The Suspense boundary is mandatory for Next.js 15 when a child uses `useSearchParams()`.

---

### `src/components/playground/playground-client.tsx` (component, event-driven)

**Analog:** `src/components/editor/agent-editor-client.tsx`

**Imports pattern** (lines 1–42):
```typescript
'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels'
import type { ImperativePanelHandle } from 'react-resizable-panels'
import { cn } from '@/lib/utils'
import { useAgentStore } from '@/stores/use-agent-store'
import { usePlaygroundStore } from '@/stores/use-playground-store'
import { useStreamingSimulation } from '@/hooks/use-streaming-simulation'
import { mockPlaygroundResponses } from '@/lib/mock/playground-responses'
```

**Root div pattern** (line 191):
```typescript
<div className="flex h-full flex-col min-h-0">
```
This is the exact pattern from `agent-editor-client.tsx` line 191 — establishes height context within the platform layout's `flex-1 overflow-y-auto` container.

**PanelGroup / split-pane pattern** (lines 224–369):
```typescript
<PanelGroup
  direction="horizontal"
  autoSaveId="playground"     // ← "playground" not "agent-editor"
  className="flex-1 min-h-0"
>
  <Panel defaultSize={60} className="flex flex-col overflow-hidden">
    {/* ChatPanel */}
  </Panel>

  <PanelResizeHandle className="w-2 group flex items-center justify-center bg-border hover:bg-blue-500/30 transition-colors duration-150">
    <div className="w-0.5 h-8 rounded-full bg-muted-foreground/30 group-hover:bg-blue-500/50" />
  </PanelResizeHandle>

  <Panel
    ref={tracePanelRef}
    defaultSize={40}
    minSize={15}
    collapsible
    collapsedSize={0}
    onCollapse={() => setIsTraceCollapsed(true)}
    onExpand={() => setIsTraceCollapsed(false)}
    className="flex flex-col overflow-hidden"
  >
    {/* TracePanel */}
  </Panel>
</PanelGroup>
```

**ImperativePanelHandle collapse pattern** (RESEARCH.md Pattern 4 — verified against react-resizable-panels@3.0.6 installed):
```typescript
const tracePanelRef = useRef<ImperativePanelHandle>(null)
const [isTraceCollapsed, setIsTraceCollapsed] = useState(false)

function toggleTrace() {
  if (isTraceCollapsed) {
    tracePanelRef.current?.expand()
  } else {
    tracePanelRef.current?.collapse()
  }
}
```

**Keyboard handler cleanup pattern** (lines 172–181):
```typescript
useEffect(() => {
  const handler = (e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 's') {
      e.preventDefault()
      // ...
    }
  }
  window.addEventListener('keydown', handler)
  return () => window.removeEventListener('keydown', handler)
}, [/* deps */])
```
Use the same cleanup pattern for any keyboard shortcuts in PlaygroundClient.

---

### `src/components/playground/playground-header.tsx` (component, request-response)

**Analog:** `src/components/editor/agent-editor-client.tsx` lines 196–218 (header block)

**Header pattern** (lines 196–218):
```typescript
<header className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-background px-4">
  <div className="flex items-center gap-3">
    <Link
      href="/agents"
      className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'flex items-center gap-1')}
    >
      <ChevronLeft size={16} aria-hidden="true" />
      Back
    </Link>
    <h1 className="text-lg font-semibold text-foreground">
      {agent?.name}
    </h1>
    {/* Add model badge here: <Badge>{agent.model}</Badge> */}
  </div>
  <div className="flex items-center gap-2">
    {/* Clear button + Back to editor link */}
  </div>
</header>
```

Key: `shrink-0` prevents the header from collapsing when content grows. `h-14` matches platform Topbar height for visual consistency.

---

### `src/components/playground/agent-selector.tsx` (component, request-response)

**Analog:** `src/components/editor/agent-editor-client.tsx` lines 256–275 (Select pattern)

**Select imports pattern** (lines 22–30):
```typescript
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
```

**Select usage pattern** (lines 256–274):
```typescript
<Select
  value={model}
  onValueChange={(val) => setModel(val as string)}
>
  <SelectTrigger className="w-full">
    <SelectValue />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="gpt-4o">gpt-4o</SelectItem>
  </SelectContent>
</Select>
```

For AgentSelector, adapt to: `onValueChange={(id) => router.replace(`/playground?agentId=${id}`)}` and populate items from `useAgentStore(s => s.agents)`.

---

### `src/components/playground/chat-panel.tsx` (component, event-driven)

**Analog:** `src/components/editor/agent-editor-client.tsx` left Panel block (lines 233–347)

**Scrollable container within Panel pattern** (lines 233–235):
```typescript
<Panel defaultSize={60} className="flex flex-col overflow-hidden">
  <div className="flex-1 overflow-y-auto p-4">
    {/* scrollable content */}
  </div>
</Panel>
```

For ChatPanel, the messages list must be `flex-1 overflow-y-auto` and the input must be `shrink-0` at the bottom:
```typescript
<Panel defaultSize={60} className="flex flex-col overflow-hidden min-h-0">
  <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4 min-h-0">
    {messages.map(msg => <MessageBubble key={msg.id} message={msg} />)}
    <div ref={messagesEndRef} />
  </div>
  <div className="shrink-0 border-t border-border p-4">
    <ChatInput onSend={handleSend} disabled={isStreaming} />
  </div>
</Panel>
```

**Auto-scroll pattern** (RESEARCH.md Pattern 5):
```typescript
const messagesEndRef = useRef<HTMLDivElement>(null)
useEffect(() => {
  messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
}, [messages.length]) // only on count change, NOT every char
```

---

### `src/components/playground/message-bubble.tsx` (component, request-response)

**No direct analog** — custom component. Use pattern from RESEARCH.md Code Examples:
```typescript
function MessageBubble({ message, isStreaming }: { message: PlaygroundMessage; isStreaming: boolean }) {
  const isLastAgent = message.role === 'agent' && isStreaming
  return (
    <div className={message.role === 'user'
      ? 'self-end bg-secondary rounded-lg px-4 py-3 max-w-[70%]'
      : 'self-start px-4 max-w-[85%]'
    }>
      <p className="text-sm text-foreground leading-relaxed">
        {message.content}
        {isLastAgent && <span className="animate-pulse text-primary">|</span>}
      </p>
    </div>
  )
}
```

`animate-pulse` is available via `tw-animate-css` import in `globals.css`.

---

### `src/components/playground/chat-input.tsx` (component, request-response)

**Analog:** `src/components/editor/agent-editor-client.tsx` Textarea + Button pattern (lines 282–302)

**Textarea pattern** (lines 282–292):
```typescript
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'

<Textarea
  id="chat-input"
  value={value}
  onChange={handleChange}
  placeholder="Send a message…"
  rows={1}
/>
<Button onClick={() => { onSend(value); setValue('') }} disabled={disabled || !value.trim()}>
  Send
</Button>
```

**Textarea auto-resize pattern** (RESEARCH.md Pattern 6):
```typescript
function handleChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
  setValue(e.target.value)
  const el = e.target
  el.style.height = 'auto'
  el.style.height = `${Math.min(el.scrollHeight, 120)}px`
}
```

---

### `src/components/playground/trace-panel.tsx` (component, event-driven)

**Analog:** `src/components/editor/agent-editor-client.tsx` right Panel + `YamlJsonToggle` pattern (lines 354–369)

**Right Panel with tabs pattern** (lines 358–369):
```typescript
<Panel defaultSize={40} minSize={15} className="flex flex-col overflow-hidden">
  {/* Tabs header (shadcn Tabs — add via npx shadcn add tabs) */}
  <div className="flex-1 overflow-y-auto">
    {/* tab content */}
  </div>
</Panel>
```

The drag handle must be identical to the editor pattern (lines 350–352):
```typescript
<PanelResizeHandle className="w-2 group flex items-center justify-center bg-border hover:bg-blue-500/30 transition-colors duration-150">
  <div className="w-0.5 h-8 rounded-full bg-muted-foreground/30 group-hover:bg-blue-500/50" />
</PanelResizeHandle>
```

---

### `src/components/playground/trace-step-card.tsx` (component, event-driven)

**No direct analog** — collapsible card pattern is new. Use pattern from RESEARCH.md Code Examples:
```typescript
import { useState } from 'react'
import { Wrench, Brain, CheckCircle, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

const STEP_ICONS = {
  tool_call: { icon: Wrench, color: 'text-blue-400' },
  llm_thinking: { icon: Brain, color: 'text-purple-400' },
  tool_result: { icon: CheckCircle, color: 'text-green-400' },
} as const

function TraceStepCard({ step }: { step: PlaygroundTraceStep }) {
  const [isOpen, setIsOpen] = useState(false) // collapsed by default — local state, NOT store
  const { icon: Icon, color } = STEP_ICONS[step.type]

  return (
    <div className="animate-in slide-in-from-top-2 duration-200 bg-card border border-border rounded-lg overflow-hidden">
      <button type="button" className="flex items-center gap-2 w-full px-3 py-2 text-left"
        onClick={() => setIsOpen(o => !o)}>
        <Icon className={cn('size-3.5 shrink-0', color)} />
        <span className="text-sm text-foreground">{step.name}</span>
        <span className="text-xs text-muted-foreground">•</span>
        <span className="text-xs text-muted-foreground">{step.latencyMs}ms</span>
        <ChevronDown className={cn('size-3.5 text-muted-foreground ml-auto transition-transform', isOpen && 'rotate-180')} />
      </button>
      {isOpen && (
        <div className="bg-accent/30 border-t border-border px-3 py-2">
          {step.type === 'llm_thinking'
            ? <p className="text-sm text-muted-foreground italic">{step.body}</p>
            : <pre className="font-mono text-xs text-foreground overflow-x-auto whitespace-pre-wrap">{step.body}</pre>
          }
        </div>
      )}
    </div>
  )
}
```

Critical: `isOpen` must be local `useState` — NOT in Zustand. Parent re-renders (on streaming tick or new step reveal) must NOT reset this state.

---

### `src/components/playground/metrics-panel.tsx` (component, batch)

**Analog:** `src/lib/mock/agents.ts` (data shape reference). No direct component analog.

Pattern: straightforward map over `metrics[]` from store. Each entry renders `input_tokens`, `output_tokens`, `cost`. Session total in footer:
```typescript
const metrics = usePlaygroundStore(s => s.metrics)
const totalInputTokens = metrics.reduce((acc, m) => acc + m.inputTokens, 0)
const totalOutputTokens = metrics.reduce((acc, m) => acc + m.outputTokens, 0)
```

---

### `src/hooks/use-streaming-simulation.ts` (hook, event-driven)

**Analog:** `src/hooks/use-mobile.ts` (hook file structure + useEffect cleanup)

**Hook structure pattern** (lines 1–19 of use-mobile.ts):
```typescript
import * as React from 'react'
// or: import { useCallback, useEffect, useRef } from 'react'

export function useStreamingSimulation() {
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Cleanup on unmount — same pattern as use-mobile.ts removeEventListener
  useEffect(() => () => {
    if (intervalRef.current !== null) clearInterval(intervalRef.current)
  }, [])

  const start = useCallback((response, callbacks) => {
    // stop previous
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
    let charIndex = 0        // ← let, NOT useState (avoids stale closure)
    let revealedCount = 0
    const text = response.text
    const steps = [...response.steps].sort((a, b) => a.revealAt - b.revealAt)

    intervalRef.current = setInterval(() => {
      if (charIndex < text.length) {
        charIndex++
        callbacks.onChar(text.slice(0, charIndex))
        const progress = charIndex / text.length
        while (revealedCount < steps.length && steps[revealedCount].revealAt <= progress) {
          callbacks.onStepReveal(steps[revealedCount++])
        }
      } else {
        clearInterval(intervalRef.current!)
        intervalRef.current = null
        while (revealedCount < steps.length) callbacks.onStepReveal(steps[revealedCount++])
        callbacks.onComplete()
      }
    }, 20)
  }, [])

  return { start, stop: /* cleanup fn */ }
}
```

---

### `src/stores/use-playground-store.ts` (store, CRUD)

**Analog:** `src/stores/use-agent-store.ts`

**Store structure pattern** (lines 1–44):
```typescript
// NO "use client" — module, not component (same as use-agent-store.ts)
import { create } from 'zustand'
// Note: NO persist middleware — playground state resets on refresh by design
```

**State initialization pattern** (lines 17–44):
```typescript
export const usePlaygroundStore = create<PlaygroundState>()((set) => ({
  // initial state values
  agentId: null,
  messages: [],
  // ...

  // actions follow the same (set) => pattern as useAgentStore
  addMessage: (msg) => set((s) => ({ messages: [...s.messages, msg] })),
  updateLastAgentMessage: (content) => set((s) => {
    const msgs = [...s.messages]
    const last = msgs[msgs.length - 1]
    if (last?.role === 'agent') msgs[msgs.length - 1] = { ...last, content }
    return { messages: msgs }
  }),
}))
```

Key differences from `use-agent-store.ts`: no `persist()` wrapper, no `_hasHydrated` flag.

---

### `src/lib/mock/playground-responses.ts` (utility, batch)

**Analog:** `src/lib/mock/agents.ts`

**Mock data file structure** (lines 1–30 of agents.ts):
```typescript
import type { Agent } from '@/types/agent'   // ← import the domain type

export const mockAgents: Agent[] = [         // ← named export, typed array
  {
    id: 'agent-001',
    // ...
  },
]
```

Apply same pattern:
```typescript
import type { MockPlaygroundResponse } from './playground-responses' // self-referential type

export const mockPlaygroundResponses: MockPlaygroundResponse[] = [
  {
    text: "...",  // 75–150 chars to hit 1.5–3s at 20ms/char
    steps: [...],
    metrics: { inputTokens: 128, outputTokens: 47, cost: '$0.0012' },
  },
  // ... 3–5 more entries
]
```

Also add export to `src/lib/mock/index.ts` (same pattern as `agents.ts` is exported).

---

### Test files (`src/__tests__/use-playground-store.test.ts`, `use-streaming-simulation.test.ts`, `trace-step-card.test.tsx`, `metrics-panel.test.tsx`)

**Analog:** `src/__tests__/use-agent-store.test.ts`

**Test structure pattern** (lines 1–9):
```typescript
import { beforeEach, describe, expect, it } from 'vitest'
import { usePlaygroundStore } from '@/stores/use-playground-store'

describe('usePlaygroundStore', () => {
  beforeEach(() => {
    // Reset store to clean state — same pattern as use-agent-store.test.ts line 8
    usePlaygroundStore.setState({
      agentId: null, messages: [], revealedSteps: [], metrics: [], mockIndex: 0
    })
  })

  it('clearConversation() empties messages, revealedSteps, and metrics', () => {
    // ... test body
  })
})
```

**Timer mocking for streaming tests** (from RESEARCH.md Validation Architecture):
```typescript
import { vi, beforeEach, afterEach } from 'vitest'

beforeEach(() => { vi.useFakeTimers() })
afterEach(() => { vi.useRealTimers() })

it('reveals steps at correct thresholds', () => {
  vi.advanceTimersByTime(20 * 50) // advance 50 chars
})
```

**scrollIntoView mock** — add to `src/__tests__/setup.ts` (already exists, add one line):
```typescript
window.HTMLElement.prototype.scrollIntoView = vi.fn()
```

---

## Shared Patterns

### `cn()` utility
**Source:** `src/lib/utils.ts` (imported as `@/lib/utils`)
**Apply to:** All component files
```typescript
import { cn } from '@/lib/utils'
// Usage: className={cn('base-class', condition && 'conditional-class')}
```

### Button + buttonVariants
**Source:** `src/components/ui/button.tsx`
**Apply to:** `playground-header.tsx`, `chat-input.tsx`
```typescript
import { Button, buttonVariants } from '@/components/ui/button'
// For Link-as-button: className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }))}
```

### Select (Base UI, not Radix)
**Source:** `src/components/ui/select.tsx`
**Apply to:** `agent-selector.tsx`
```typescript
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
```

### Zustand selector pattern
**Source:** `src/components/editor/agent-editor-client.tsx` lines 51–56
**Apply to:** `playground-client.tsx`, `metrics-panel.tsx`, any component reading store
```typescript
// One selector per action — avoids unnecessary re-renders
const messages = usePlaygroundStore(s => s.messages)
const addMessage = usePlaygroundStore(s => s.addMessage)
// NOT: const store = usePlaygroundStore() — causes re-render on any state change
```

### Platform layout height chain
**Source:** `src/components/editor/agent-editor-client.tsx` line 191
**Apply to:** `playground-client.tsx` root div
```typescript
// Root div MUST use exactly this to participate in the platform flex layout
<div className="flex h-full flex-col min-h-0">
```

---

## No Analog Found

| File | Role | Data Flow | Reason |
|------|------|-----------|--------|
| `src/components/playground/message-bubble.tsx` | component | request-response | No existing chat bubble component in codebase |
| `src/components/playground/trace-step-card.tsx` | component | event-driven | No existing collapsible card component in codebase |

Planner should use RESEARCH.md Code Examples sections "Streaming cursor in MessageBubble" and "TraceStepCard collapsible" for these files.

---

## Metadata

**Analog search scope:** `src/components/editor/`, `src/stores/`, `src/hooks/`, `src/lib/mock/`, `src/__tests__/`
**Files scanned:** 8 analog files read in full
**Key insight:** `agent-editor-client.tsx` is the primary pattern source — it already uses react-resizable-panels v3, the platform height chain, Select, Textarea, Button, and the same store-selector conventions. The playground is structurally identical (split pane, header, store-driven content) with different panel contents (chat vs form, trace vs YAML preview).
