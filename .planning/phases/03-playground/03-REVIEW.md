---
phase: 03-playground
reviewed: 2026-07-20T00:00:00Z
depth: standard
files_reviewed: 22
files_reviewed_list:
  - src/__tests__/metrics-panel.test.tsx
  - src/__tests__/setup.ts
  - src/__tests__/trace-step-card.test.tsx
  - src/__tests__/use-playground-store.test.ts
  - src/__tests__/use-streaming-simulation.test.ts
  - src/app/(platform)/playground/page.tsx
  - src/components/editor/agent-editor-client.tsx
  - src/components/playground/agent-selector.tsx
  - src/components/playground/chat-input.tsx
  - src/components/playground/chat-panel.tsx
  - src/components/playground/message-bubble.tsx
  - src/components/playground/metrics-panel.tsx
  - src/components/playground/playground-client.tsx
  - src/components/playground/playground-header.tsx
  - src/components/playground/trace-panel.tsx
  - src/components/playground/trace-step-card.tsx
  - src/hooks/use-streaming-simulation.ts
  - src/lib/mock/index.ts
  - src/lib/mock/playground-responses.ts
  - src/stores/use-playground-store.ts
  - src/components/ui/alert-dialog.tsx
  - src/components/ui/button.tsx
findings:
  critical: 1
  warning: 2
  info: 2
  total: 5
status: issues_found
---

# Phase 03: Code Review Report

**Reviewed:** 2026-07-20T00:00:00Z
**Depth:** standard
**Files Reviewed:** 22
**Status:** issues_found

## Summary

Reviewed the full playground feature: store, streaming hook, all UI components, the shared `alert-dialog.tsx` UI primitive, and the test suite. The streaming simulation logic and store design are sound. One critical behavioral bug was found in a shared UI primitive (`AlertDialogAction` does not close the dialog). Two warnings address data integrity and dead code. The test suite is well-structured and covers the streaming contract thoroughly.

---

## Critical Issues

### CR-01: `AlertDialogAction` does not close the dialog after clicking

**File:** `src/components/ui/alert-dialog.tsx:144-155`

**Issue:** `AlertDialogAction` is implemented as a plain `Button` with no `AlertDialogPrimitive.Close` wrapper. `AlertDialogCancel` correctly wraps `AlertDialogPrimitive.Close` (lines 157–172), which is the Base UI mechanism for closing the dialog. `AlertDialogAction` has no equivalent. When the user clicks "Clear conversation" in `playground-header.tsx`, `handleClear()` executes but the dialog stays open. The user is stuck in the open dialog until they press Escape or click "Cancel".

This affects every consumer of `AlertDialogAction` in the codebase, not just the playground.

**Fix:**

```tsx
// src/components/ui/alert-dialog.tsx

function AlertDialogAction({
  className,
  variant = "default",
  size = "default",
  ...props
}: AlertDialogPrimitive.Close.Props &
  Pick<React.ComponentProps<typeof Button>, "variant" | "size">) {
  return (
    <AlertDialogPrimitive.Close
      data-slot="alert-dialog-action"
      className={cn(className)}
      render={<Button variant={variant} size={size} />}
      {...props}
    />
  )
}
```

The type signature should also change from `React.ComponentProps<typeof Button>` to `AlertDialogPrimitive.Close.Props & Pick<React.ComponentProps<typeof Button>, "variant" | "size">`, mirroring `AlertDialogCancel`.

---

## Warnings

### WR-01: Orphaned metrics entry created when conversation is cleared during active streaming

**File:** `src/components/playground/playground-client.tsx:83-88`

**Issue:** `isStreaming` is local React state in `PlaygroundClient`. `clearConversation()` is dispatched from `PlaygroundHeader` which has no access to `isStreaming`. Clearing during an active stream leaves `isStreaming = true` (chat input stays disabled) and does not cancel the interval. When streaming completes, `onComplete` fires:

```ts
onComplete: () => {
  setIsStreaming(false)
  addMetrics({
    exchangeIndex: usePlaygroundStore.getState().metrics.length + 1, // = 0 + 1 = 1
    ...response.metrics,
  })
},
```

Because `metrics` was wiped by `clearConversation`, `metrics.length` is 0, and a phantom "Exchange 1" entry is added to an otherwise empty store. The user sees the metrics panel appear with data after having cleared the conversation. The chat input also remains disabled for up to ~3 seconds (the remaining streaming duration) after clear.

**Fix:** Pass `isStreaming` and a `stopStreaming` callback from `PlaygroundClient` into `PlaygroundHeader` so the header can stop the interval and reset state before clearing:

```tsx
// playground-client.tsx
const { start, stop } = useStreamingSimulation()

function handleClearRequest() {
  stop()
  setIsStreaming(false)
  usePlaygroundStore.getState().clearConversation()
}

// Pass as prop:
<PlaygroundHeader agent={agent} onClear={handleClearRequest} />
```

```tsx
// playground-header.tsx
interface PlaygroundHeaderProps {
  agent: Agent | undefined | null
  onClear: () => void
}

export function PlaygroundHeader({ agent, onClear }: PlaygroundHeaderProps) {
  // replace internal handleClear with the prop
  ...
  <AlertDialogAction variant="destructive" onClick={onClear}>
    Clear conversation
  </AlertDialogAction>
}
```

### WR-02: `agentId` field and `setAgentId` action in `usePlaygroundStore` are dead code

**File:** `src/stores/use-playground-store.ts:6,37,53`

**Issue:** `PlaygroundState` declares `agentId: string | null` and `setAgentId: (id: string | null) => void`. Neither is called anywhere in the reviewed codebase. `PlaygroundClient` resolves the agent ID exclusively from `useSearchParams()` and looks the agent up in `useAgentStore`. The store field is never read and the action is never dispatched.

Dead state in a shared store creates maintenance risk: future contributors may assume `agentId` is the source of truth and introduce divergence bugs between URL params and store.

**Fix:** Remove the `agentId` field and `setAgentId` action from the store, and delete the corresponding test cases in `use-playground-store.test.ts` if any target these (none currently do — the tests only set `agentId: null` in `beforeEach` which would also need cleanup).

```ts
// Remove from interface PlaygroundState:
//   agentId: string | null
//   setAgentId: (id: string | null) => void

// Remove from create() initializer:
//   agentId: null,
//   setAgentId: (id) => set({ agentId: id }),
```

Also remove `agentId: null` from the `beforeEach` reset in `use-playground-store.test.ts:12`.

---

## Info

### IN-01: Redundant `as string` cast in `agent-editor-client.tsx`

**File:** `src/components/editor/agent-editor-client.tsx:273`

**Issue:** `onValueChange={(val) => setModel(val as string)}` — the `onValueChange` callback for the Base UI / shadcn Select already types `val` as `string`. The `as string` assertion is a no-op that adds noise and could mask a future type change.

**Fix:** Remove the assertion: `onValueChange={(val) => setModel(val)}`

### IN-02: `agentId` non-null assertion (`agentId!`) can be replaced with a narrowed local

**File:** `src/components/editor/agent-editor-client.tsx:149`

**Issue:** `updateAgent(agentId!, fields)` — the `!` non-null assertion is safe (guarded by `if (!isCreateMode)` and `isCreateMode === (agentId === undefined)`), but it reads as fragile. A local narrowed variable makes the intent clear and removes the assertion.

**Fix:**
```ts
// Replace:
if (!isCreateMode) {
  updateAgent(agentId!, fields)
  ...
}

// With:
if (agentId !== undefined) {
  updateAgent(agentId, fields)
  ...
}
```

---

_Reviewed: 2026-07-20T00:00:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
