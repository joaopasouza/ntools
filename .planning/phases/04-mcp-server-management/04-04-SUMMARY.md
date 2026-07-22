---
phase: 04-mcp-server-management
plan: 04
subsystem: ui
tags: [zustand, mcp, typescript, cross-store, tdd, editor]

requires:
  - phase: 04-01
    provides: useMcpStore, McpStatusBadge, McpServer type
  - phase: 02-agent-editor
    provides: AgentEditorClient, useAgentStore, agentId prop pattern

provides:
  - AgentEditorClient com seção Connected MCP Servers read-only (MCP-05, D-11)
  - src/__tests__/agent-editor-mcp.test.tsx — 6 testes cobrindo a seção MCP do editor

affects:
  - src/components/editor/agent-editor-client.tsx (seção nova no painel esquerdo)

tech-stack:
  added: []
  patterns:
    - "Cross-store read: useMcpStore(s => s.servers) + useMemo para filtrar — evita re-render infinito do Zustand v5 com filter"
    - "Seção read-only sem controles write: D-11 enforced por ausência de botões (não por flag)"

key-files:
  created:
    - src/__tests__/agent-editor-mcp.test.tsx
  modified:
    - src/components/editor/agent-editor-client.tsx

decisions:
  - "[Phase 04-04]: Cross-store filter via useMemo (não inline no seletor Zustand) — seletor retorna referência estável (s.servers), filtro em useMemo com deps [isCreateMode, mcpServers, agentId]; evita loop Object.is com arrays criados por filter"

metrics:
  duration: ~5min
  completed_date: "2026-07-21"
  tasks_completed: 1
  files_created: 1
  files_modified: 1
---

# Phase 04 Plan 04: Connected MCP Servers Section in Agent Editor — Summary

**One-liner:** Seção read-only "Connected MCP Servers" no editor de agentes via cross-store read do useMcpStore filtrado por agentId, com status badge e link de detalhe por servidor.

## What Was Built

Adicionado painel de servidores MCP conectados ao painel esquerdo do `AgentEditorClient`, logo após o campo Status. A seção é puramente read-only (D-11): exibe nome do servidor, `McpStatusBadge` com o status atual, e um link "View details" para `/mcp/[serverId]`. Nenhum controle de conexão/desconexão foi adicionado ao editor — essas operações pertencem ao catálogo MCP.

### Arquivos criados/modificados

| Arquivo | Mudança |
|---------|---------|
| `src/__tests__/agent-editor-mcp.test.tsx` | Novo — 6 testes cobrindo todos os cenários da seção MCP |
| `src/components/editor/agent-editor-client.tsx` | Modificado — imports de useMcpStore, McpStatusBadge, Separator + seletor mcpServers + connectedServers useMemo + seção JSX |

## Tasks Completed

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Read-only Connected MCP Servers section (MCP-05, D-11) | 2209656 | agent-editor-client.tsx, agent-editor-mcp.test.tsx |

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Re-render infinito: seletor Zustand com `filter` cria novo array a cada render**

- **Found during:** Task 1, fase GREEN (todos os 6 testes falhavam com "Maximum update depth exceeded")
- **Issue:** O seletor original `useMcpStore((s) => s.servers.filter(...))` cria um novo array em toda chamada. O Zustand v5 usa `Object.is` para comparar resultados do seletor — `Object.is([], []) === false` mesmo com dados idênticos. Isso causava re-renders infinitos.
- **Fix:** Split em dois passos: `useMcpStore((s) => s.servers)` retorna a referência estável do array do store; a filtragem foi movida para `useMemo` com deps `[isCreateMode, mcpServers, agentId]`. Mesmo padrão já adotado pelo arquivo para `isDirty` e `displayContent`.
- **Files modified:** `src/components/editor/agent-editor-client.tsx`
- **Commit:** 2209656

## Threat Surface Scan

| Flag | File | Description |
|------|------|-------------|
| — | — | Nenhuma nova superfície de ataque introduzida. A seção é read-only cross-store (sem write path adicionado ao editor). T-04-11 (XSS) mitigado por JSX text node (sem dangerouslySetInnerHTML). T-04-12 (Elevation) aceito — D-11 confirma que o editor não escreve no MCP store. |

## Verification

- `npm test` — 195/195 testes passam (inclui 6 novos em `agent-editor-mcp.test.tsx`)
- `npx tsc --noEmit` — sem erros de tipo
- Checklist de acceptance criteria do plano: todos satisfeitos

## Self-Check: PASSED

- `src/__tests__/agent-editor-mcp.test.tsx` — FOUND
- `src/components/editor/agent-editor-client.tsx` — FOUND (contém 'Connected MCP Servers', 'No MCP servers connected.', 'View details', 'useMcpStore', '/mcp/')
- Commit 2209656 — confirmado em git log
