---
phase: 01-foundation
plan: "04"
subsystem: ui
tags: [nextjs, dashboard, zustand, shadcn, vitest, tdd, mock-data, agent-card]

requires:
  - phase: 01-01
    provides: scaffold Next.js 15 + shadcn card/badge/button + dark tokens
  - phase: 01-02
    provides: Agent type + mockAgents + useAgentStore persisted
  - phase: 01-03
    provides: (platform)/layout.tsx shell com sidebar (SHELL-02)

provides:
  - AgentCard client component (nome + chip de modelo + badge de status acessível)
  - AgentGrid client component (grid responsivo + empty state, lê useAgentStore)
  - MockDataBootstrap client component (semeia store uma vez, guardado por agents.length === 0)
  - Dashboard page em / dentro do platform shell (SHELL-01 completo)
  - 9 testes verdes (agent-card.test.tsx × 6 + agent-grid.test.tsx × 3)
  - Remoção de src/app/page.tsx (sem colisão de rota em Next.js)

affects:
  - Phase 2 (Agent Editor) — CTA "Create Agent" não funcional; substituir por link para /agents
  - all-phases — Dashboard é a home page do produto; store persiste cross-route

tech-stack:
  added: []
  patterns:
    - MockDataBootstrap pattern — client component que semeia store via useEffect guardado por agents.length === 0
    - AgentCard pattern — Card shadcn com status badge semântico e texto acessível (Active/Draft/Inactive)
    - AgentGrid pattern — lê Zustand store direto via useAgentStore((s) => s.agents), sem prop drilling
    - RSC DashboardPage — delega a client children (MockDataBootstrap + AgentGrid) sem "use client"
    - TDD RED→GREEN por componente: test file com import ausente → falha → implementar → passar

key-files:
  created:
    - src/components/dashboard/agent-card.tsx
    - src/components/dashboard/agent-grid.tsx
    - src/components/dashboard/mock-data-bootstrap.tsx
    - src/app/(platform)/page.tsx
    - src/__tests__/agent-card.test.tsx
    - src/__tests__/agent-grid.test.tsx
  modified: []
  deleted:
    - src/app/page.tsx (colisão de rota com (platform)/page.tsx — removida)

key-decisions:
  - "MockDataBootstrap usa useEffect com guards agents.length === 0 para não sobrescrever estado persistido no reload (Pitfall 4 do RESEARCH)"
  - "AgentCard usa h2 para nome do agente (heading role acessível nos testes via getByRole('heading'))"
  - "AgentGrid usa useAgentStore((s) => s.agents) sem prop drilling — store é acessível de qualquer client component"
  - "DashboardPage em (platform)/page.tsx — RSC puro, sem 'use client'; delega tudo a client children"
  - "src/app/page.tsx deletada — Next.js App Router não permite dois arquivos resolvendo para a mesma rota (/)"

patterns-established:
  - "MockDataBootstrap pattern: useEffect + guard agents.length === 0 + setAgents(mockAgents) + return null"
  - "Status badge: statusConfig lookup table com label + className por status; label é texto real (não color-only)"
  - "AgentCard heading: h2 direto (não CardTitle) para garantir role='heading' nos testes de acessibilidade"
  - "TDD em UI: RED = criar test importando componente inexistente → vitest fails on transform error; GREEN = criar componente"

requirements-completed: [SHELL-01]

duration: ~3min
completed: "2026-07-17"
---

# Phase 01, Plan 04: Dashboard (SHELL-01 completo) Summary

**Dashboard interativo em `/` dentro do platform shell: AgentCard (nome + chip de modelo + badge de status acessível), AgentGrid (grid responsivo + empty state) e MockDataBootstrap (semeadura única guardada) — SHELL-01 completo com 22 testes verdes.**

## Performance

- **Duration:** ~3 min
- **Started:** 2026-07-17T22:41:50Z
- **Completed:** 2026-07-17T22:45:00Z
- **Tasks:** 2 (ambas TDD: RED→GREEN)
- **Files modified:** 7 (6 criados + 1 deletado)

## Accomplishments

- `src/components/dashboard/agent-card.tsx` — `AgentCard` client component com `h2` para nome (heading acessível), `Badge secondary` para chip de modelo, e badge de status com texto real (Active/Draft/Inactive) e cores semânticas (green/slate/amber); sem `dangerouslySetInnerHTML` (T-01-07)
- `src/components/dashboard/mock-data-bootstrap.tsx` — `MockDataBootstrap` client component com `useEffect` guardado por `agents.length === 0`; semeia `setAgents(mockAgents)` uma única vez e retorna `null` (D-10)
- `src/components/dashboard/agent-grid.tsx` — `AgentGrid` lê `useAgentStore((s) => s.agents)`; grid `grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3` quando populado; empty state centrado com heading e CTA quando vazio
- `src/app/(platform)/page.tsx` — RSC DashboardPage sem `"use client"` que delega a `MockDataBootstrap` + `AgentGrid`; header com título "Dashboard" e botão "Create Agent" (CTA não funcional em Phase 1)
- `src/app/page.tsx` deletado — elimina colisão de rota (`/` não pode ter dois page.tsx em Next.js App Router)
- 22 testes verdes totais (5 arquivos de teste): card (6), grid (3), mock-agents (5), agent-store (5), app-sidebar (3)

## Task Commits

1. **Task 1 RED — agent-card tests** — `a610e1a` (test)
2. **Task 1 GREEN — AgentCard + MockDataBootstrap** — `a5fd1ee` (feat)
3. **Task 2 RED — agent-grid tests** — `147e1b1` (test)
4. **Task 2 GREEN — AgentGrid + dashboard page + remove root** — `c2a750b` (feat)

## Files Created/Modified

- `src/components/dashboard/agent-card.tsx` — "use client"; Card shadcn; h2 para nome; Badge secondary para modelo; Badge status com Active/Draft/Inactive
- `src/components/dashboard/mock-data-bootstrap.tsx` — "use client"; useEffect guardado por agents.length === 0; setAgents(mockAgents); return null
- `src/components/dashboard/agent-grid.tsx` — "use client"; useAgentStore read; grid responsivo; empty state com h2 "No agents yet"
- `src/app/(platform)/page.tsx` — RSC; MockDataBootstrap + AgentGrid; header Dashboard + Create Agent button
- `src/__tests__/agent-card.test.tsx` — 6 testes: heading, model, status badge × 3, acessibilidade
- `src/__tests__/agent-grid.test.tsx` — 3 testes: 3 cards com nomes, empty state heading, empty state body
- `src/app/page.tsx` — DELETADO (colisão de rota resolvida)

## Decisions Made

- `AgentCard` usa `h2` diretamente (não `CardTitle` do shadcn) para garantir `role="heading"` sem precisar de mock — `CardTitle` é um `div` que não possui role semântico implícito, o que causaria `getByRole('heading')` falhar nos testes.
- `MockDataBootstrap` guards `agents.length === 0` — preserva estado persistido via Zustand persist/localStorage em reloads subsequentes (documentado no RESEARCH como Pitfall 4).
- Import order corrigido via `biome check --write` em `agent-card.tsx`, `mock-data-bootstrap.tsx` e `(platform)/page.tsx` (Biome ordena por caminho de módulo).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Biome organizeImports em 3 arquivos**
- **Found during:** Task 1 e Task 2 (verificação pós-criação)
- **Issue:** Biome 2.x ordena imports por caminho de módulo (@/ antes de lucide-react em alguns casos). Os arquivos criados tinham ordem diferente.
- **Fix:** `npx biome check --write` em cada arquivo afetado (agent-card.tsx, mock-data-bootstrap.tsx, (platform)/page.tsx). Correção automática, sem impacto funcional.
- **Files modified:** os 3 arquivos acima
- **Commits:** a5fd1ee, c2a750b

---

**Total deviations:** 1 auto-corrigida (Rule 1 — import ordering)
**Impact on plan:** Nenhum impacto arquitetural ou funcional. Biome organizeImports é determinístico e idempotente.

## Known Stubs

- `src/app/(platform)/page.tsx` — botão "Create Agent" no header é CTA não funcional (Phase 1). Será conectado à rota `/agents` na Phase 2.
- `src/components/dashboard/agent-grid.tsx` — botão "Create Agent" no empty state é igualmente não funcional (Phase 1). Mesma conexão na Phase 2.

Ambos os stubs são **intencionais** (D-05 — Walking Skeleton; CTA marcado como non-functional no plano). Não bloqueiam o objetivo do plano (SHELL-01).

## Threat Flags

Nenhuma superfície nova além do que estava no threat model do plano (T-01-07 accept/mitigate — campos do agent renderizados como JSX text pelo React; T-01-08 accept — dados mock sem PII). Nenhum `dangerouslySetInnerHTML` em nenhum arquivo do dashboard.

## User Setup Required

Nenhum — sem configuração de serviço externo. `npm run dev` inicia o dev server; abrir `http://localhost:3000` confirma o dashboard com os três agentes mock dentro do platform shell.

## Next Phase Readiness

- Phase 01 (foundation) completamente executada — SHELL-01, SHELL-02 e SHELL-03 completos
- Phase 2 (Agent Editor) pode agora substituir o stub `/agents/page.tsx` com o editor real e conectar os CTAs "Create Agent"
- `useAgentStore.selectedAgentId` disponível para Phase 2 vincular card → editor
- Store persiste cross-route: navegar para /agents e voltar mantém os mesmos agentes no dashboard

---
*Phase: 01-foundation*
*Completed: 2026-07-17*

## Self-Check: PASSED

| Check | Result |
|-------|--------|
| src/components/dashboard/agent-card.tsx existe | FOUND |
| src/components/dashboard/agent-grid.tsx existe | FOUND |
| src/components/dashboard/mock-data-bootstrap.tsx existe | FOUND |
| src/app/(platform)/page.tsx existe | FOUND |
| src/__tests__/agent-card.test.tsx existe | FOUND |
| src/__tests__/agent-grid.test.tsx existe | FOUND |
| src/app/page.tsx NÃO existe (removido) | OK |
| .planning/phases/01-foundation/01-04-SUMMARY.md existe | FOUND |
| commit a610e1a (RED agent-card) | FOUND |
| commit a5fd1ee (GREEN AgentCard+Bootstrap) | FOUND |
| commit 147e1b1 (RED agent-grid) | FOUND |
| commit c2a750b (GREEN AgentGrid+page) | FOUND |
| "use client" em agent-card.tsx | OK |
| "use client" em agent-grid.tsx | OK |
| "use client" em mock-data-bootstrap.tsx | OK |
| sem "use client" em (platform)/page.tsx | OK |
| agents.length === 0 em mock-data-bootstrap.tsx | OK |
| useAgentStore em agent-grid.tsx | OK |
| "No agents yet" em agent-grid.tsx | OK |
| sem dangerouslySetInnerHTML em dashboard/ | OK |
| npx vitest run — 22/22 testes passam | OK |
| npx biome check dashboard/ + (platform)/page.tsx | OK |
