---
phase: 01-foundation
plan: "02"
subsystem: state
tags: [zustand, typescript, vitest, mock-data, persist-middleware]

requires:
  - phase: 01-01
    provides: scaffold Next.js 15 + Vitest jsdom harness + @/ alias + cn() util

provides:
  - Agent + AgentStatus type definitions (src/types/agent.ts) — contrato canônico para todas as fases
  - mockAgents array com 3 agentes cobrindo active/draft/inactive (src/lib/mock/agents.ts)
  - Barrel re-export (src/lib/mock/index.ts)
  - useAgentStore persisted Zustand store com persist middleware (ntools-agent-store)
  - usePlaygroundStore stub (Phase 3)
  - useMcpStore stub (Phase 4)
  - 10 unit tests passando (mock-agents.test.ts + use-agent-store.test.ts)

affects:
  - 01-03 (sidebar — pode ler useAgentStore)
  - 01-04 (dashboard — consome mockAgents via MockDataBootstrap + useAgentStore)
  - all-phases (Agent type é o contrato central de todas as fases)

tech-stack:
  added: []
  patterns:
    - Zustand v5 + persist middleware para estado cross-route (D-08)
    - Três stores focadas separadas — nunca um store monolítico (D-11)
    - Sem "use client" no arquivo de store — só em componentes consumidores
    - Mock localStorage em setup.ts para compatibilidade com Zustand persist no jsdom
    - TDD (RED→GREEN) para contrato de dados e store de agentes

key-files:
  created:
    - src/types/agent.ts
    - src/lib/mock/agents.ts
    - src/lib/mock/index.ts
    - src/stores/use-agent-store.ts
    - src/stores/use-playground-store.ts
    - src/stores/use-mcp-store.ts
    - src/__tests__/mock-agents.test.ts
    - src/__tests__/use-agent-store.test.ts
  modified:
    - src/__tests__/setup.ts

key-decisions:
  - "Sem 'use client' no arquivo de store (módulo, não componente) — adicionar em componentes consumidores"
  - "Mock de localStorage em setup.ts global: Zustand persist chama setItem ao setState; jsdom não expõe localStorage por padrão neste contexto"
  - "Verificação de persist name via localStorage.getItem('ntools-agent-store') em vez de acessar .persist.name interno (API Zustand v5 não expõe esse campo)"

patterns-established:
  - "Store pattern: create<T>()(persist((set) => ({...}), { name: 'ntools-*-store' })) sem use client"
  - "Stub pattern: create<T>()(() => ({ _stub: true })) com comentário indicando a fase-alvo"
  - "Test setup: localStorage mock em setup.ts para qualquer store com persist middleware"

requirements-completed: [SHELL-01]

duration: ~8min
completed: "2026-07-17"
---

# Phase 01, Plan 02: Tipo Agent + Mock Data + Stores Zustand Summary

**Contrato de dados do agente (`Agent` type + `mockAgents` 3 entradas) e três stores Zustand focadas (`useAgentStore` persistida, `usePlaygroundStore`/`useMcpStore` stubs), com 10 unit tests verdes.**

## Performance

- **Duration:** ~8 min
- **Started:** 2026-07-17T22:06:17Z
- **Completed:** 2026-07-17T22:14:34Z
- **Tasks:** 2 (ambas TDD: RED→GREEN)
- **Files modified:** 9 (7 criados + 2 modificados)

## Accomplishments

- `src/types/agent.ts` define `AgentStatus = "active" | "draft" | "inactive"` e `Agent` com 7 campos exatos do UI-SPEC Mock Data Contract
- `src/lib/mock/agents.ts` exporta 3 agentes (Support Bot/gpt-4o/active, Code Reviewer/claude-3-5-sonnet/draft, Data Analyst/gemini-2.0-flash/inactive) cobrindo todos os status
- `useAgentStore` persiste via Zustand persist middleware com chave `ntools-agent-store` sem `"use client"` — sobrevive à navegação entre rotas (D-08)
- Dois stores stub criados desde já (D-11): `usePlaygroundStore` (Phase 3) e `useMcpStore` (Phase 4)
- Mock de localStorage adicionado ao `setup.ts` global — resolve incompatibilidade do Zustand persist com jsdom

## Task Commits

1. **Task 1 RED — contrato mock-agents** — `882a250` (test)
2. **Task 1 GREEN — Agent type + mockAgents** — `ed2d106` (feat)
3. **Task 2 RED — use-agent-store** — `5e49bf3` (test)
4. **Task 2 GREEN — stores + localStorage mock** — `c8a1dad` (feat)

## Files Created/Modified

- `src/types/agent.ts` — AgentStatus union type + Agent interface com 7 campos
- `src/lib/mock/agents.ts` — 3 agentes (active/draft/inactive), import type { Agent }
- `src/lib/mock/index.ts` — barrel: export { mockAgents } from './agents'
- `src/stores/use-agent-store.ts` — Zustand persist, sem "use client", key ntools-agent-store
- `src/stores/use-playground-store.ts` — stub Phase 3, _stub: true
- `src/stores/use-mcp-store.ts` — stub Phase 4, _stub: true
- `src/__tests__/mock-agents.test.ts` — 5 testes: length, fields, status enum, coverage, uniqueness
- `src/__tests__/use-agent-store.test.ts` — 5 testes: initial state, setAgents, setSelectedAgentId, persist name
- `src/__tests__/setup.ts` — localStorage mock adicionado para Zustand persist

## Decisions Made

- Mock de localStorage no `setup.ts` global (não por-test) porque Zustand persist intercepta qualquer `setState` e chama `storage.setItem` imediatamente — a ausência de localStorage causava `TypeError: Cannot read properties of undefined (reading 'setItem')` antes mesmo de qualquer asserção.
- Persist name verificado via `localStorage.getItem('ntools-agent-store')` em vez de `(store as any).persist?.name` — Zustand v5 não expõe a chave `name` via interface pública do store; verificar que a chave aparece no localStorage é a forma mais robusta e de caixa-preta.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] localStorage ausente no jsdom causando TypeError no Zustand persist**
- **Found during:** Task 2 (fase GREEN, primeira execução dos testes)
- **Issue:** `useAgentStore.setState(...)` no `beforeEach` do teste causava `TypeError: Cannot read properties of undefined (reading 'setItem')` porque o Zustand persist middleware tenta persistir imediatamente no `setState`, mas o jsdom não expõe `localStorage` globalmente neste contexto
- **Fix:** Adicionado mock de localStorage baseado em Map ao `setup.ts` global via `Object.defineProperty(globalThis, 'localStorage', { value: localStorageMock })`
- **Files modified:** `src/__tests__/setup.ts`
- **Verification:** `npx vitest run` — 10/10 testes passam
- **Committed in:** `c8a1dad`

**2. [Rule 1 - Bug] Teste de persist name usando API interna inexistente no Zustand v5**
- **Found during:** Task 2 (fase GREEN, segunda execução)
- **Issue:** O teste tentava verificar `(useAgentStore as any).persist?.name` mas Zustand v5 não expõe esse campo — retornava `undefined`
- **Fix:** Reescrito para verificar `localStorage.getItem('ntools-agent-store')` após chamar `setAgents(mockAgents)` — abordagem de caixa-preta mais robusta
- **Files modified:** `src/__tests__/use-agent-store.test.ts`
- **Verification:** `npx vitest run src/__tests__/use-agent-store.test.ts` — 5/5 passam
- **Committed in:** `c8a1dad`

---

**Total deviations:** 2 auto-fixadas (ambas Rule 1 — bugs em ambiente de teste)
**Impact on plan:** Nenhum impacto na arquitetura ou nos contratos. As correções são exclusivamente no ambiente de teste (jsdom vs Zustand persist). Os arquivos de produção (`agent-store.ts`) não foram alterados.

## Issues Encountered

- O Zustand v5 mudou a interface interna do persist middleware comparado ao v4 — o campo `.persist.name` não é mais exposto publicamente. Resolvido usando verificação via localStorage (mais idiomática).

## Known Stubs

- `src/stores/use-playground-store.ts` — stub com `_stub: true`. Será expandido na Phase 3 (Playground).
- `src/stores/use-mcp-store.ts` — stub com `_stub: true`. Será expandido na Phase 4 (MCP Servers).

Estes stubs são **intencionais** (D-11 — três stores desde o início), não bloqueiam o objetivo do plano, e estão documentados com comentário de fase-alvo nos arquivos.

## Threat Flags

Nenhum. As únicas superfícies de segurança existentes (`useAgentStore` → localStorage) já estavam no threat model do plano (T-01-03 — accept: dados mock sem PII).

## User Setup Required

Nenhum — sem configuração de serviço externo.

## Next Phase Readiness

- Plano 01-03 (sidebar/nav) e 01-04 (dashboard) podem importar `useAgentStore` e `mockAgents` imediatamente
- `Agent` type é o contrato estável para todas as fases subsequentes
- SHELL-01 requerimento completado (data contract + store foundation)
- Blocker da STATE.md ainda aberto: verificar `@assistant-ui/react` mock runtime API antes da Phase 3

---
*Phase: 01-foundation*
*Completed: 2026-07-17*

## Self-Check: PASSED

| Check | Result |
|-------|--------|
| src/types/agent.ts exists | FOUND |
| src/lib/mock/agents.ts exists | FOUND |
| src/lib/mock/index.ts exists | FOUND |
| src/stores/use-agent-store.ts exists | FOUND |
| src/stores/use-playground-store.ts exists | FOUND |
| src/stores/use-mcp-store.ts exists | FOUND |
| src/__tests__/mock-agents.test.ts exists | FOUND |
| src/__tests__/use-agent-store.test.ts exists | FOUND |
| .planning/phases/01-foundation/01-02-SUMMARY.md exists | FOUND |
| commit 882a250 (RED mock-agents) | FOUND |
| commit ed2d106 (GREEN types+mock) | FOUND |
| commit 5e49bf3 (RED agent-store) | FOUND |
| commit c8a1dad (GREEN stores) | FOUND |
| commit 8fc6666 (docs) | FOUND |
| AgentStatus in agent.ts | OK |
| ntools-agent-store in use-agent-store.ts | OK |
| sem "use client" em use-agent-store.ts | OK |
| npx vitest run — 10/10 testes passam | OK |
| npx biome check src/types src/lib src/stores | OK |
