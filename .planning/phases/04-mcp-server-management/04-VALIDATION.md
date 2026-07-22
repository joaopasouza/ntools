---
phase: 4
slug: mcp-server-management
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-07-20
---

# Phase 4 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest 4.1.10 |
| **Config file** | vitest.config.mts |
| **Quick run command** | `npm test` |
| **Full suite command** | `npm test` |
| **Estimated runtime** | ~15 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npm test`
- **After every plan wave:** Run `npm test`
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 15 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 04-01-01 | 01 | 0 | MCP-01 | — | N/A | unit | `npm test -- --grep "useMcpStore"` | ❌ W0 | ⬜ pending |
| 04-01-02 | 01 | 0 | MCP-02 | — | N/A | unit | `npm test -- --grep "useMcpStore"` | ❌ W0 | ⬜ pending |
| 04-01-03 | 01 | 0 | MCP-04 | — | N/A | unit | `npm test -- --grep "useMcpStore"` | ❌ W0 | ⬜ pending |
| 04-02-01 | 02 | 1 | MCP-01 | T-XSS | React escapa strings JSX — sem dangerouslySetInnerHTML | unit | `npm test -- --grep "McpCatalog"` | ❌ W0 | ⬜ pending |
| 04-02-02 | 02 | 1 | MCP-02 | T-INPUT | Campos Name/Endpoint validados como required; mensagem inline | unit | `npm test -- --grep "AddServerDialog"` | ❌ W0 | ⬜ pending |
| 04-03-01 | 03 | 1 | MCP-03 | — | N/A | unit | `npm test -- --grep "ToolsTable"` | ❌ W0 | ⬜ pending |
| 04-03-02 | 03 | 2 | MCP-04 | — | N/A | unit | `npm test -- --grep "ConnectAgentDialog"` | ❌ W0 | ⬜ pending |
| 04-03-03 | 03 | 2 | MCP-05 | — | N/A | unit | `npm test -- --grep "McpDetail"` | ❌ W0 | ⬜ pending |
| 04-04-01 | 04 | 2 | MCP-05 | — | N/A | unit | `npm test -- --grep "AgentEditorClient.*MCP"` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `src/__tests__/use-mcp-store.test.ts` — cobre MCP-01 (setServers, addServer), MCP-02 (addServer com status connecting e tools vazio), MCP-04 (connectAgentToServer, dedup guard)
- [ ] `src/__tests__/mcp-catalog.test.tsx` — cobre MCP-01 (render de cards, badges, search, empty state)
- [ ] `src/__tests__/add-server-dialog.test.tsx` — cobre MCP-02 (validação de campos required, submit com status Connecting)
- [ ] `src/__tests__/tools-table.test.tsx` — cobre MCP-03 (render de rows, expand/collapse, parâmetros com tipo e required)
- [ ] `src/__tests__/connect-agent-dialog.test.tsx` — cobre MCP-04 (picker de agentes, submit, estado already-connected dimmed)
- [ ] `src/__tests__/mcp-detail.test.tsx` — cobre MCP-05 (lista de agentes conectados por nome, server info)

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Badge "Connecting" exibe animate-pulse visualmente | MCP-01 | CSS animation não é detectável em jsdom | Navegar para /mcp; confirmar que o badge Connecting pulsa visualmente |
| Dialog fecha ao clicar fora (backdrop) | MCP-02, MCP-04 | Comportamento de Base UI Dialog dependente de eventos de mouse | Abrir Add Server dialog; clicar no backdrop; confirmar fechamento |
| Navegação /mcp → /mcp/[id] via card click | MCP-03 | Navegação Next.js não simulável em unit tests | Clicar em qualquer card no catálogo; confirmar redirect para /mcp/[id] com dados corretos |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 15s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
