---
phase: 04-mcp-server-management
plan: 01
subsystem: ui
tags: [zustand, mcp, typescript, mock-data, shadcn, base-ui, tdd]

requires:
  - phase: 01-foundation
    provides: Zustand store padrão com persist + onRehydrateStorage, MockDataBootstrap client component, platform layout shell
  - phase: 02-agent-editor
    provides: MOCK_AGENT_IDS.CODE_REVIEWER usado em connectedAgents do GitHub MCP

provides:
  - McpServer, McpStatus, McpServerType, McpTool, McpToolParameter types (src/types/mcp.ts)
  - mockMcpServers com 5 servidores (2 connected, 1 error, 1 offline, 1 connecting)
  - useMcpStore com setServers, addServer, connectAgentToServer (dedup), persist ntools-mcp-store
  - McpStatusBadge + mcpStatusConfig com animate-pulse para connecting
  - Dialog shadcn instalado via @base-ui/react/dialog
  - Seeding MCP em todo platform layout (Pitfall 2 resolvido)

affects:
  - 04-02 (catalog): lê useMcpStore, usa McpStatusBadge
  - 04-03 (detail): lê useMcpStore, usa McpStatusBadge, usa Dialog
  - 04-04 (editor section): usa useMcpStore.connectAgentToServer

tech-stack:
  added: []
  patterns:
    - "useMcpStore sem 'use client': módulo, não componente — mesmo padrão do use-agent-store"
    - "connectAgentToServer dedup: !s.connectedAgents.includes(agentId) antes de append (D-09/Pitfall 5)"
    - "MockDataBootstrap guarda dupla: useEffect para agents + useEffect para servers, ambos com guard .length === 0"
    - "McpStatusBadge runtime guard: lookup indexado + fallback slate para status desconhecido (T-04-01)"
    - "Dialog shadcn: @base-ui/react/dialog confirmado (Assumption A1), não Radix"

key-files:
  created:
    - src/types/mcp.ts
    - src/lib/mock/mcp-servers.ts
    - src/stores/use-mcp-store.ts
    - src/components/mcp/mcp-status-badge.tsx
    - src/components/ui/dialog.tsx
    - src/__tests__/use-mcp-store.test.ts
  modified:
    - src/lib/mock/index.ts
    - src/components/dashboard/mock-data-bootstrap.tsx
    - src/app/(platform)/layout.tsx

key-decisions:
  - "Dialog shadcn v4 usa @base-ui/react/dialog (não Radix) — Assumption A1 confirmada na Task 1"
  - "connectAgentToServer dedup guard inline: !s.connectedAgents.includes(agentId) — sem helper separado"
  - "MockDataBootstrap com dois useEffect independentes para agents e servers — guarda idempotente"
  - "McpStatusBadge wraps Badge em span.animate-pulse para connecting — não aplica animate no badge direto"

patterns-established:
  - "Store MCP sem 'use client': seguir padrão use-agent-store (módulo puro)"
  - "Mock catalog com MOCK_*_IDS const + typed array — padrão agents.ts"
  - "Seeding no platform layout, não na page — garante dados em rota direta"

requirements-completed: [MCP-01, MCP-02, MCP-04]

duration: ~25min
completed: 2026-07-21
---

# Phase 04 Plan 01: MCP Data Foundation Summary

**Tipos MCP, store Zustand com persist e dedup, catálogo mock de 5 servidores (D-02), badge de status com pulse e Dialog Base UI instalado — fundação de estado para as fatias de UI da Fase 4**

## Performance

- **Duration:** ~25 min
- **Started:** 2026-07-21T00:20:00Z
- **Completed:** 2026-07-21T00:45:00Z
- **Tasks:** 3 (Task 2 com TDD RED+GREEN)
- **Files modified:** 9

## Accomplishments

- Dialog primitivo shadcn instalado via `@base-ui/react/dialog` (Assumption A1 confirmada)
- Contrato de tipos TypeScript completo: `McpStatus`, `McpServerType`, `McpToolParameter`, `McpTool`, `McpServer`
- `useMcpStore` com `connectAgentToServer` dedup guard (D-09/Pitfall 5), persist `ntools-mcp-store`
- Catálogo mock `mockMcpServers` com mix D-02 exato: 2 connected, 1 error, 1 offline, 1 connecting
- `McpStatusBadge` + `mcpStatusConfig` com `satisfies Record<McpStatus>` e runtime guard (T-04-01)
- `MockDataBootstrap` estendido com segunda guarda para MCP; montado no platform layout para Pitfall 2
- 151 testes passando (9 novos de store), `npx tsc --noEmit` limpo

## Task Commits

1. **Task 1: Dialog + tipos MCP** - `a76aec8` (feat)
2. **Task 2 RED: testes useMcpStore** - `862d90a` (test)
3. **Task 2 GREEN: implementação store + mock** - `62cfef5` (feat)
4. **Task 3: Status badge + seeding** - `da2458b` (feat)

## Files Created/Modified

- `src/components/ui/dialog.tsx` — Dialog shadcn via @base-ui/react/dialog (criado por CLI)
- `src/types/mcp.ts` — contrato de tipos MCP puro (sem "use client")
- `src/__tests__/use-mcp-store.test.ts` — 9 testes cobrindo MCP-01/02/04
- `src/stores/use-mcp-store.ts` — store completo substituindo stub
- `src/lib/mock/mcp-servers.ts` — catálogo mock com MOCK_MCP_IDS + mockMcpServers
- `src/lib/mock/index.ts` — adicionado re-export mockMcpServers
- `src/components/mcp/mcp-status-badge.tsx` — badge compartilhado com animate-pulse
- `src/components/dashboard/mock-data-bootstrap.tsx` — segunda guarda MCP adicionada
- `src/app/(platform)/layout.tsx` — MockDataBootstrap montado no shell

## Decisions Made

- **Dialog usa Base UI**: `npx shadcn@latest add dialog` gerou corretamente com `@base-ui/react/dialog`, confirmando Assumption A1. Downstream slices podem usar o render-prop API sem adaptação.
- **Dedup inline**: `!s.connectedAgents.includes(agentId)` diretamente no map de `connectAgentToServer` — sem helper separado, igual ao padrão de `updateAgent` no store de agents.
- **MockDataBootstrap dois useEffect**: dois efeitos independentes (agents + servers) em vez de um efeito combinado — mais fácil de estender para slices futuros sem acoplar lógicas.

## Deviations from Plan

Nenhuma — plano executado exatamente como escrito.

## TDD Gate Compliance

- RED commit: `862d90a` — `test(04-01): adiciona testes falhando para useMcpStore (RED)`
- GREEN commit: `62cfef5` — `feat(04-01): implementa useMcpStore e catálogo mock MCP (GREEN)`
- Ambos os gates presentes e na ordem correta.

## Issues Encountered

- Verificação de grep `"use client"` no store produziu falso positivo (acertou o comentário `// NO "use client"`). Confirmado com `head -3` que a diretiva real não está presente.

## Known Stubs

Nenhum — todos os dados mock são concretos e coerentes com os tipos definidos.

## Threat Flags

Nenhuma nova superfície de segurança introduzida além das cobertas pelo threat_model do plano (T-04-01 resolvido via runtime guard no McpStatusBadge, T-04-02 resolvido pela confirmação @base-ui/react/dialog).

## Next Phase Readiness

- Plan 02 (catalog) pode importar `useMcpStore`, `McpStatusBadge`, e `mockMcpServers` imediatamente
- Plan 03 (detail) pode usar o `Dialog` instalado
- Plan 04 (editor section) pode chamar `connectAgentToServer`
- Nenhum bloqueio identificado para Wave 2

---
*Phase: 04-mcp-server-management*
*Completed: 2026-07-21*
