---
phase: quick-260721-gl1
plan: "01"
subsystem: mcp
tags: [mcp, store, dialog, editor, tdd]
dependency_graph:
  requires: []
  provides:
    - disconnectAgentFromServer action no useMcpStore
    - ConnectServerDialog component
    - Seção MCP interativa no AgentEditorClient
  affects:
    - src/stores/use-mcp-store.ts
    - src/components/mcp/connect-server-dialog.tsx
    - src/components/editor/agent-editor-client.tsx
tech_stack:
  added: []
  patterns:
    - TDD red-green por tarefa
    - Imutabilidade via filter/map no Zustand (padrão existente)
    - Dialog com render prop (Base UI, não asChild)
    - Vi.mock de subcomponente para isolar teste do editor
key_files:
  created:
    - src/components/mcp/connect-server-dialog.tsx
    - src/__tests__/connect-server-dialog.test.tsx
  modified:
    - src/stores/use-mcp-store.ts
    - src/__tests__/use-mcp-store.test.ts
    - src/components/editor/agent-editor-client.tsx
    - src/__tests__/agent-editor-mcp.test.tsx
decisions:
  - "connectedServerIds derivado via useMemo sobre connectedServers (já estável) para evitar seletor instável no Zustand v5"
  - "ConnectServerDialog mockado no teste do editor via vi.mock para isolar concerns"
  - "Botão Disconnect usa Trash2 + aria-label='Disconnect {server.name}' para acessibilidade e testabilidade"
metrics:
  duration: "~5min"
  completed: "2026-07-21T15:05:03Z"
  tasks_completed: 3
  files_modified: 6
---

# Phase quick-260721-gl1 Plan 01: Adicionar Conexão de MCP Servers diretamente do Editor Summary

**One-liner:** Seção MCP do editor de agente agora é interativa com ConnectServerDialog (picker de server) e botões Disconnect inline, via `disconnectAgentFromServer` adicionado ao useMcpStore.

## Tasks Completed

| # | Task | Commit | Files |
|---|------|--------|-------|
| 1 | Adicionar disconnectAgentFromServer ao useMcpStore + testes | `7817980` | use-mcp-store.ts, use-mcp-store.test.ts |
| 2 | Criar ConnectServerDialog + teste | `712953d` | connect-server-dialog.tsx, connect-server-dialog.test.tsx |
| 3 | Seção MCP interativa no AgentEditorClient + testes | `60377b6` | agent-editor-client.tsx, agent-editor-mcp.test.tsx |

## What Was Built

**Task 1 — useMcpStore: disconnectAgentFromServer**
- Adicionado `disconnectAgentFromServer(serverId, agentId)` à interface `McpState`
- Implementação imutável via `filter` (espelha o padrão de `connectAgentToServer`)
- 3 novos testes: remove agentId, idempotente, noop em servidor inexistente

**Task 2 — ConnectServerDialog**
- Componente que espelha `ConnectAgentDialog` com direção invertida (lista servers, conecta ao agente)
- Props: `{ agentId: string; connectedServerIds: string[] }`
- Servers já conectados: `opacity-50 cursor-not-allowed disabled`
- Chama `connectAgentToServer(selectedServerId, agentId)` + `toast.success`
- 8 testes cobrindo todos os behaviors do plano

**Task 3 — AgentEditorClient: seção MCP interativa**
- Importa `ConnectServerDialog` e `Trash2`
- Seleciona `disconnectAgentFromServer` do store
- Deriva `connectedServerIds` via `useMemo` sobre `connectedServers`
- Cabeçalho da seção: `flex justify-between` com `ConnectServerDialog` à direita (apenas edit mode)
- Cada server conectado: botão `Disconnect` com `aria-label="Disconnect {server.name}"`
- Remove texto "Read-only. Manage connections from the MCP catalog."
- Substitui test (6) read-only por 4 novos testes interativos (6–9)

## Deviations from Plan

None — plan executed exactly as written.

## Test Results

```
Test Files  25 passed (25)
     Tests  209 passed (209)
```

All tests pass, including 3 new store tests, 8 new ConnectServerDialog tests, and 4 new editor interaction tests.

## Known Stubs

None — all behaviors are wired to the real Zustand store actions.

## Threat Flags

None — no new network endpoints, auth paths, or file access patterns introduced. All data is mock/local store.

## Self-Check: PASSED

- [x] `src/stores/use-mcp-store.ts` — modified, exports `disconnectAgentFromServer`
- [x] `src/components/mcp/connect-server-dialog.tsx` — created
- [x] `src/components/editor/agent-editor-client.tsx` — modified, imports ConnectServerDialog, has Disconnect buttons
- [x] Commits `7817980`, `712953d`, `60377b6` — all exist in git log
- [x] 209 tests passing, 0 failures
