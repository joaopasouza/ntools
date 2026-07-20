---
phase: 02-agent-editor
plan: 03
subsystem: ui

tags: [yaml-json-toggle, dirty-flag, publish-flow, cmd-s, sonner, codemirror]

# Dependency graph
requires:
  - phase: 02-agent-editor
    plan: 01
    provides: convertContent/computeIsDirty/agentToYaml (yaml-parser.ts + dirty-flag.ts), updateAgent store action, Toaster mounted
  - phase: 02-agent-editor
    plan: 02
    provides: AgentEditorClient with split pane + editorValue/editorMode/parseError state

provides:
  - YamlJsonToggle component (pill switcher YAML/JSON, round-trip convertContent)
  - handleModeChange in AgentEditorClient (EDITOR-04: fails safely, no mode change on error)
  - isDirty derived state via computeIsDirty + savedYaml useMemo
  - handlePublish: updateAgent(id, {...lastValidParsed, status:'active'}) + toast.success
  - Dirty dot "•" (text-orange-500) in editor header — visible only when isDirty
  - Publish button disabled when !isDirty (D-13)
  - Cmd+S keydown handler on window

affects:
  - Nenhum plano posterior depende diretamente dos artefatos deste plano

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "YamlJsonToggle: pill buttons com cn() para active/inactive state — sem Button shadcn (evita variante extra)"
    - "handleModeChange: convertContent round-trip; ok:false → parseError 'Cannot convert: fix errors first', modo preservado"
    - "savedYaml via useMemo([agent]) + computeIsDirty via useMemo([editorValue, savedYaml, editorMode])"
    - "handlePublish guarda parseError antes de escrever no store (T-02-04)"
    - "Cmd+S via useEffect com deps [isDirty, handlePublish] — cleanup no unmount"

key-files:
  created:
    - src/components/editor/yaml-json-toggle.tsx
  modified:
    - src/components/editor/agent-editor-client.tsx

key-decisions:
  - "Tasks 1 e 2 implementadas em um único commit: ambas modificam agent-editor-client.tsx e as mudanças são interdependentes (isDirty depende de editorMode que depende do toggle). Separar em dois commits exigiria um estado intermediário inválido."
  - "handlePublish como useCallback com deps [parseError, updateAgent, agentId, lastValidParsed]: segue convenção do codebase para handlers que capturam state"
  - "Dirty dot com span hidden/visible (não conditional rendering): mantém árvore JSX estável, padrão estabelecido no ErrorBanner do Plan 02"

# Metrics
duration: ~3min
completed: 2026-07-18
---

# Phase 02 Plan 03: Toggle YAML/JSON + Dirty Flag + Publish Summary

**YamlJsonToggle com round-trip de formato + dirty dot (•) no header + Publish flow com updateAgent + toast + Cmd+S — editor loop completo**

## Performance

- **Duration:** ~3 min
- **Started:** 2026-07-18T01:45:40Z
- **Completed:** 2026-07-18T01:48:40Z
- **Tasks:** 2 (ambas auto, implementadas juntas)
- **Files created:** 1 (yaml-json-toggle.tsx)
- **Files modified:** 1 (agent-editor-client.tsx)

## Accomplishments

- `YamlJsonToggle`: pill switcher YAML/JSON per UI-SPEC Pattern 3 (active `bg-secondary text-foreground font-medium`, inactive `text-muted-foreground hover:text-foreground`), labels uppercase
- `handleModeChange`: chama `convertContent(editorValue, editorMode, next)` — ok:true atualiza valor+modo+limpa erro, ok:false mantém modo e seta `'Cannot convert: fix errors first'` (EDITOR-04)
- `savedYaml` via `useMemo(() => agentToYaml(agent), [agent])` — serialização lazy dos campos editáveis do agente salvo
- `isDirty` via `useMemo(() => computeIsDirty(...), [editorValue, savedYaml, editorMode])` — compara raw string (YAML mode) ou objetos deserializados (JSON mode)
- Header dirty dot: `<span className={isDirty ? 'text-orange-500 ml-1' : 'hidden'}>•</span>` — text-orange-500 EXCLUSIVO para este elemento (UI-SPEC Color contract)
- Publish button: `disabled={!isDirty}` — desabilitado quando limpo (D-13)
- `handlePublish`: guard `if (parseError) return` (T-02-04), depois `updateAgent(agentId, { ...lastValidParsed, status: 'active' })` + `toast.success('Agent published successfully')` (D-11/D-12)
- Cmd+S: `useEffect` com `window.addEventListener('keydown', handler)`, `preventDefault()`, chama `handlePublish()` quando `isDirty` — cleanup no unmount (UI-SPEC Pattern 7)
- 59/59 testes verdes (nenhum novo teste necessário — lógica já coberta pelos testes das funções puras em Plan 01)

## Task Commits

1. **Tasks 1+2: YamlJsonToggle + round-trip + dirty flag + Publish + Cmd+S** — `ade3314` (feat)

## Files Created/Modified

- `src/components/editor/yaml-json-toggle.tsx` — novo, `'use client'`, pill switcher com `cn()`, imports `EditorMode` de yaml-parser
- `src/components/editor/agent-editor-client.tsx` — modificado:
  - Novos imports: `useMemo`, `toast`, `convertContent`, `computeIsDirty`, `YamlJsonToggle`
  - `editorMode` agora mutável (`setEditorMode`)
  - `updateAgent` seletor do store
  - `savedYaml` + `isDirty` derivados via `useMemo`
  - `handleModeChange` (round-trip + falha segura)
  - `handlePublish` (guard parseError + updateAgent + toast)
  - Cmd+S `useEffect`
  - Header: dirty dot + Publish button
  - Left panel: `YamlJsonToggle` acima do `ErrorBanner`

## Decisions Made

- **Tasks 1 e 2 em commit único:** As mudanças no `AgentEditorClient` das duas tasks são interdependentes — `isDirty` depende de `editorMode` que é gerenciado pelo toggle. Implementar separadamente criaria um estado intermediário onde `editorMode` teria setter sem consumidor (acumularia TypeScript warnings). A separação não agrega clareza ao histórico neste caso.

## Deviations from Plan

### Auto-fixed Issues

Nenhum.

---

**Total deviations:** 0 — plano executado conforme especificado.

## Issues Encountered

Nenhum bloqueio. TypeScript verificou zero erros em primeira tentativa.

## Known Stubs

Nenhum. Todos os 3 requisitos (EDITOR-04, EDITOR-05, EDITOR-06) estão completamente implementados e funcionais. Nenhum dado mockado flui para rendering através de caminhos não implementados.

## Threat Flags

- **T-02-01 (convertContent):** Confirmado — `convertContent` usa `yaml.load` (DEFAULT_SCHEMA) + JSON.parse; exceções capturadas e retornadas como `ok:false`. Modo preservado em falha, sem throw para o render.
- **T-02-04 (handlePublish):** Confirmado — guard `if (parseError) return` antes de qualquer acesso a `lastValidParsed`; `status: 'active'` hard-coded (não user-supplied).
- **T-02-03 (localStorage):** Accept — protótipo de UI com mock data; sem PII ou secrets.

Nenhuma superfície nova além do threat_model documentado no plano.

## User Setup Required

Nenhum. Todos os pacotes e infrastructure já instalados nos Plans 01 e 02.

## Next Phase Readiness

- **Phase 03** (playground) pode usar `updateAgent` diretamente do store — ação já disponível
- Editor loop completo: dev pode criar/editar agente em YAML ou JSON, ver preview ao vivo, publicar com status Active e persistir via Zustand persist

---
*Phase: 02-agent-editor*
*Completed: 2026-07-18*
