---
phase: 260720-ep0
plan: "01"
subsystem: playground-routing
tags: [routing, playground, next-app-router, mock-data]
dependency_graph:
  requires: []
  provides: [PLAYGROUND-ROUTE-01]
  affects: [playground, agent-editor, agent-selector, mock-agents]
tech_stack:
  added: []
  patterns: [Next.js App Router dynamic route, Server Component async params, prop-based agentId (no useSearchParams)]
key_files:
  created:
    - src/app/(platform)/playground/agent/[agentId]/page.tsx
  modified:
    - src/lib/mock/agents.ts
    - src/__tests__/use-agent-store.test.ts
    - src/components/playground/playground-client.tsx
    - src/app/(platform)/playground/page.tsx
    - src/components/playground/agent-selector.tsx
    - src/components/editor/agent-editor-client.tsx
decisions:
  - "UUIDs v4 fixos hardcoded para mock agents em vez de slugs (agent-001); exportados via MOCK_AGENT_IDS"
  - "PlaygroundClient aceita agentId?: string como prop — sem useSearchParams, sem Suspense boundary"
  - "Rota /playground/agent/[agentId] é Server Component async (params é Promise no Next.js 15)"
metrics:
  duration: "~7min"
  completed_date: "2026-07-20T13:42:02Z"
  tasks: 2
  files_changed: 7
---

# Phase 260720-ep0 Plan 01: Migração Playground Query Param → Path Param Summary

Migração da rota do playground de query param (`?agentId=`) para path param (`/playground/agent/[agentId]`), com IDs de mock agentes trocados por UUIDs v4 fixos e remoção da Suspense boundary desnecessária.

## Tasks Completed

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Atualizar mock IDs + refatorar PlaygroundClient para prop | 5538013 | agents.ts, use-agent-store.test.ts, playground-client.tsx, playground/page.tsx |
| 2 | Criar rota dinâmica + atualizar links de navegação | c898de8 | playground/agent/[agentId]/page.tsx, agent-selector.tsx, agent-editor-client.tsx |

## What Was Built

**Rota dinâmica `/playground/agent/[agentId]`** — Server Component async que extrai `agentId` de `params` (Promise no Next.js 15) e passa como prop ao `PlaygroundClient`.

**PlaygroundClient refatorado** — removido `useSearchParams` e a dependência de Suspense boundary. Agora aceita `agentId?: string` como prop. A lógica de render continua idêntica: sem `agentId` → exibe `AgentSelector`; com `agentId` → resolve agente do store Zustand.

**Mock IDs atualizados** — `mockAgents` agora usa UUIDs v4 fixos (`550e8400-e29b-41d4-a716-446655440001/002/003`) exportados via constante `MOCK_AGENT_IDS` para reutilização nos testes.

**Navegações atualizadas:**
- `AgentSelector.onValueChange`: `/playground?agentId=${id}` → `/playground/agent/${id}`
- Link Playground no editor: `/playground?agentId=${agentId}` → `/playground/agent/${agentId}`

## Deviations from Plan

None — plano executado exatamente como especificado.

## Verification

- `npx tsc --noEmit`: sem erros
- `npx vitest run`: 17/17 arquivos, 147/147 testes passando

## Self-Check: PASSED

- [x] src/app/(platform)/playground/agent/[agentId]/page.tsx criado
- [x] src/lib/mock/agents.ts — MOCK_AGENT_IDS exportado, IDs atualizados
- [x] PlaygroundClient — prop agentId?: string, useSearchParams removido
- [x] Commits 5538013 e c898de8 existem em git log
