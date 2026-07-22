---
phase: 04-mcp-server-management
plan: 02
subsystem: ui
tags: [react, zustand, mcp, tdd, shadcn, base-ui, typescript, catalog, dialog]

requires:
  - phase: 04-mcp-server-management
    plan: 01
    provides: useMcpStore (servers, addServer), McpStatusBadge, McpServer type, Dialog primitives (@base-ui/react/dialog)

provides:
  - McpCard: card de servidor MCP com Link /mcp/[id], nome h2, McpStatusBadge, contagem de tools
  - McpCatalog: grid responsivo com busca case-insensitive, dois empty states (UI-SPEC copy), AddServerDialog integrado
  - AddServerDialog: Dialog Base UI com form validado (Name/Endpoint/Description/Type), addServer, toast.success
  - /mcp/page.tsx: rota Server Component renderizando McpCatalog
  - src/__tests__/mcp-catalog.test.tsx: 11 testes TDD
  - src/__tests__/add-server-dialog.test.tsx: 8 testes TDD

affects:
  - 04-03 (detail): McpCard links para /mcp/[id] — detalhe precisa dessa rota
  - 04-04 (editor section): catálogo exibível após MCP conectado a agente

tech-stack:
  added: []
  patterns:
    - "McpCard sem AvatarSquare: UI-SPEC Pattern 1 — nome + badge apenas"
    - "AddServerDialog: estado local do form em useState (nunca Zustand) — padrão agent-editor-client"
    - "Dialog portal em testes: usar document.querySelectorAll para [data-slot=select-value], não container"
    - "DialogTrigger render prop: render={<Button />} sem asChild — API Base UI (Phase 04-01 decision)"
    - "McpCatalog mirrors agents-list.tsx: mesmas classes de grid, toolbar, empty states"

key-files:
  created:
    - src/components/mcp/mcp-card.tsx
    - src/components/mcp/mcp-catalog.tsx
    - src/components/mcp/add-server-dialog.tsx
    - src/__tests__/mcp-catalog.test.tsx
    - src/__tests__/add-server-dialog.test.tsx
  modified:
    - src/app/(platform)/mcp/page.tsx
    - src/components/mcp/mcp-catalog.tsx (Task 2: integração AddServerDialog)

key-decisions:
  - "McpCard h2 para nome do servidor: role='heading' nos testes sem mock extra (padrão AgentCard)"
  - "Dialog renderiza em portal: testes de Select devem usar document.querySelectorAll, não container"
  - "AddServerDialog com open controlado (useState open): evita estado fantasma entre renders"
  - "mcp-catalog.tsx sem Button direto: AddServerDialog é o único trigger — elimina duplicidade"

requirements-completed: [MCP-01, MCP-02]

duration: ~18min
completed: 2026-07-21
---

# Phase 04 Plan 02: MCP Catalog Vertical Slice Summary

**Grid responsivo de servidores MCP com busca, empty states e dialog de criação — developer consegue navegar o catálogo e registrar servidor customizado em uma única sessão**

## Performance

- **Duration:** ~18 min
- **Started:** 2026-07-21T00:32:00Z
- **Completed:** 2026-07-21T00:50:00Z
- **Tasks:** 2 (ambas com TDD RED+GREEN)
- **Files modified:** 7

## Accomplishments

- `McpCard`: Link para `/mcp/[id]` com hover ring `hover:border-blue-500/40`, nome como `h2`, `McpStatusBadge` reutilizado do Plan 01, contagem de tools `{n} tools` — sem AvatarSquare (UI-SPEC Pattern 1)
- `McpCatalog`: grid `grid-cols-1/sm:grid-cols-2/xl:grid-cols-3`, toolbar de busca condicional, dois empty states com copy exato do UI-SPEC Copywriting Contract
- `AddServerDialog`: Dialog Base UI (`@base-ui/react/dialog`), form com 4 campos (Name/Endpoint/Description/Type), validação inline `text-xs text-destructive`, `addServer` com `status: 'connecting'`, `tools: []`, `connectedAgents: []` (D-08), `toast.success`
- `/mcp/page.tsx`: Server Component substituindo stub, sem `"use client"`, renderizando `McpCatalog` em `px-8 py-8`
- 170 testes passando (19 novos: 11 catálogo + 8 dialog), `npx tsc --noEmit` limpo

## Task Commits

1. **Task 1 RED: testes McpCatalog** — `ff04bd0` (test)
2. **Task 1 GREEN: McpCard + McpCatalog + /mcp/page.tsx** — `f9edcd4` (feat)
3. **Task 2 RED: testes AddServerDialog** — `545f230` (test)
4. **Task 2 GREEN: AddServerDialog + McpCatalog integração** — `6aa88ce` (feat)

## Files Created/Modified

- `src/components/mcp/mcp-card.tsx` — Card wrapper com Link /mcp/[id], h2 para nome, McpStatusBadge, tool count
- `src/components/mcp/mcp-catalog.tsx` — Grid catalog com busca + empty states + AddServerDialog
- `src/components/mcp/add-server-dialog.tsx` — Dialog criação de servidor (D-03/D-07/D-08)
- `src/app/(platform)/mcp/page.tsx` — Server Component substituindo stub
- `src/__tests__/mcp-catalog.test.tsx` — 11 testes TDD para McpCatalog
- `src/__tests__/add-server-dialog.test.tsx` — 8 testes TDD para AddServerDialog

## Decisions Made

- **Dialog portal in tests:** `document.querySelectorAll('[data-slot="select-value"]')` é necessário quando o Dialog usa portal — `container.querySelector*` não alcança o portal. Decisão documentada no STATE.md para planos futuros com Dialog.
- **h2 para nome do servidor:** Mesmo padrão de AgentCard — `role='heading'` funciona sem mock adicional; evita usar `CardTitle` que é um `div`.
- **AddServerDialog open controlado:** `useState(open)` passado para `Dialog open/onOpenChange` — permite fechar programaticamente após submit sem depender de eventos DOM.
- **Sem Button direto em McpCatalog Task 2:** Substituição completa dos placeholders por `<AddServerDialog />` — sem duplicidade de trigger.

## Deviations from Plan

### Auto-fixado

**1. [Rule 1 - Bug] Select value via document.querySelectorAll em vez de container**
- **Encontrado durante:** Task 2 GREEN — teste Type selector falhando
- **Issue:** Teste usava `container.querySelectorAll('[data-slot="select-value"]')` mas o Dialog renderiza via portal em `document.body`, fora do container do React Testing Library
- **Fix:** Alterado para `document.querySelectorAll('[data-slot="select-value"]')` no teste add-server-dialog.test.tsx
- **Arquivos modificados:** `src/__tests__/add-server-dialog.test.tsx`
- **Commit:** `6aa88ce` (incluído no GREEN)

## TDD Gate Compliance

- **Task 1 RED:** `ff04bd0` — `test(04-02): adiciona testes falhando para McpCatalog (RED)`
- **Task 1 GREEN:** `f9edcd4` — `feat(04-02): implementa McpCard, McpCatalog e rota /mcp (GREEN)`
- **Task 2 RED:** `545f230` — `test(04-02): adiciona testes falhando para AddServerDialog (RED)`
- **Task 2 GREEN:** `6aa88ce` — `feat(04-02): implementa AddServerDialog e integra no McpCatalog (GREEN)`
- Ambos os gates RED→GREEN presentes e na ordem correta.

## Known Stubs

Nenhum — todos os componentes estão completamente implementados e integrados com `useMcpStore`.

## Threat Flags

Mitigações do threat_model aplicadas:
- **T-04-04 (XSS):** name/endpoint/description renderizados como JSX text nodes via React — sem `dangerouslySetInnerHTML`.
- **T-04-05 (Validation):** validação inline client-side bloqueia Name e Endpoint vazios com mensagens `text-destructive`.
- **T-04-06 (Open redirect):** endpoint exibido como texto, nunca usado como `href` de navegação.

## Self-Check

- [x] `src/components/mcp/mcp-card.tsx` existe
- [x] `src/components/mcp/mcp-catalog.tsx` existe
- [x] `src/components/mcp/add-server-dialog.tsx` existe
- [x] `src/app/(platform)/mcp/page.tsx` atualizado (sem "use client")
- [x] `src/__tests__/mcp-catalog.test.tsx` existe (11 testes)
- [x] `src/__tests__/add-server-dialog.test.tsx` existe (8 testes)
- [x] Commits ff04bd0, f9edcd4, 545f230, 6aa88ce existem no git log
- [x] `npm test` — 170/170 passando
- [x] `npx tsc --noEmit` — limpo

## Self-Check: PASSED

---
*Phase: 04-mcp-server-management*
*Completed: 2026-07-21*
