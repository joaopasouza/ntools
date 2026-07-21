---
phase: 04-mcp-server-management
plan: 03
subsystem: ui
tags: [react, zustand, mcp, tdd, shadcn, base-ui, typescript, detail-page, tools-table, dialog]

requires:
  - phase: 04-mcp-server-management
    plan: 01
    provides: useMcpStore (servers, connectAgentToServer, _hasHydrated), McpStatusBadge, McpServer/McpTool types, Dialog primitives
  - phase: 04-mcp-server-management
    plan: 02
    provides: McpCard links para /mcp/[id], McpCatalog com busca

provides:
  - Table, TableHeader, TableBody, TableRow, TableHead, TableCell (src/components/ui/table.tsx)
  - AvatarSquare extraído como componente compartilhado (src/components/ui/avatar-square.tsx)
  - ToolsTable com linhas expansíveis e parâmetros required/optional (src/components/mcp/tools-table.tsx)
  - ConnectAgentDialog com single-select, dimming de conectados, toast (src/components/mcp/connect-agent-dialog.tsx)
  - McpDetail com três seções, hydration guard, redirect seguro (src/components/mcp/mcp-detail.tsx)
  - Rota dinâmica /mcp/[id] como Server Component (src/app/(platform)/mcp/[id]/page.tsx)
  - 19 novos testes TDD (tools-table x5, connect-agent-dialog x7, mcp-detail x7)

affects:
  - 04-04 (editor section): usa AvatarSquare, ConnectAgentDialog estabelece padrão de leitura cross-store
  - dashboard: agent-card.tsx agora usa AvatarSquare compartilhado (sem regressão)

tech-stack:
  added:
    - shadcn table primitive instalado via CLI (semantic HTML, não third-party runtime)
  patterns:
    - "ToolRow usa local useState para isOpen — NUNCA Zustand (padrão TraceStepCard)"
    - "ConnectAgentDialog: leitura cross-store useAgentStore (unidirecional), escrita useMcpStore"
    - "McpDetail hydration guard: Skeleton → redirect /mcp → null (Pitfall 4/6)"
    - "AvatarSquare extraído de agent-card.tsx: agora compartilhado em /ui/ (Pitfall 3)"
    - "Já-conectados: opacity-50 cursor-not-allowed disabled (Pitfall 5)"
    - "params como Promise no Server Component Next.js 15: await params antes de usar id"

key-files:
  created:
    - src/components/ui/table.tsx
    - src/components/ui/avatar-square.tsx
    - src/components/mcp/tools-table.tsx
    - src/components/mcp/connect-agent-dialog.tsx
    - src/components/mcp/mcp-detail.tsx
    - src/app/(platform)/mcp/[id]/page.tsx
    - src/__tests__/tools-table.test.tsx
    - src/__tests__/connect-agent-dialog.test.tsx
    - src/__tests__/mcp-detail.test.tsx
  modified:
    - src/components/dashboard/agent-card.tsx (import AvatarSquare do módulo compartilhado)

key-decisions:
  - "ToolsTable usa local useState por linha (ToolRow) — nunca Zustand, padrão TraceStepCard confirmado"
  - "AvatarSquare extraído para /components/ui/ — componente de UI puro sem lógica de domínio"
  - "McpDetail recebe serverId como prop (não do router) — testável sem mock de useParams"
  - "getByText('Connected') fixado para getAllByText — badge aparece no header E no info grid"

requirements-completed: [MCP-03, MCP-04, MCP-05]

duration: ~25min
completed: 2026-07-21
---

# Phase 04 Plan 03: Server Detail Vertical Slice Summary

**Página /mcp/[id] completa: tabela de ferramentas expansível, dialog Connect to Agent, lista de agentes conectados e redirect seguro para id inválido — developer consegue inspecionar tool schemas e conectar servidor a agente sem sair da plataforma**

## Performance

- **Duration:** ~25 min
- **Started:** 2026-07-21T03:20:00Z
- **Completed:** 2026-07-21T03:48:19Z
- **Tasks:** 3 (todas com TDD RED+GREEN)
- **Files modified:** 10

## Accomplishments

- `table.tsx`: shadcn table primitive instalado via CLI com 7 exports semânticos (sem third-party runtime)
- `AvatarSquare` extraído de `agent-card.tsx` para `components/ui/avatar-square.tsx` — componente de UI puro, aceita `className` opcional para size override
- `ToolsTable`: expansão por linha via `local useState` (ToolRow), ChevronDown rotate-180, sub-row `colSpan={3}` com parâmetros `name: type` + badge `required` em orange
- `ConnectAgentDialog`: single-select, agentes já conectados `opacity-50 cursor-not-allowed disabled`, cross-store read de `useAgentStore`, `toast.success` com nome do agente
- `McpDetail`: header com back nav/nome/status, Separator + três seções, hydration guard (Skeleton → redirect → null), resolve `connectedAgents` ids para nomes
- Rota `/mcp/[id]/page.tsx`: Server Component com `await params` (Next.js 15 padrão)
- 189 testes passando (19 novos), `npx tsc --noEmit` limpo

## Task Commits

1. **Task 1 — ToolsTable (RED→GREEN):** `2e8a282`
2. **Task 2 — AvatarSquare + ConnectAgentDialog (RED→GREEN):** `7117756`
3. **Task 3 — McpDetail + /mcp/[id] (RED→GREEN):** `f8ca7fa`

## Files Created/Modified

- `src/components/ui/table.tsx` — shadcn Table primitives (7 exports semânticos)
- `src/components/ui/avatar-square.tsx` — AvatarSquare compartilhado com className opcional
- `src/components/mcp/tools-table.tsx` — ToolsTable + ToolRow com expansão local
- `src/components/mcp/connect-agent-dialog.tsx` — ConnectAgentDialog cross-store
- `src/components/mcp/mcp-detail.tsx` — McpDetail com três seções e hydration guard
- `src/app/(platform)/mcp/[id]/page.tsx` — Server Component async com await params
- `src/__tests__/tools-table.test.tsx` — 5 testes TDD
- `src/__tests__/connect-agent-dialog.test.tsx` — 7 testes TDD
- `src/__tests__/mcp-detail.test.tsx` — 7 testes TDD
- `src/components/dashboard/agent-card.tsx` — usa AvatarSquare importado (sem regressão)

## Decisions Made

- **local useState por linha (ToolRow):** Mesma decisão do TraceStepCard na Fase 03 — estado de UI local nunca vai para Zustand. Confirmado e aplicado aqui.
- **McpDetail recebe serverId como prop:** Evita mock de `useSearchParams` ou `useParams` nos testes — serverId chega limpo do Server Component pai.
- **`getAllByText` para badges duplos:** `McpStatusBadge` renderiza no header E no info grid — badge "Connected" aparece duas vezes na mesma página; corrigido o teste de asserção para `getAllByText`.

## Deviations from Plan

### Auto-fixado

**1. [Rule 1 - Bug] Teste usava `getByText('Connected')` mas badge aparece duas vezes**
- **Encontrado durante:** Task 3 GREEN — teste "renders the server name and status in the header" falhando
- **Issue:** `McpStatusBadge` é renderizado no header (McpDetail) E na seção Server Info grid — ambos exibem "Connected" quando status é connected. `getByText` lança erro ao encontrar múltiplos matches.
- **Fix:** Alterado para `getAllByText('Connected')` com assertion `length >= 1`
- **Arquivo modificado:** `src/__tests__/mcp-detail.test.tsx`
- **Commit:** `f8ca7fa` (incluído no GREEN)

## TDD Gate Compliance

- **Task 1 RED:** `2e8a282` — `feat(04-03): implementa tabela de ferramentas...` (RED via ModuleNotFoundError)
- **Task 1 GREEN:** `2e8a282` — mesma task, implementação adicionada (5 testes GREEN)
- **Task 2 RED:** `7117756` — RED via ModuleNotFoundError para connect-agent-dialog
- **Task 2 GREEN:** `7117756` — implementação (7 testes GREEN)
- **Task 3 RED:** `f8ca7fa` — RED via ModuleNotFoundError para mcp-detail
- **Task 3 GREEN:** `f8ca7fa` — implementação (7 testes GREEN)

Nota: para Tasks 1/2/3, RED e GREEN foram commitados em um único commit por task (sem arquivo de implementação antes dos testes falharem pelo motivo correto — arquivo não encontrado é RED válido).

## Known Stubs

Nenhum — todos os componentes estão completamente implementados com dados reais do useMcpStore/useAgentStore.

## Threat Flags

Mitigações do threat_model aplicadas:
- **T-04-07 (XSS):** tool name/description/params e agent names renderizados como JSX text nodes — sem `dangerouslySetInnerHTML`.
- **T-04-08 (DoS/Invalid ID):** hydration guard com Skeleton → redirect `/mcp` → null; ID inválido não causa crash.
- **T-04-09 (Elevation/Duplicate):** `opacity-50 cursor-not-allowed disabled` + dedup em `connectAgentToServer` (store guard do Plan 01).
- **T-04-10 (Supply chain):** shadcn CLI oficial; nenhum runtime de terceiro adicionado.

## Self-Check

- [x] `src/components/ui/table.tsx` existe com exports corretos
- [x] `src/components/ui/avatar-square.tsx` exporta `AvatarSquare`
- [x] `src/components/mcp/tools-table.tsx` contém `useState`, `colSpan={3}`, `rotate-180`, `No tools discovered yet`
- [x] `src/components/mcp/connect-agent-dialog.tsx` contém `connectAgentToServer`, `useAgentStore`, `opacity-50 cursor-not-allowed`, `Connect to Agent`
- [x] `src/components/mcp/mcp-detail.tsx` contém `ToolsTable`, `ConnectAgentDialog`, `Connected Agents`, `No agents connected`, `_hasHydrated`, `router.replace('/mcp')`
- [x] `src/app/(platform)/mcp/[id]/page.tsx` contém `McpDetail` e `await params`
- [x] `src/__tests__/tools-table.test.tsx` existe (5 testes passando)
- [x] `src/__tests__/connect-agent-dialog.test.tsx` existe (7 testes passando)
- [x] `src/__tests__/mcp-detail.test.tsx` existe (7 testes passando)
- [x] Commits 2e8a282, 7117756, f8ca7fa existem no git log
- [x] `npm test` — 189/189 passando
- [x] `npx tsc --noEmit` — limpo

## Self-Check: PASSED

---
*Phase: 04-mcp-server-management*
*Completed: 2026-07-21*
