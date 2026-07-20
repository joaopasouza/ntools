# Phase 3: Playground — Research

**Researched:** 2026-07-20
**Domain:** React streaming simulation, split-pane chat UI, Zustand state, Next.js 15 App Router
**Confidence:** HIGH

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

**Área 1 — Agent Selection:**
- Entry via URL param: `/playground?agentId=xxx`, loaded from `useAgentStore`
- Header: agent name + model badge (e.g., `gpt-4o`)
- Fallback: if no `agentId` in URL, show dropdown to select agent above the chat area
- After dropdown selection: `router.replace('/playground?agentId=xxx')`, identical behavior

**Área 2 — Layout:**
- Split pane horizontal via `react-resizable-panels` (already installed v3.0.6)
- Left (60%): Chat — messages + input
- Right (40%): Trace/Metrics — tabs with execution details
- `autoSaveId="playground"` to persist panel sizes in localStorage
- Right panel has two tabs: "Trace" and "Metrics"
- Input fixed at bottom of chat panel; messages area scrollable
- Toggle button collapses/expands right panel; collapsed state: `collapsed` prop on Panel

**Área 3 — Simulated Streaming:**
- Character-by-character with ~20ms delay per char
- Blinking cursor `|` during streaming via `animate-pulse`
- Total response delay: 1.5–3 s
- Implementation: `setInterval` cleaned up in `useEffect` return
- Pool of 4–6 mock responses, selected via round-robin (index incremented per message)
- Mock responses in `src/lib/mock/playground-responses.ts`
- Each mock response includes trace steps with `revealAt` threshold

**Área 4 — Trace and Metrics:**
- Steps revealed one by one as streaming progresses (by `revealAt` threshold, 0.0–1.0)
- Step card: header (always visible) + body (collapsible, collapsed by default)
- Three step types: `tool_call` (Wrench, blue-400), `llm_thinking` (Brain, purple-400), `tool_result` (CheckCircle, green-400)
- Header: icon + name + latency (e.g., `⚙ search_web • 234ms`)
- Body: JSON for tool_call/tool_result; plain text for llm_thinking
- Metrics per exchange: `input_tokens`, `output_tokens`, `cost` (USD 4 decimal places)
- Session total accumulated in Metrics tab footer
- Clear conversation: zeroes messages + trace + metrics without reload

**Project-level constraints:**
- Stack: Next.js 15 + Tailwind 4 + shadcn/ui base-nova — non-negotiable
- `@assistant-ui/react` NOT installed — do NOT use; implement custom chat UI with React + Tailwind
- UI components follow Base UI (`@base-ui/react`) primitives — not Radix UI directly
- Dark mode: `forcedTheme="dark"` via next-themes
- Mock data in `src/lib/mock/`
- Zustand store: `usePlaygroundStore` (stub in `src/stores/use-playground-store.ts`)
- Route: `src/app/(platform)/playground/page.tsx` (stub exists)
- Commits in pt-BR, no "Co-Authored-By"

### Claude's Discretion

(No items marked as Claude's discretion in CONTEXT.md — all decisions are locked.)

### Deferred Ideas (OUT OF SCOPE)

- Multi-agent conversations
- Historical usage dashboard (tokens, latency over time)
- Real LLM API integration
- Persistent conversation history across sessions
</user_constraints>

---

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| PLAY-01 | Dev sends messages and sees simulated responses with 1.5–3s latency | Streaming simulation via setInterval @20ms/char; mock text of 75–150 chars hits target |
| PLAY-02 | Dev sees response generated character-by-character (simulated streaming) | setInterval pattern with React state; `animate-pulse` cursor; cleanup in useEffect |
| PLAY-03 | Dev sees lateral trace panel with tool calls, args, and per-step latency | TracePanel with collapsible TraceStepCard; three step types; JSON/text body |
| PLAY-04 | Dev sees trace revealing progressively during response generation | `revealAt` threshold checked at each tick; `progress = charIndex / totalChars` |
| PLAY-05 | Dev sees token count and cost estimate per message | MetricsPanel; per-exchange block; session total accumulated |
| PLAY-06 | Dev clears conversation and starts fresh session | `clearConversation()` store action; no page reload |
</phase_requirements>

---

## Summary

Phase 3 implements the Playground: a split-pane chat interface where a dev can send messages to a selected agent and observe a simulated streaming response alongside a progressive trace panel. No new npm packages are required — all dependencies are already installed. The only installation step is two shadcn components (`tabs`, `alert-dialog`) via the shadcn CLI.

The core technical challenge is the streaming simulation: a `setInterval` at ~20ms/char drives character-by-character text reveal. The interval must be stored in a `useRef` (not `useState`) to avoid stale closure issues, and cleaned up on unmount via `useEffect` return. As streaming progresses, `revealAt` thresholds (0.0–1.0) in mock data trigger trace step cards to appear one at a time.

State is split between Zustand (session-durable: messages, revealed steps, metrics, mockIndex) and component-local (ephemeral streaming: interval ref, isStreaming bool). The `useSearchParams()` hook used for reading `agentId` from the URL requires a `<Suspense>` boundary at the RSC page level — this is a Next.js 15 hard requirement. The `react-resizable-panels` v3 collapse feature requires the imperative `ImperativePanelHandle` ref API, not a `collapsed` prop.

**Primary recommendation:** Implement streaming as a custom hook (`useStreamingSimulation`) that owns the interval lifecycle and drives store actions as chars arrive and thresholds are crossed. Keep all visual components thin.

---

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Agent selection (URL param) | Browser / Client | — | `useSearchParams()` runs only in client components; store read is client-side |
| Streaming simulation | Browser / Client | — | `setInterval` is a browser API; React state drives re-renders |
| Chat message rendering | Browser / Client | — | Stateful list of messages; streams require synchronous updates |
| Trace step reveal | Browser / Client | — | Progress-gated, driven by streaming tick |
| Metrics accumulation | Browser / Client | — | Derived from mock response data on streaming completion |
| Split-pane layout | Browser / Client | — | `react-resizable-panels` requires client-side DOM measurements |
| Mock data / responses | Module (no tier) | — | Pure static data; imported by client components |
| Zustand store | Browser / Client | — | Singleton, client-only; survives route navigation within session |
| Page routing (RSC wrapper) | Frontend Server (SSR) | — | `page.tsx` is a Server Component; wraps in Suspense for useSearchParams |

---

## Standard Stack

### Core — already installed

| Library | Installed Version | Purpose | Role in Phase |
|---------|-------------------|---------|---------------|
| react | 19.1.0 | UI runtime | All components |
| next | 15.5.20 | App framework | RSC page wrapper, useRouter, useSearchParams |
| zustand | ^5.0.14 | State management | `usePlaygroundStore` for session state |
| react-resizable-panels | 3.0.6 (pinned) | Split-pane layout | Chat / Trace split |
| tailwind-merge + clsx | ^3.6.0 / ^2.1.1 | `cn()` utility | Class composition |
| lucide-react | ^1.25.0 | Icons | Send, ChevronRight/Left, Wrench, Brain, CheckCircle |
| tw-animate-css | ^1.4.0 | CSS animations | `animate-in slide-in-from-top-2` on trace step mount |

### To Add — shadcn CLI only (no npm install)

| Component | Command | Purpose |
|-----------|---------|---------|
| tabs | `npx shadcn add tabs` | Trace / Metrics tab switcher in TracePanel |
| alert-dialog | `npx shadcn add alert-dialog` | "Clear conversation?" destructive confirmation |

**Run before implementation:**
```bash
npx shadcn add tabs alert-dialog
```

These components use `@base-ui/react` primitives (already installed `^1.6.0`) — consistent with select.tsx, button.tsx, sidebar.tsx patterns in this project.

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Custom streaming (`setInterval`) | `@assistant-ui/react` | @assistant-ui/react is NOT installed and was explicitly ruled out in CONTEXT.md |
| `useRef` for interval | `useState` for interval ID | `useState` causes stale closure; interval callback captures stale `index` |
| Local state for step collapse | Zustand for step collapse | Local state is simpler for collapsible UI that doesn't need to survive re-renders |
| `useSearchParams` + Suspense | Server Component with `searchParams` prop | Playground is a Client Component; `searchParams` as RSC prop doesn't work through client boundaries |

---

## Package Legitimacy Audit

No new npm packages are installed in this phase. All runtime dependencies are already in `package.json`. Two shadcn components are added via `npx shadcn add` — this copies code into `src/components/ui/`, it does NOT install npm packages.

| Action | Target | Verdict |
|--------|--------|---------|
| `npx shadcn add tabs` | Code copied to `src/components/ui/tabs.tsx` | shadcn official registry — safe |
| `npx shadcn add alert-dialog` | Code copied to `src/components/ui/alert-dialog.tsx` | shadcn official registry — safe |

**Packages removed due to SLOP verdict:** none
**Packages flagged as suspicious:** none

---

## Architecture Patterns

### System Architecture Diagram

```
URL: /playground?agentId=xxx
         │
         ▼
  page.tsx (RSC)
  └─ <Suspense fallback={skeleton}>
       └─ <PlaygroundClient>  ← "use client"
            │
            ├─ useSearchParams() ──► agentId
            ├─ useAgentStore()   ──► agent data
            ├─ usePlaygroundStore() ── messages, steps, metrics
            └─ useStreamingSimulation() ── interval lifecycle
                     │
                     ▼
            PanelGroup (react-resizable-panels)
            ├─ Panel left (60%) ── ChatPanel
            │    ├─ messages[] ──► MessageBubble × N
            │    │    └─ last agent msg: streaming + cursor
            │    └─ ChatInput (fixed bottom)
            │         └─ sendMessage() ──► startStreaming()
            └─ Panel right (40%) ── TracePanel
                 ├─ Tab "Trace"
                 │    └─ revealedSteps[] ──► TraceStepCard × N
                 │         └─ animate-in on mount
                 └─ Tab "Metrics"
                      └─ metrics[] ──► per-exchange blocks
                           └─ session total footer

Mock Data Flow:
mockPlaygroundResponses[]
     │
     ▼ (selected by mockIndex % length)
MockPlaygroundResponse
     ├─ .text ──► streaming chars
     ├─ .steps[].revealAt ──► reveal threshold
     └─ .metrics ──► MetricsEntry on completion
```

### Recommended Project Structure

```
src/
├── app/(platform)/playground/
│   └── page.tsx                      # RSC, Suspense wrapper (replace stub)
├── components/playground/
│   ├── playground-client.tsx          # "use client" — root PanelGroup, useSearchParams
│   ├── playground-header.tsx          # Agent name + badge + Clear + Back to editor
│   ├── agent-selector.tsx             # Fallback dropdown (no agentId in URL)
│   ├── chat-panel.tsx                 # Left panel — messages + input
│   ├── message-bubble.tsx             # Individual message (user/agent)
│   ├── chat-input.tsx                 # Textarea + Send button (bottom)
│   ├── trace-panel.tsx                # Right panel — tabs + content
│   ├── trace-step-card.tsx            # Collapsible step card
│   └── metrics-panel.tsx              # Metrics tab content
├── hooks/
│   └── use-streaming-simulation.ts    # setInterval lifecycle (new file)
├── stores/
│   └── use-playground-store.ts        # Zustand store (replace stub)
└── lib/mock/
    └── playground-responses.ts        # MockPlaygroundResponse[] (new file)
```

### Pattern 1: Page-level RSC with Suspense (for useSearchParams)

`useSearchParams()` in a Client Component requires a `<Suspense>` boundary at the RSC level. This is a Next.js 15 hard requirement — without it, the build throws an error.

```typescript
// Source: Next.js 15 App Router docs [ASSUMED from Next.js 15 behavior — verify]
// src/app/(platform)/playground/page.tsx

import { Suspense } from 'react'
import { PlaygroundClient } from '@/components/playground/playground-client'

export default function PlaygroundPage() {
  return (
    // Suspense fallback prevents the "Missing Suspense" error from useSearchParams
    <Suspense fallback={<div className="h-full bg-background" />}>
      <PlaygroundClient />
    </Suspense>
  )
}
```

### Pattern 2: Zustand Store Shape for Playground

Follow the three-stores pattern established in Phase 1. Store holds session-durable state only — NOT ephemeral streaming state (interval ref, current char index).

```typescript
// Source: codebase grep — use-agent-store.ts pattern [VERIFIED: codebase]
// src/stores/use-playground-store.ts

import { create } from 'zustand'
import type { Agent } from '@/types/agent'

export type MessageRole = 'user' | 'agent'

export interface PlaygroundMessage {
  id: string
  role: MessageRole
  content: string
  timestamp: string
}

export interface PlaygroundTraceStep {
  id: string
  type: 'tool_call' | 'llm_thinking' | 'tool_result'
  name: string
  latencyMs: number
  body: string
  revealAt: number
}

export interface PlaygroundMetrics {
  exchangeIndex: number // 1-indexed
  inputTokens: number
  outputTokens: number
  cost: string // "$0.0012"
}

interface PlaygroundState {
  agentId: string | null
  messages: PlaygroundMessage[]
  revealedSteps: PlaygroundTraceStep[]
  metrics: PlaygroundMetrics[]
  mockIndex: number // round-robin counter

  setAgentId: (id: string | null) => void
  addMessage: (msg: PlaygroundMessage) => void
  updateLastAgentMessage: (content: string) => void
  revealStep: (step: PlaygroundTraceStep) => void
  addMetrics: (entry: PlaygroundMetrics) => void
  clearConversation: () => void
  incrementMockIndex: () => void
}

export const usePlaygroundStore = create<PlaygroundState>()((set) => ({
  agentId: null,
  messages: [],
  revealedSteps: [],
  metrics: [],
  mockIndex: 0,

  setAgentId: (id) => set({ agentId: id }),
  addMessage: (msg) => set((s) => ({ messages: [...s.messages, msg] })),
  updateLastAgentMessage: (content) =>
    set((s) => {
      const msgs = [...s.messages]
      const last = msgs[msgs.length - 1]
      if (last?.role === 'agent') {
        msgs[msgs.length - 1] = { ...last, content }
      }
      return { messages: msgs }
    }),
  revealStep: (step) =>
    set((s) => ({ revealedSteps: [...s.revealedSteps, step] })),
  addMetrics: (entry) =>
    set((s) => ({ metrics: [...s.metrics, entry] })),
  clearConversation: () =>
    set({ messages: [], revealedSteps: [], metrics: [] }),
  incrementMockIndex: () =>
    set((s) => ({ mockIndex: s.mockIndex + 1 })),
}))
```

**Important:** No `persist` middleware — playground state intentionally resets on page refresh. The mockIndex resets too, which is fine for a prototype.

### Pattern 3: Streaming Simulation Hook

Store interval ID in a `useRef`, not `useState`. `useState` causes the callback to capture stale state; `useRef` gives a mutable container that survives re-renders.

```typescript
// Source: React docs — useRef for mutable values [ASSUMED]
// src/hooks/use-streaming-simulation.ts
'use client'

import { useCallback, useEffect, useRef } from 'react'
import type { MockPlaygroundResponse } from '@/lib/mock/playground-responses'
import type { PlaygroundTraceStep } from '@/stores/use-playground-store'

interface StreamingCallbacks {
  onChar: (content: string) => void   // called with full content so far
  onStepReveal: (step: PlaygroundTraceStep) => void
  onComplete: () => void
}

export function useStreamingSimulation() {
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const stop = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [])

  // Cleanup on unmount
  useEffect(() => () => stop(), [stop])

  const start = useCallback(
    (response: MockPlaygroundResponse, callbacks: StreamingCallbacks) => {
      stop() // cancel any previous streaming

      const text = response.text
      const totalChars = text.length
      let charIndex = 0
      let revealedCount = 0
      // Sort steps by revealAt ascending (defensive — mock data should already be sorted)
      const steps = [...response.steps].sort((a, b) => a.revealAt - b.revealAt)

      intervalRef.current = setInterval(() => {
        if (charIndex < totalChars) {
          charIndex++
          const content = text.slice(0, charIndex)
          callbacks.onChar(content)

          const progress = charIndex / totalChars
          // Reveal any steps whose threshold has been crossed
          while (revealedCount < steps.length && steps[revealedCount].revealAt <= progress) {
            callbacks.onStepReveal(steps[revealedCount])
            revealedCount++
          }
        } else {
          clearInterval(intervalRef.current!)
          intervalRef.current = null
          // Reveal any remaining unrevealed steps immediately
          while (revealedCount < steps.length) {
            callbacks.onStepReveal(steps[revealedCount])
            revealedCount++
          }
          callbacks.onComplete()
        }
      }, 20) // ~20ms per char; 75–150 char responses → 1.5–3s total
    },
    [stop]
  )

  return { start, stop }
}
```

### Pattern 4: react-resizable-panels v3 Collapse API

**Critical:** v3 uses `ImperativePanelHandle` — NOT a `collapsed` controlled prop. The CONTEXT.md's reference to `collapsed={true}` describes the outcome, not the prop API. [VERIFIED: codebase — react-resizable-panels@3.0.6 installed]

```typescript
// Source: codebase grep — agent-editor-client.tsx Panel usage [VERIFIED: codebase]
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels'
import type { ImperativePanelHandle } from 'react-resizable-panels'

const tracePanelRef = useRef<ImperativePanelHandle>(null)
const [isTraceCollapsed, setIsTraceCollapsed] = useState(false)

function toggleTrace() {
  if (isTraceCollapsed) {
    tracePanelRef.current?.expand()
  } else {
    tracePanelRef.current?.collapse()
  }
}

// In JSX:
<PanelGroup direction="horizontal" autoSaveId="playground">
  <Panel defaultSize={60}>
    {/* chat content */}
  </Panel>

  <PanelResizeHandle className="w-2 group flex items-center justify-center bg-border hover:bg-blue-500/30 transition-colors duration-150">
    <div className="w-0.5 h-8 rounded-full bg-muted-foreground/30 group-hover:bg-blue-500/50" />
  </PanelResizeHandle>

  <Panel
    ref={tracePanelRef}
    defaultSize={40}
    collapsible          // enables collapse behavior
    collapsedSize={0}    // collapses to 0 width
    minSize={15}         // minimum before collapse kicks in
    onCollapse={() => setIsTraceCollapsed(true)}
    onExpand={() => setIsTraceCollapsed(false)}
  >
    {/* trace content */}
  </Panel>
</PanelGroup>
```

`isTraceCollapsed` state drives: icon flip (ChevronRight ↔ ChevronLeft), floating toggle button visibility when collapsed, tooltip text.

### Pattern 5: Auto-scroll to Bottom

```typescript
// Standard React pattern — ref at list end + scrollIntoView
// Source: React patterns [ASSUMED]
const messagesEndRef = useRef<HTMLDivElement>(null)

useEffect(() => {
  messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
}, [messages.length]) // trigger on message count change, NOT on each char

// Inside messages container:
<div className="flex-1 overflow-y-auto px-6 py-6 space-y-4">
  {messages.map((msg) => <MessageBubble key={msg.id} message={msg} />)}
  <div ref={messagesEndRef} />
</div>
```

Scroll on `messages.length` change (not every char) avoids scroll-jank during streaming. The user can scroll up to read history while streaming continues.

### Pattern 6: Textarea Auto-resize

```typescript
// Source: Standard DOM technique [ASSUMED]
const textareaRef = useRef<HTMLTextAreaElement>(null)

function handleChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
  setValue(e.target.value)
  // Auto-resize: reset height, then set to scrollHeight
  const el = e.target
  el.style.height = 'auto'
  el.style.height = `${Math.min(el.scrollHeight, 120)}px` // max ~5 rows
}
```

### Pattern 7: Mock Response Data Shape

```typescript
// src/lib/mock/playground-responses.ts
export interface MockTraceStep {
  type: 'tool_call' | 'llm_thinking' | 'tool_result'
  name: string
  latencyMs: number
  body: string     // JSON string for tool_call/result; plain text for thinking
  revealAt: number // 0.0–1.0
}

export interface MockPlaygroundResponse {
  text: string     // 75–150 chars to hit 1.5–3s at 20ms/char
  steps: MockTraceStep[]
  metrics: {
    inputTokens: number
    outputTokens: number
    cost: string   // "$0.0012" format
  }
}

// Pool of 4–6 responses; round-robin selection via mockIndex % length
export const mockPlaygroundResponses: MockPlaygroundResponse[] = [
  {
    text: "I'll search for that right away. Based on the results, here's what I found for your query.",
    // ↑ 92 chars × 20ms = ~1.8s — within 1.5–3s target
    steps: [
      { type: 'llm_thinking', name: 'Analyzing query', latencyMs: 143, body: 'Determining which tool to invoke for this request.', revealAt: 0.1 },
      { type: 'tool_call', name: 'search_web', latencyMs: 234, body: '{"query":"latest results"}', revealAt: 0.35 },
      { type: 'tool_result', name: 'search_web', latencyMs: 189, body: '{"results":[{"title":"...","url":"..."}]}', revealAt: 0.75 },
    ],
    metrics: { inputTokens: 128, outputTokens: 47, cost: '$0.0012' },
  },
  // ... 3–5 more entries
]
```

**Response length guideline:** 75 chars → 1.5s, 100 chars → 2.0s, 150 chars → 3.0s at 20ms/char.

### Pattern 8: Platform Layout Interaction

The playground content renders WITHIN the existing platform layout:
```
SidebarInset
  ├─ <Topbar />          ← h-14, has SidebarTrigger (always present)
  └─ <div flex-1 overflow-y-auto>
       └─ PlaygroundPage
            └─ <Suspense>
                 └─ <PlaygroundClient>   ← fills this div
```

PlaygroundClient root: `<div className="flex h-full flex-col min-h-0 overflow-hidden">` — same pattern as agent-editor-client.tsx.

PlaygroundHeader goes INSIDE PlaygroundClient as its first child (below the platform Topbar). It does NOT include another SidebarTrigger (the platform Topbar already has one). This matches the editor's double-header pattern.

PlaygroundHeader structure (within content area):
```
<header className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-card px-4">
  <div>agent name + Badge model</div>
  <div>Clear button + Back to editor link</div>
</header>
```

### Anti-Patterns to Avoid

- **Interval ID in useState:** Causes stale closure — the callback sees `charIndex` at the value when the interval was created, then never updates. Always use `useRef`.
- **Forgetting Suspense for useSearchParams:** Next.js 15 throws at runtime/build. The RSC page.tsx MUST wrap the client component in `<Suspense>`.
- **Calling scrollIntoView on every streaming char:** Creates jank. Trigger only on message count change.
- **Putting streaming state (interval, charIndex) in Zustand:** These are ephemeral side-effect references, not serializable state. They live in `useRef`s inside the hook.
- **dangerouslySetInnerHTML for message content:** Use text nodes — XSS risk, even in a prototype.
- **autoSaveId without Panel collapsedSize:** Panels without `collapsedSize` prop can't properly restore collapsed state from localStorage.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Split-pane resize with drag handle | Custom CSS resize logic | `react-resizable-panels` (installed) | Keyboard accessibility, localStorage persistence, touch support |
| Animated tab switcher | CSS transitions + state | shadcn `tabs` via `npx shadcn add` | Base UI Tabs handles focus management, ARIA roles, keyboard nav |
| Destructive confirm modal | `window.confirm()` or custom modal | shadcn `alert-dialog` via `npx shadcn add` | Keyboard trapping, ARIA `role="alertdialog"`, accessible dismiss |
| JSON syntax coloring in trace body | Custom highlighter | `<pre>` with `font-mono text-xs` | Prototype; no need for real syntax highlighting in trace JSON |
| Streaming text reveal | Word-by-word chunking | char-by-char setInterval | Word chunking looks less like real streaming; char-by-char matches LLM UX |
| Blinking cursor | CSS keyframe animation | `animate-pulse` (tw-animate-css) | Already available; zero custom CSS needed |

**Key insight:** The value in this phase is the interaction design (progressive trace reveal, streaming feel), not novel UI infrastructure. Use what's installed.

---

## Common Pitfalls

### Pitfall 1: setInterval Stale Closure

**What goes wrong:** Streaming stops at char 1 or loops infinitely; charIndex never advances beyond initial value.
**Why it happens:** If `charIndex` is stored in `useState`, the `setInterval` callback closes over the initial value (0). Each tick appends the same char forever, or index never advances.
**How to avoid:** Store `charIndex` as a plain `let` variable in the closure of the `useCallback` that creates the interval. The variable is captured once per `start()` call — it advances correctly.
**Warning signs:** Agent message never grows beyond one character; CPU usage spikes.

```typescript
// WRONG: charIndex in useState → stale closure
const [charIndex, setCharIndex] = useState(0)
intervalRef.current = setInterval(() => {
  setCharIndex(i => i + 1) // this works but then you need charIndex in the callback
  // if you use charIndex directly it's stale
}, 20)

// RIGHT: charIndex as let in closure
let charIndex = 0
intervalRef.current = setInterval(() => {
  charIndex++ // this local variable advances correctly
  const content = text.slice(0, charIndex)
  // ...
}, 20)
```

### Pitfall 2: Missing Suspense for useSearchParams

**What goes wrong:** Build error or runtime error: "Missing Suspense boundary with useSearchParams".
**Why it happens:** Next.js 15 requires `useSearchParams` to be inside a `<Suspense>` boundary because it opts the page out of static rendering.
**How to avoid:** Wrap the Client Component that calls `useSearchParams()` in `<Suspense>` from the RSC `page.tsx`. The fallback can be a minimal skeleton.
**Warning signs:** `next build` throws error about Suspense; page shows error boundary in development.

### Pitfall 3: react-resizable-panels Collapse — Wrong API

**What goes wrong:** Panel doesn't collapse when toggle button is clicked; `collapsed` prop not recognized.
**Why it happens:** v3 does not have a `collapsed` controlled prop. The CONTEXT.md note about `collapsed={true}` describes the desired state, not a prop name. Control collapse via `ImperativePanelHandle`.
**How to avoid:** Use `ref` on Panel to get the handle; call `ref.current.collapse()` / `ref.current.expand()`. Use `onCollapse` / `onExpand` callbacks to sync local `isTraceCollapsed` state.
**Warning signs:** TypeScript error about unknown prop `collapsed`; panel stays expanded.

### Pitfall 4: Platform Layout height chain broken

**What goes wrong:** Chat messages don't scroll; the entire page scrolls instead of just the messages container; panels don't fill the viewport height.
**Why it happens:** The platform layout wraps children in `<div className="flex-1 overflow-y-auto">`. If the playground root doesn't establish its own height context, `h-full` on descendants doesn't resolve correctly.
**How to avoid:** Playground root div: `className="flex h-full flex-col min-h-0 overflow-hidden"`. Messages container: `className="flex-1 overflow-y-auto"`. Follow the same pattern as `AgentEditorClient`.
**Warning signs:** All messages visible without scroll; bottom of page shows empty space.

### Pitfall 5: Trace steps revealed out of order or all at once

**What goes wrong:** All 3 steps appear simultaneously at streaming start; or steps appear in wrong order.
**Why it happens:** Array iteration without tracking `revealedCount`; or checking all steps every tick without a pointer.
**How to avoid:** Sort steps by `revealAt` ascending. Use a `revealedCount` pointer that only moves forward. At each tick, advance the pointer while `steps[revealedCount].revealAt <= progress`.
**Warning signs:** Step cards all appear at same moment; trace panel appears empty until streaming ends.

### Pitfall 6: TraceStepCard collapse state resets on parent re-render

**What goes wrong:** User opens a step body, then streaming adds a new step, and the opened step collapses back.
**Why it happens:** If collapse state is stored in a parent component as an array index map and parent re-renders on store change, local expand state is lost.
**How to avoid:** Each `TraceStepCard` manages its own `isOpen` state via `useState`. Local state is isolated per component instance; parent re-renders don't reset it.
**Warning signs:** Open trace steps snap closed when new messages or steps arrive.

---

## Code Examples

### Sending a message and starting streaming

```typescript
// Source: Pattern derived from codebase analysis [ASSUMED]
// In PlaygroundClient ("use client"):

const { start, stop } = useStreamingSimulation()
const addMessage = usePlaygroundStore(s => s.addMessage)
const updateLastAgentMessage = usePlaygroundStore(s => s.updateLastAgentMessage)
const revealStep = usePlaygroundStore(s => s.revealStep)
const addMetrics = usePlaygroundStore(s => s.addMetrics)
const incrementMockIndex = usePlaygroundStore(s => s.incrementMockIndex)
const mockIndex = usePlaygroundStore(s => s.mockIndex)

const [isStreaming, setIsStreaming] = useState(false)

function handleSend(text: string) {
  if (isStreaming) return

  // 1. Add user message
  addMessage({ id: crypto.randomUUID(), role: 'user', content: text, timestamp: new Date().toISOString() })

  // 2. Add empty agent message (streaming will populate it)
  addMessage({ id: crypto.randomUUID(), role: 'agent', content: '', timestamp: new Date().toISOString() })
  setIsStreaming(true)

  // 3. Pick mock response (round-robin)
  const response = mockPlaygroundResponses[mockIndex % mockPlaygroundResponses.length]
  incrementMockIndex()

  // 4. Start streaming
  start(response, {
    onChar: (content) => updateLastAgentMessage(content),
    onStepReveal: (step) => revealStep({ ...step, id: crypto.randomUUID() }),
    onComplete: () => {
      setIsStreaming(false)
      addMetrics({
        exchangeIndex: usePlaygroundStore.getState().metrics.length + 1,
        ...response.metrics,
      })
    },
  })
}
```

### Streaming cursor in MessageBubble

```typescript
// Source: UI-SPEC Component Inventory — MessageBubble [VERIFIED: 03-UI-SPEC.md]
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

### TraceStepCard collapsible

```typescript
// Source: UI-SPEC Component Inventory — TraceStepCard [VERIFIED: 03-UI-SPEC.md]
const STEP_ICONS = {
  tool_call: { icon: Wrench, color: 'text-blue-400' },
  llm_thinking: { icon: Brain, color: 'text-purple-400' },
  tool_result: { icon: CheckCircle, color: 'text-green-400' },
} as const

function TraceStepCard({ step }: { step: PlaygroundTraceStep }) {
  const [isOpen, setIsOpen] = useState(false) // collapsed by default
  const { icon: Icon, color } = STEP_ICONS[step.type]

  return (
    <div className="animate-in slide-in-from-top-2 duration-200 bg-card border border-border rounded-lg overflow-hidden">
      <button
        type="button"
        className="flex items-center gap-2 w-full px-3 py-2 text-left"
        onClick={() => setIsOpen(o => !o)}
      >
        <Icon className={cn('size-3.5 shrink-0', color)} />
        <span className="text-sm text-foreground">{step.name}</span>
        <span className="text-xs text-muted-foreground">•</span>
        <span className="text-xs text-muted-foreground">{step.latencyMs}ms</span>
        <ChevronDown className={cn('size-3.5 text-muted-foreground ml-auto transition-transform', isOpen && 'rotate-180')} />
      </button>
      {isOpen && (
        <div className="bg-accent/30 border-t border-border px-3 py-2">
          {step.type === 'llm_thinking' ? (
            <p className="text-sm text-muted-foreground italic">{step.body}</p>
          ) : (
            <pre className="font-mono text-xs text-foreground overflow-x-auto whitespace-pre-wrap">
              {step.body}
            </pre>
          )}
        </div>
      )}
    </div>
  )
}
```

### AgentSelector dropdown (fallback when no agentId)

```typescript
// Source: UI-SPEC Component Inventory — AgentSelector [VERIFIED: 03-UI-SPEC.md]
// Same Select pattern as agent-editor-client.tsx [VERIFIED: codebase]
'use client'
import { useRouter } from 'next/navigation'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useAgentStore } from '@/stores/use-agent-store'

export function AgentSelector() {
  const router = useRouter()
  const agents = useAgentStore(s => s.agents)

  return (
    <div className="sticky top-0 z-10 bg-secondary border-b border-border px-4 py-2">
      <Select onValueChange={(id) => router.replace(`/playground?agentId=${id}`)}>
        <SelectTrigger className="w-full max-w-xs">
          <SelectValue placeholder="Select an agent…" />
        </SelectTrigger>
        <SelectContent>
          {agents.map(agent => (
            <SelectItem key={agent.id} value={agent.id}>{agent.name}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `@assistant-ui/react` for chat UI | Custom React + Tailwind (prototype) | CONTEXT.md Phase 3 decision | @assistant-ui/react ruled out; custom components needed |
| `collapsed` controlled prop on Panel | `ImperativePanelHandle.collapse()` | react-resizable-panels v2→v3 | Must use ref-based imperative API |
| Radix UI primitives | `@base-ui/react` primitives | shadcn base-nova preset (2026) | All shadcn components in this project use Base UI |
| Next.js 14 `searchParams` sync | Next.js 15 async `searchParams` + `useSearchParams` requires Suspense | Next.js 15 | RSC page needs Suspense wrapper around client component using `useSearchParams` |

**Deprecated/outdated:**
- `@radix-ui/react-*` packages: not used in this project — shadcn base-nova uses `@base-ui/react` exclusively
- `@assistant-ui/react`: explicitly excluded from this project (CONTEXT.md)
- `zustand/middleware` persist for playground store: playground state should NOT persist (cleared per session)

---

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | `useSearchParams` in Next.js 15 App Router requires `<Suspense>` boundary at RSC page | Pattern 1; Pitfall 2 | Build error; must add Suspense anyway per Next.js requirement |
| A2 | `let charIndex` as closure variable in setInterval avoids stale closure correctly | Pattern 3; Pitfall 1 | Streaming may skip chars; workaround: use a ref instead |
| A3 | shadcn `tabs` in base-nova preset uses `@base-ui/react/tabs` primitives | Standard Stack | Tabs API differs from Radix; check installed component after `npx shadcn add tabs` |
| A4 | shadcn `alert-dialog` in base-nova preset uses Base UI dialog primitives | Standard Stack | Alert dialog API differs from Radix; check installed component after `npx shadcn add alert-dialog` |
| A5 | `scrollIntoView({ behavior: 'smooth' })` works reliably in jsdom for tests | Pattern 5 | Tests may need to mock scrollIntoView (jsdom doesn't implement it by default) |

**Note on A3 and A4:** After running `npx shadcn add tabs alert-dialog`, the planner MUST inspect the generated files in `src/components/ui/` and adjust any usage patterns to match the actual installed API before writing tasks. Do not assume Radix API.

---

## Open Questions

1. **shadcn Tabs API in base-nova preset**
   - What we know: All other shadcn components in this project use Base UI. The `tabs` component should follow suit.
   - What's unclear: Exact Base UI Tabs API (prop names, value/defaultValue, onValueChange vs onChange).
   - Recommendation: Run `npx shadcn add tabs` first in Wave 0 of the plan, inspect the generated file, document the API before writing component tasks. Base UI docs at base-ui.com/react/components/tabs.

2. **Platform layout height chain**
   - What we know: `agent-editor-client.tsx` uses `flex h-full flex-col min-h-0` and it works within the platform layout.
   - What's unclear: Whether the playground's additional internal scroll area (messages) will behave identically.
   - Recommendation: Test h-full behavior early (Wave 0 skeleton task); if messages container doesn't scroll, add `overflow-hidden` to PanelGroup and verify `flex-1 overflow-y-auto` on the messages list.

3. **TracePanel scroll**
   - What we know: Steps are added dynamically; the panel has fixed height (40% of viewport).
   - What's unclear: Whether to auto-scroll the trace panel as steps appear, or let the user control it.
   - Recommendation: Auto-scroll trace panel to bottom on each new step reveal (same `scrollIntoView` pattern as chat). Add a `traceEndRef` at the bottom of the steps list.

---

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | Build + dev server | ✓ | (from PATH) | — |
| npx / shadcn CLI | `npx shadcn add tabs alert-dialog` | ✓ | shadcn@4.13.1 installed | — |
| react-resizable-panels | Split pane layout | ✓ | 3.0.6 (pinned in package.json) | — |
| tw-animate-css | `animate-in` classes | ✓ | ^1.4.0 (in package.json + globals.css import) | — |
| @base-ui/react | shadcn tabs/alert-dialog primitives | ✓ | ^1.6.0 | — |
| zustand | Playground store | ✓ | ^5.0.14 | — |

**Missing dependencies with no fallback:** none.

---

## Validation Architecture

### Test Framework

| Property | Value |
|----------|-------|
| Framework | Vitest 4.x |
| Config file | `vitest.config.ts` (root) |
| Quick run command | `vitest run --reporter=verbose` |
| Full suite command | `vitest run` |

### Phase Requirements → Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| PLAY-01 | Streaming completes in simulated latency window | unit | `vitest run --reporter=verbose src/__tests__/use-streaming-simulation.test.ts` | ❌ Wave 0 |
| PLAY-02 | Characters appended one-by-one; streaming flag flips to false at end | unit | `vitest run --reporter=verbose src/__tests__/use-streaming-simulation.test.ts` | ❌ Wave 0 |
| PLAY-03 | TraceStepCard renders correct icon/name/latency; body toggle works | unit | `vitest run --reporter=verbose src/__tests__/trace-step-card.test.tsx` | ❌ Wave 0 |
| PLAY-04 | revealAt thresholds reveal steps in correct order | unit | `vitest run --reporter=verbose src/__tests__/use-streaming-simulation.test.ts` | ❌ Wave 0 |
| PLAY-05 | MetricsPanel renders inputTokens/outputTokens/cost per exchange; session total | unit | `vitest run --reporter=verbose src/__tests__/metrics-panel.test.tsx` | ❌ Wave 0 |
| PLAY-06 | clearConversation() empties messages, revealedSteps, metrics | unit | `vitest run --reporter=verbose src/__tests__/use-playground-store.test.ts` | ❌ Wave 0 |

### Sampling Rate

- **Per task commit:** `vitest run`
- **Per wave merge:** `vitest run`
- **Phase gate:** Full suite green before `/gsd-verify-work`

### Wave 0 Gaps

- [ ] `src/__tests__/use-playground-store.test.ts` — store shape, all actions (PLAY-06)
- [ ] `src/__tests__/use-streaming-simulation.test.ts` — char-by-char, revealAt thresholds, cleanup (PLAY-01, PLAY-02, PLAY-04)
- [ ] `src/__tests__/trace-step-card.test.tsx` — render types, collapse toggle (PLAY-03)
- [ ] `src/__tests__/metrics-panel.test.tsx` — per-exchange rendering, session total (PLAY-05)

**Testing note:** `setInterval` in tests requires `vi.useFakeTimers()` and `vi.advanceTimersByTime()` — Vitest supports this natively. Add `vi.useFakeTimers()` in `beforeEach` and `vi.useRealTimers()` in `afterEach` for streaming tests.

```typescript
// Pattern for testing streaming simulation
import { vi } from 'vitest'

beforeEach(() => { vi.useFakeTimers() })
afterEach(() => { vi.useRealTimers() })

it('reveals steps at correct thresholds', () => {
  // start simulation...
  vi.advanceTimersByTime(20 * 50) // advance 50 chars
  expect(revealedSteps).toHaveLength(1) // first step at revealAt:0.5 threshold
})
```

**jsdom scrollIntoView mock:** Add to `src/__tests__/setup.ts`:
```typescript
window.HTMLElement.prototype.scrollIntoView = vi.fn()
```

---

## Security Domain

`security_enforcement: true`, ASVS level 1.

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | No | Prototype — no auth |
| V3 Session Management | No | No session tokens; Zustand store is client-only |
| V4 Access Control | No | Single-user prototype |
| V5 Input Validation | Yes | User chat input must be rendered as text, never HTML |
| V6 Cryptography | No | No encryption in scope |

### Known Threat Patterns for this stack

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| XSS via chat message content | Tampering | Render message content as React text node (never `dangerouslySetInnerHTML`). React escapes by default. |
| XSS via trace step body (JSON) | Tampering | Render in `<pre>` as text — React escapes by default. No HTML parsing of JSON strings. |
| Open redirect via `agentId` param | Tampering | `router.replace('/playground?agentId=xxx')` where xxx comes from a trusted select (agent ids are store-managed UUIDs, not user-typed URLs). Low risk in prototype. |

**Security verdict:** Low risk surface. Primary concern is XSS in message/trace rendering — mitigated by React's default text escaping. No `dangerouslySetInnerHTML` anywhere.

---

## Sources

### Primary (HIGH confidence)

- Codebase: `src/components/editor/agent-editor-client.tsx` — react-resizable-panels v3 Panel/PanelGroup pattern, useState vs useRef, component structure [VERIFIED: codebase]
- Codebase: `src/stores/use-agent-store.ts` — Zustand 5 store pattern without persist for playground [VERIFIED: codebase]
- Codebase: `src/components/ui/select.tsx` — Base UI Select API for AgentSelector [VERIFIED: codebase]
- Codebase: `src/components/ui/button.tsx` — Base UI Button API [VERIFIED: codebase]
- Codebase: `package.json` — installed package versions [VERIFIED: codebase]
- Codebase: `src/app/globals.css` — animate-in availability from tw-animate-css import [VERIFIED: codebase]
- UI-SPEC: `.planning/phases/03-playground/03-UI-SPEC.md` — component contracts, color, spacing, typography [VERIFIED: project artifact]
- CONTEXT.md: `.planning/phases/03-playground/03-CONTEXT.md` — all locked decisions [VERIFIED: project artifact]

### Secondary (MEDIUM confidence)

- React pattern: `useRef` for interval ID in streaming simulation [ASSUMED — standard React best practice]
- Next.js 15: `useSearchParams` requires Suspense boundary [ASSUMED — established behavior]

### Tertiary (LOW confidence)

- shadcn base-nova Tabs/AlertDialog use Base UI primitives [ASSUMED — inferred from other components in codebase]

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — all packages verified via package.json in codebase
- Architecture: HIGH — follows established patterns from Phase 2 codebase
- Streaming simulation: HIGH — setInterval pattern is standard; timing math verified (75-150 chars × 20ms = 1.5-3s)
- react-resizable-panels collapse API: HIGH — version verified in package.json; imperative handle API is v3 standard
- Pitfalls: HIGH — derived from codebase patterns and common React mistakes with intervals
- shadcn tabs/alert-dialog API: MEDIUM — Base UI inference from existing components; verify after install

**Research date:** 2026-07-20
**Valid until:** 2026-08-20 (stable libraries; 30-day window)
