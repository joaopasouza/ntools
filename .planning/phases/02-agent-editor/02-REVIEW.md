---
phase: 02-agent-editor
reviewed: 2026-07-18T00:00:00Z
depth: standard
files_reviewed: 19
files_reviewed_list:
  - src/lib/editor/yaml-parser.ts
  - src/lib/editor/dirty-flag.ts
  - src/lib/mock/agent-template.ts
  - src/components/ui/sonner.tsx
  - src/stores/use-agent-store.ts
  - src/app/layout.tsx
  - src/app/(platform)/agents/[id]/edit/page.tsx
  - src/components/editor/code-editor.tsx
  - src/components/editor/live-preview-card.tsx
  - src/components/editor/error-banner.tsx
  - src/components/editor/agent-editor-client.tsx
  - src/components/editor/yaml-json-toggle.tsx
  - src/components/agents/agents-list.tsx
  - src/components/dashboard/agent-card.tsx
  - src/app/(platform)/agents/page.tsx
  - src/__tests__/yaml-parser.test.ts
  - src/__tests__/dirty-flag.test.ts
  - src/__tests__/use-agent-store.test.ts
  - src/__tests__/live-preview-card.test.tsx
  - src/__tests__/agents-list.test.tsx
findings:
  critical: 2
  warning: 5
  info: 2
  total: 9
status: issues_found
---

# Phase 02: Code Review Report

**Reviewed:** 2026-07-18T00:00:00Z
**Depth:** standard
**Files Reviewed:** 19
**Status:** issues_found

## Summary

Reviewed the full Phase 02 agent editor implementation: YAML/JSON parser, dirty-flag logic, Zustand store with persistence, the editor client component (split pane, mode toggle, publish flow), supporting UI components, and all five test files.

The parsing and display layers are solid. The security controls are correctly applied (no `dangerouslySetInnerHTML`, `DEFAULT_SCHEMA` enforcement, `crypto.randomUUID`). Tests have good coverage for the pure utility modules.

Two blockers were found: (1) a Zustand hydration race that unconditionally redirects the editor page on any hard refresh or direct URL navigation, breaking a core prototype flow; (2) a runtime type error in `convertContent` that passes `undefined` to a CodeMirror value prop when converting empty YAML to JSON. Five warnings cover a missing React import that likely fails compilation, a publish-staleness window from the debounce, a dirty flag that never clears after publish, an unguarded status lookup that crashes on unknown values, and a schema mismatch between `DEFAULT_AGENT_YAML` and `createDraftAgent`.

---

## Critical Issues

### CR-01: Zustand hydration race redirects editor on every page refresh

**File:** `src/components/editor/agent-editor-client.tsx:48-52`

**Issue:** The `useEffect` that guards unknown agent IDs fires on every render where `agent` is falsy — including the initial render before Zustand's `persist` middleware has rehydrated from localStorage. On first mount the store always starts as `{ agents: [] }` (the default state); hydration from localStorage happens asynchronously after mount. So navigating directly to `/agents/[id]/edit` (hard refresh, bookmark, shared link) causes `agent === undefined` on first render, the effect fires `router.replace('/agents')`, and the user is redirected even though the agent exists in storage. The initialized ref and the `if (!agent) return null` guard do not prevent this because they both depend on the same falsy `agent`.

```tsx
// Current — fires redirect before hydration
useEffect(() => {
  if (!agent) {
    router.replace('/agents')
  }
}, [agent, router])
```

**Fix:** Track whether the store has finished hydrating. Zustand's persist middleware exposes `useStore.persist.hasHydrated()` / `onFinishHydration`. Gate the redirect on hydration being complete:

```tsx
// In use-agent-store.ts — add a hydration-tracking flag
interface AgentState {
  // ... existing ...
  _hasHydrated: boolean
  setHasHydrated: (v: boolean) => void
}

// In the create() call, add:
_hasHydrated: false,
setHasHydrated: (v) => set({ _hasHydrated: v }),

// In the persist config:
{
  name: 'ntools-agent-store',
  onRehydrateStorage: () => (state) => {
    state?.setHasHydrated(true)
  },
}

// In agent-editor-client.tsx:
const hasHydrated = useAgentStore((s) => s._hasHydrated)

useEffect(() => {
  if (!hasHydrated) return   // wait for localStorage rehydration
  if (!agent) {
    router.replace('/agents')
  }
}, [hasHydrated, agent, router])
```

---

### CR-02: `convertContent` returns `undefined` as `value` when YAML is empty, crashing the editor

**File:** `src/lib/editor/yaml-parser.ts:68-71`

**Issue:** When converting from YAML to JSON with empty or whitespace-only content:
1. `yaml.load("")` → returns `undefined` (js-yaml documented behavior for empty input).
2. `JSON.stringify(undefined, null, 2)` → returns the JavaScript value `undefined` (not the string `"undefined"`).
3. The function returns `{ ok: true, value: undefined }` but is typed as `{ ok: true; value: string }`.

The caller in `agent-editor-client.tsx:135` does `setEditorValue(result.value)` which sets React state to `undefined`. CodeMirror's `value` prop receives `undefined` instead of a string, producing a runtime error or silent editor corruption. A user who clears the editor content and then clicks the JSON toggle will hit this bug.

```ts
// Current — no guard on yaml.load result
if (from === 'yaml' && to === 'json') {
  const parsed = yaml.load(content)
  return { ok: true, value: JSON.stringify(parsed, null, 2) }
}
```

**Fix:** Validate the intermediate `yaml.load` result before passing to `JSON.stringify`. Reuse the same object-validation logic as `parseYaml`:

```ts
if (from === 'yaml' && to === 'json') {
  const parsed = yaml.load(content)
  if (parsed === null || parsed === undefined) {
    return { ok: true, value: '{}' }  // empty object is a safe JSON default
  }
  if (typeof parsed !== 'object' || Array.isArray(parsed)) {
    return {
      ok: false,
      error: 'YAML deve ser um objeto (chave: valor), não um array ou escalar',
    }
  }
  return { ok: true, value: JSON.stringify(parsed, null, 2) }
}
```

---

## Warnings

### WR-01: `React` not imported in `sonner.tsx` — `React.CSSProperties` used without import

**File:** `src/components/ui/sonner.tsx:37`

**Issue:** The file casts a style object `as React.CSSProperties` but has no `import React from 'react'` or `import type { CSSProperties } from 'react'`. With Next.js 15 / React 19 and the automatic JSX transform, React does not need to be in scope for JSX — but the React *namespace* (`React.CSSProperties`) is a separate type reference that still requires the import. In a standard TypeScript configuration this is a compilation error: `Cannot find namespace 'React'`.

```tsx
// Current
} as React.CSSProperties
```

**Fix:** Add the type import at the top of the file:

```tsx
import type { CSSProperties } from 'react'

// Then use:
} as CSSProperties
```

---

### WR-02: Publish can write stale content within the 300ms debounce window

**File:** `src/components/editor/agent-editor-client.tsx:153-157`

**Issue:** `handlePublish` writes `lastValidParsed` to the store. `lastValidParsed` is updated by the 300ms debounced parse handler. If the user types valid YAML and clicks Publish (or presses Cmd+S) before the 300ms timeout fires, the publish operation commits the *previous* valid state — not what is currently shown in the editor. The user sees their content in the editor but the saved agent does not match it.

**Fix:** Flush the parse synchronously on publish instead of relying on the stale debounced value:

```tsx
const handlePublish = useCallback(() => {
  if (parseError) return
  // Parse current content immediately — don't wait for debounce
  const result = parseYaml(editorValue)
  if (!result.ok) return
  updateAgent(agentId, { ...result.data, status: 'active' })
  setLastValidParsed(result.data)
  toast.success('Agent published successfully')
}, [parseError, editorValue, updateAgent, agentId])
```

---

### WR-03: Dirty flag stays `true` after successful publish

**File:** `src/components/editor/agent-editor-client.tsx:86-89`

**Issue:** After `handlePublish`, the store agent is updated with `{ ...lastValidParsed, status: 'active' }`. The `savedYaml` memo recomputes via `agentToYaml(updatedAgent)` — which now includes `status: active`. The `editorValue` (the raw YAML string the user typed) still contains `status: draft` (or whatever was in the editor), and YAML formatting from `yaml.dump` may also differ from the user's whitespace. Since YAML mode dirty comparison is raw string equality (`editorValue !== savedYaml`), they will not match. The dirty indicator (`•`) and the enabled Publish button persist after a successful publish, giving incorrect UX feedback.

**Fix:** Update `editorValue` after a successful publish to mirror what was actually saved:

```tsx
const handlePublish = useCallback(() => {
  if (parseError) return
  const result = parseYaml(editorValue)
  if (!result.ok) return
  const saved = { ...result.data, status: 'active' as const }
  updateAgent(agentId, saved)
  // Normalize editorValue to match what was saved so dirty flag clears
  const normalizedYaml = agentToYaml({ ...saved })
  setEditorValue(normalizedYaml)
  setLastValidParsed(result.data)
  toast.success('Agent published successfully')
}, [parseError, editorValue, updateAgent, agentId])
```

---

### WR-04: `AgentCard` throws on unknown `agent.status` from malformed localStorage

**File:** `src/components/dashboard/agent-card.tsx:28`

**Issue:** `const status = statusConfig[agent.status]` will be `undefined` if `agent.status` holds any value outside `active | draft | inactive`. Since agents are persisted in localStorage via Zustand `persist` and loaded without schema validation on startup, a user with manually edited or corrupted localStorage can inject an unexpected status value. The very next line accesses `status.className` — a `TypeError: Cannot read properties of undefined` that crashes the agents list.

**Fix:** Add a fallback for unknown status values:

```tsx
const status = statusConfig[agent.status] ?? {
  label: agent.status,
  className: 'bg-slate-400/15 text-slate-400 hover:bg-slate-400/15',
}
```

---

### WR-05: `DEFAULT_AGENT_YAML` is inconsistent with `createDraftAgent()` — missing `status` field

**File:** `src/lib/mock/agent-template.ts:26-30`

**Issue:** `createDraftAgent()` creates an agent with `status: 'draft'`. `agentToYaml()` serializes `status` as an editable field (it is not in the stripped set — only `id` and `createdAt` are excluded). So when the editor opens a real draft, the YAML includes `status: draft`. But `DEFAULT_AGENT_YAML` (the fallback template) does not include a `status` field. Any code path that exercises the fallback would produce an editor state with no `status`, causing `lastValidParsed` to lack the field and making `handlePublish` rely entirely on the `status: 'active'` override rather than the user's intent. More practically, if `DEFAULT_AGENT_YAML` is used directly in tests or future code, its output diverges from what `createDraftAgent` produces.

**Fix:** Add the `status` field to the template to match `createDraftAgent()`:

```ts
export const DEFAULT_AGENT_YAML = `name: New Agent
model: gpt-4o
status: draft
systemPrompt: You are a helpful assistant.
tools: []
`
```

---

## Info

### IN-01: Dirty indicator uses Tailwind `hidden` class instead of conditional rendering

**File:** `src/components/editor/agent-editor-client.tsx:203`

**Issue:** `<span className={isDirty ? 'text-orange-500 ml-1' : 'hidden'}>•</span>` — the element is always present in the DOM when `isDirty` is false; only its visibility is toggled. A conditional render is cleaner, avoids a text node with display-none in the heading, and is the idiomatic React pattern.

**Fix:**
```tsx
<h1 className="text-lg font-semibold text-foreground">
  {agent.name}
  {isDirty && <span className="text-orange-500 ml-1">•</span>}
</h1>
```

---

### IN-02: `convertContent` YAML→JSON does not validate intermediate result type — non-object YAML produces non-object JSON

**File:** `src/lib/editor/yaml-parser.ts:68-71`

**Issue:** If the user has entered a YAML array (`- item1\n- item2`) and switches to JSON mode, `yaml.load(content)` returns an array, and `JSON.stringify(array, null, 2)` produces `"[\n  \"item1\",\n  \"item2\"\n]"`. This is a well-formed JSON string and will not crash (unlike the `undefined` case in CR-02), but it is semantically invalid for an agent config. The editor would show JSON array content, and switching back to YAML mode would succeed but re-present the same invalid array. `parseYaml` would then report an error, leaving the user confused about how a valid-looking toggle produced an error. Validation in the fix for CR-02 handles this case as well.

**Fix:** Covered by the fix described in CR-02 — reject non-object intermediates in `convertContent` with a clear error instead of passing them through.

---

_Reviewed: 2026-07-18T00:00:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
