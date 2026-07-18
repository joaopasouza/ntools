---
phase: 02-agent-editor
plan: 02
subsystem: ui

tags: [codemirror, react-resizable-panels, live-preview, tdd, editor-route]

# Dependency graph
requires:
  - phase: 02-agent-editor
    plan: 01
    provides: parseYaml/agentToYaml/EditorMode (yaml-parser.ts), DEFAULT_AGENT_YAML (agent-template.ts), useAgentStore with updateAgent, all 7 editor packages installed

provides:
  - Server Component route /agents/[id]/edit with next/dynamic ssr:false
  - CodeEditor wrapper (CodeMirror 6, oneDark, memoized extensions)
  - LivePreviewCard (name/model/prompt/tools preview, Partial<Agent>)
  - ErrorBanner (role=alert, destructive tokens, null-safe)
  - AgentEditorClient (60/40 split pane, local state, debounced parse, redirect guard)

affects:
  - 02-03 (AgentEditorClient receives dirty dot + Publish button + Cmd+S)
  - 02-04 (agents page links to /agents/[id]/edit using existing route)

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "next/dynamic ssr:false in Server Component page — CodeMirror uses navigator at module scope"
    - "extensions useMemo([mode]) in CodeEditor — prevents CodeMirror reconfiguration flicker on every keystroke"
    - "editorValue in useState (never Zustand) — prevents onChange→store→re-render loop"
    - "debounceTimer useRef with clearTimeout on unmount — 300ms debounce for parseYaml"
    - "lastValidParsed freezes on parse error (setLastValidParsed only inside result.ok === true)"
    - "Base UI Button render prop (<Link />) instead of asChild (Radix) — shadcn v4 migration"

key-files:
  created:
    - src/app/(platform)/agents/[id]/edit/page.tsx
    - src/components/editor/code-editor.tsx
    - src/components/editor/live-preview-card.tsx
    - src/components/editor/error-banner.tsx
    - src/components/editor/agent-editor-client.tsx
    - src/__tests__/live-preview-card.test.tsx
  modified: []

key-decisions:
  - "Button 'render' prop instead of 'asChild': shadcn v4 uses Base UI (@base-ui/react/button) which uses render prop pattern; asChild is a Radix UI concept not available here (already known from Phase 01-03 SidebarMenuButton)"
  - "ErrorBanner always rendered (not conditional in JSX): component itself returns null when message is falsy — keeps the JSX tree stable and avoids unnecessary re-mounts"
  - "LivePreviewCard is a standalone component (not AgentCard reuse): per D-08, dedicated component needed for read-only preview with Partial<Agent> and different layout from the dashboard card"

# Metrics
duration: ~15min
completed: 2026-07-18
---

# Phase 02 Plan 02: Agent Editor UI Summary

**Editor UI vertical slice: /agents/[id]/edit com CodeMirror 6 + split pane 60/40 + LivePreviewCard atualizado a cada keystroke válido + ErrorBanner que congela o preview no último estado válido**

## Performance

- **Duration:** ~15 min
- **Started:** 2026-07-18T01:15:00Z
- **Completed:** 2026-07-18T01:30:49Z
- **Tasks:** 3 (1 auto + 1 TDD + 1 auto)
- **Files created:** 6 (5 componentes/rota + 1 arquivo de teste)
- **Files modified:** 0

## Accomplishments

- Rota `/agents/[id]/edit` como Server Component com `next/dynamic ssr:false` — CodeMirror não toca o servidor
- `CodeEditor`: CodeMirror 6 com `oneDark` theme, `basicSetup` (line numbers, fold gutter, bracket matching), `extensions` memoizadas por `[mode]` — sem flicker a cada keystroke
- `LivePreviewCard`: exibe name (fallback "Unnamed Agent"), model badge (fallback "—"), systemPrompt truncado em 120 chars com "…", tool count copy "N tools configured" / "No tools configured" — segurança T-02-02: JSX text puro sem `dangerouslySetInnerHTML`
- `ErrorBanner`: retorna `null` quando `message` é falsy; `role="alert"` com ícone `AlertCircle` aria-hidden e tokens destructive
- `AgentEditorClient`: split 60/40 com `autoSaveId="agent-editor"`, `minSize={20}` no preview, debounce 300ms, preview congelado em erro de parse (D-10), redirect guard D-07
- 13 novos testes no ciclo TDD (RED → GREEN); 56/56 testes verdes na suite completa

## Task Commits

1. **Task 1: Editor route + CodeMirror wrapper** — `3f38c34` (feat)
2. **Task 2 RED: testes para LivePreviewCard e ErrorBanner** — `727c500` (test)
3. **Task 2 GREEN: implementa LivePreviewCard e ErrorBanner** — `3eb5735` (feat)
4. **Task 3: AgentEditorClient** — `1d3780c` (feat)

## TDD Gate Compliance

| Gate | Commit | Status |
|------|--------|--------|
| RED (test) | `727c500` test(02-02): testes RED para LivePreviewCard e ErrorBanner | PASS |
| GREEN (feat) | `3eb5735` feat(02-02): implementa LivePreviewCard e ErrorBanner (GREEN) | PASS |
| REFACTOR | N/A — código limpo após GREEN | SKIP |

## Files Created/Modified

- `src/app/(platform)/agents/[id]/edit/page.tsx` — Server Component, `next/dynamic` com `ssr:false`, `await params`
- `src/components/editor/code-editor.tsx` — wrapper CodeMirror 6, `oneDark`, `useMemo([mode])` para extensions
- `src/components/editor/live-preview-card.tsx` — preview read-only, `Partial<Agent>`, truncação 120 chars, copy D-09
- `src/components/editor/error-banner.tsx` — banner condicional, `role="alert"`, tokens destructive, `AlertCircle` aria-hidden
- `src/components/editor/agent-editor-client.tsx` — root do editor, split pane v3, estado local, debounce 300ms, redirect guard
- `src/__tests__/live-preview-card.test.tsx` — 13 testes (9 LivePreviewCard + 3 ErrorBanner + 1 XSS security)

## Decisions Made

- **Button `render` prop em vez de `asChild`:** A UI-SPEC Pattern 2 referenciei `asChild` (padrão Radix UI), mas o Button do shadcn v4 usa Base UI (`@base-ui/react/button`) que expõe `render` prop para polimorfismo. Isso já era conhecido desde Phase 01-03 (SidebarMenuButton). A correção foi trivial — detectada pelo TypeScript.

- **ErrorBanner sempre montado no JSX:** Em vez de `{parseError && <ErrorBanner />}`, usei `<ErrorBanner message={parseError} />` (o componente retorna `null` internamente). Mantém a árvore JSX estável e evita unmount/remount do componente a cada transição erro→válido.

- **LivePreviewCard standalone (não reutiliza AgentCard):** Decisão D-08 do CONTEXT.md, confirmada: o AgentCard aceita `Agent` completo e tem layout diferente (status badge, hover behavior). O LivePreviewCard aceita `Partial<Agent>` e tem foco em legibilidade do conteúdo editável.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] `asChild` substituído por `render` prop no Button**
- **Found during:** Task 3 — TypeScript check `npx tsc --noEmit`
- **Issue:** UI-SPEC Pattern 2 mostrava `<Button asChild>` mas o Button do shadcn v4 usa Base UI (`@base-ui/react/button`) que não tem `asChild`. TypeScript: `Property 'asChild' does not exist on type ButtonProps`.
- **Fix:** Substituído por `<Button render={<Link href="/agents" />}>` — padrão Base UI para polimorfismo de elemento.
- **Files modified:** `src/components/editor/agent-editor-client.tsx`
- **Commit:** `1d3780c` (mesma task, correção inline)

---

**Total deviations:** 1 auto-fixed (Rule 1 — bug TypeScript)
**Impact on plan:** Nenhum — correção de uma linha, sem mudança funcional. Padrão `render` é semanticamente equivalente a `asChild`.

## Issues Encountered

Nenhum bloqueio. O TypeScript identificou o erro de `asChild` imediatamente na verificação pós-criação.

## Known Stubs

Nenhum. Todos os 5 componentes estão completamente implementados. Os únicos campos "deferred" são o dirty dot e o Publish button, que são feature work do Plan 03, não stubs — o header container está pronto para recebê-los.

## Threat Flags

Nenhuma superfície nova além do threat_model documentado no plano:
- T-02-01 (parseYaml): delegado ao yaml-parser.ts do Plan 01 (DEFAULT_SCHEMA, try/catch) — sem mudança
- T-02-02 (systemPrompt render): confirmado — `LivePreviewCard` renderiza `{promptExcerpt}` como JSX text puro, sem `dangerouslySetInnerHTML`. Verificado por teste XSS (`'<script>alert("xss")</script>'` visível como texto literal).

## User Setup Required

Nenhum. Todos os pacotes já foram instalados no Plan 01.

## Next Phase Readiness

- **02-03** pode estender `AgentEditorClient` com dirty dot + Publish button — o header container `{/* Plan 03: ... */}` está reservado
- **02-03** pode importar `computeIsDirtyFromAgent` do dirty-flag.ts (Plan 01) para o isDirty
- **02-03** pode adicionar o mode toggle (`YamlJsonToggle`) — `editorMode` já está em useState, só precisa do setter exposto
- **02-04** pode usar a rota `/agents/[id]/edit` via `<Link>` nos AgentCards

---
*Phase: 02-agent-editor*
*Completed: 2026-07-18*
