---
phase: 02-agent-editor
plan: 01
subsystem: ui
tags: [codemirror, yaml, js-yaml, zustand, sonner, react-resizable-panels, tdd]

# Dependency graph
requires:
  - phase: 01-foundation
    provides: Zustand store (useAgentStore), Agent type, Vitest test infrastructure, shadcn/ui components

provides:
  - parseYaml / convertContent / agentToYaml pure functions (src/lib/editor/yaml-parser.ts)
  - computeIsDirty / computeIsDirtyFromAgent pure functions (src/lib/editor/dirty-flag.ts)
  - createDraftAgent factory + DEFAULT_AGENT_YAML constant (src/lib/mock/agent-template.ts)
  - updateAgent + addAgent store actions (src/stores/use-agent-store.ts)
  - Toaster mounted app-wide at bottom-right (src/app/layout.tsx)
  - All 7 editor packages installed at pinned versions

affects:
  - 02-02 (CodeMirror editor UI consumes yaml-parser, dirty-flag, react-resizable-panels)
  - 02-03 (AgentEditorClient consumes updateAgent, computeIsDirtyFromAgent, sonner toast)
  - 02-04 (agents page uses addAgent + createDraftAgent for New Agent flow)

# Tech tracking
tech-stack:
  added:
    - "@uiw/react-codemirror@4.25.11 (React wrapper CodeMirror 6)"
    - "@codemirror/lang-yaml@6.1.3 (YAML syntax highlighting)"
    - "@codemirror/lang-json@6.0.2 (JSON syntax highlighting)"
    - "@codemirror/theme-one-dark@6.1.3 (dark editor theme)"
    - "react-resizable-panels@3.0.6 (split pane layout — pinned exact, v4 removes autoSaveId)"
    - "js-yaml@4.3.0 (YAML parse/serialize — pinned exact, v5 has breaking API)"
    - "sonner@2.0.7 + src/components/ui/sonner.tsx (toast notifications via shadcn CLI)"
    - "@types/js-yaml@4.0.9 (devDep — js-yaml 4 ships without bundled types)"
  patterns:
    - "Pure-module pattern: lib/ files have no 'use client'; browser components are consumers"
    - "Exact version pins (no ^ prefix) for packages with known breaking major bumps"
    - "TDD RED→GREEN for pure logic: test files committed before implementation"
    - "computeIsDirtyFromAgent convenience wrapper reduces boilerplate in components"

key-files:
  created:
    - src/lib/editor/yaml-parser.ts
    - src/lib/editor/dirty-flag.ts
    - src/lib/mock/agent-template.ts
    - src/components/ui/sonner.tsx
    - src/__tests__/yaml-parser.test.ts
    - src/__tests__/dirty-flag.test.ts
  modified:
    - src/stores/use-agent-store.ts
    - src/app/layout.tsx
    - src/__tests__/use-agent-store.test.ts
    - package.json

key-decisions:
  - "react-resizable-panels and js-yaml pinned as exact versions (no ^ prefix) — prevents accidental resolution to breaking major v4/v5"
  - "computeIsDirtyFromAgent helper added to dirty-flag.ts — satisfies key_links contract (agentToYaml import) and provides real utility to components"
  - "parseYaml treats empty/whitespace as { ok: true, data: {} } — blank editor is a valid starting state, not an error (Pitfall 4 guard)"
  - "yaml.DEFAULT_SCHEMA only (never FULL_SCHEMA) — safe schema prevents !!js/function execution on user-authored YAML (T-02-01)"

patterns-established:
  - "yaml-parser.ts: all js-yaml calls wrapped in try/catch; empty string guarded before yaml.load()"
  - "dirty-flag.ts: parse error in any mode returns true (dirty) without throwing"
  - "Store module: no 'use client'; actions use set((state) => ...) for immutable updates"

requirements-completed: [EDITOR-02, EDITOR-04, EDITOR-05, EDITOR-06]

# Metrics
duration: 9min
completed: 2026-07-18
---

# Phase 02 Plan 01: Agent Editor Foundation Summary

**parseYaml/convertContent/agentToYaml pure functions + computeIsDirty + Zustand updateAgent/addAgent + Sonner Toaster — tested foundation for the CodeMirror editor slices**

## Performance

- **Duration:** ~9 min
- **Started:** 2026-07-18T01:10:00Z
- **Completed:** 2026-07-18T01:19:32Z
- **Tasks:** 3 (1 checkpoint gate + 2 auto, Task 3 TDD)
- **Files modified:** 10 (3 new lib files, 3 new test files, 1 store, 1 layout, 1 sonner, 1 package.json)

## Accomplishments

- 7 packages installed at pinned exact versions (react-resizable-panels@3.0.6, js-yaml@4.3.0 exact; rest with ^ minor-safe)
- Pure logic layer fully tested: 12 yaml-parser tests + 6 dirty-flag tests + 3 store action tests = 21 new assertions
- 43/43 tests green across 7 test files after plan completion
- Toaster mounted app-wide; updateAgent + addAgent store actions wired
- Security: js-yaml DEFAULT_SCHEMA only, no FULL_SCHEMA usage (T-02-01)

## Task Commits

1. **Task 1: Package legitimacy gate** — human checkpoint, no code commit (gate approved)
2. **Task 2: Install stack + store + Toaster** — `b7707a3` (feat)
3. **Task 3 RED: Failing tests for yaml-parser + dirty-flag** — `80eeca8` (test)
4. **Task 3 GREEN: yaml-parser + dirty-flag + agent-template implementations** — `f6762ff` (feat)

## TDD Gate Compliance

| Gate | Commit | Status |
|------|--------|--------|
| RED (test) | `80eeca8` test(02-01): testes RED para yaml-parser e dirty-flag | PASS |
| GREEN (feat) | `f6762ff` feat(02-01): implementa yaml-parser, dirty-flag e agent-template | PASS |
| REFACTOR | N/A — code clean after GREEN | SKIP |

## Files Created/Modified

- `src/lib/editor/yaml-parser.ts` — parseYaml, convertContent, agentToYaml + EditorMode/ParseResult/ConvertResult types
- `src/lib/editor/dirty-flag.ts` — computeIsDirty (raw compare YAML / JSON.stringify compare JSON) + computeIsDirtyFromAgent helper
- `src/lib/mock/agent-template.ts` — createDraftAgent factory + DEFAULT_AGENT_YAML constant
- `src/components/ui/sonner.tsx` — shadcn CLI generated Toaster wrapper
- `src/__tests__/yaml-parser.test.ts` — 12 tests (parseYaml: valid/invalid/empty/array/scalar; convertContent: round-trip/errors/same-mode)
- `src/__tests__/dirty-flag.test.ts` — 6 tests (yaml mode equal/diff/parse-error; json mode equal/diff/invalid)
- `src/__tests__/use-agent-store.test.ts` — +3 tests (updateAgent by id, isolamento, addAgent append)
- `src/stores/use-agent-store.ts` — +updateAgent + addAgent actions (no 'use client')
- `src/app/layout.tsx` — +Toaster position="bottom-right" inside ThemeProvider
- `package.json` — 7 new deps + 1 devDep; react-resizable-panels and js-yaml pinned exact

## Decisions Made

- **Exact version pins:** `react-resizable-panels` and `js-yaml` are in exact pin form (`"3.0.6"`, `"4.3.0"` without `^`) because their respective v4 and v5 have breaking API changes. This prevents `npm update` from silently breaking the editor. The other 5 packages use safe `^` minor ranges.
- **computeIsDirtyFromAgent helper:** Added to `dirty-flag.ts` to satisfy the plan's `key_links` contract (requires `agentToYaml` import from `./yaml-parser`). The helper wraps `agentToYaml(agent)` + `computeIsDirty(...)` and reduces boilerplate in component code.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Missing Critical] Adicionado computeIsDirtyFromAgent ao dirty-flag.ts**
- **Found during:** Task 3 GREEN (verificação de acceptance criteria)
- **Issue:** A acceptance criteria exigia `dirty-flag.ts` importando `agentToYaml` de `./yaml-parser` (key_links do frontmatter do plano). A implementação inicial importava apenas o tipo `EditorMode` — a dependência declarada no contrato não estava satisfeita, o que resultaria em TypeScript "unused import" se adicionado sem uso.
- **Fix:** Adicionado `computeIsDirtyFromAgent(editorValue, savedAgent, mode)` que chama `agentToYaml(savedAgent)` internamente — usa o import de forma real e produz utilidade concreta para componentes.
- **Files modified:** src/lib/editor/dirty-flag.ts
- **Verification:** Todos os 6 testes dirty-flag passam; import real verificado
- **Committed in:** f6762ff (Task 3 GREEN commit)

---

**Total deviations:** 1 auto-fixed (Rule 2 — missing critical)
**Impact on plan:** Auto-fix satisfaz o contrato de key_links do plano e adiciona utilidade real. Sem scope creep.

## Issues Encountered

None — o plano executou sem bloqueios após aprovação da gate de supply-chain.

## Known Stubs

None — todas as funções estão completamente implementadas e testadas. Nenhum dado mockado flui para rendering de UI neste plano (plano é camada de lógica pura + store).

## Threat Flags

Nenhum surface novo além do threat_model já documentado no plano. T-02-01 mitigado: `yaml.load` usa DEFAULT_SCHEMA (confirmado via grep — FULL_SCHEMA aparece apenas em comentário de aviso).

## User Setup Required

None — nenhuma configuração externa necessária.

## Next Phase Readiness

- **02-02** pode consumir `react-resizable-panels@3.0.6`, `@uiw/react-codemirror@4.25.11`, `@codemirror/lang-yaml`, `@codemirror/lang-json`, `@codemirror/theme-one-dark` — todos instalados
- **02-02** pode importar `yaml-parser.ts` e `dirty-flag.ts` diretamente
- **02-03** pode usar `updateAgent` e `addAgent` do store para o save flow
- **02-04** pode usar `createDraftAgent` + `addAgent` para o fluxo New Agent

---
*Phase: 02-agent-editor*
*Completed: 2026-07-18*
