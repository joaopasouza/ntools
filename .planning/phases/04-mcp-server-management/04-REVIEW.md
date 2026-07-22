---
phase: 04-mcp-server-management
reviewed: 2026-07-21T00:00:00Z
depth: standard
files_reviewed: 26
files_reviewed_list:
  - src/__tests__/add-server-dialog.test.tsx
  - src/__tests__/agent-editor-mcp.test.tsx
  - src/__tests__/connect-agent-dialog.test.tsx
  - src/__tests__/mcp-catalog.test.tsx
  - src/__tests__/mcp-detail.test.tsx
  - src/__tests__/tools-table.test.tsx
  - src/__tests__/use-mcp-store.test.ts
  - src/app/(platform)/layout.tsx
  - src/app/(platform)/mcp/[id]/page.tsx
  - src/app/(platform)/mcp/page.tsx
  - src/components/dashboard/agent-card.tsx
  - src/components/dashboard/mock-data-bootstrap.tsx
  - src/components/editor/agent-editor-client.tsx
  - src/components/mcp/add-server-dialog.tsx
  - src/components/mcp/connect-agent-dialog.tsx
  - src/components/mcp/mcp-card.tsx
  - src/components/mcp/mcp-catalog.tsx
  - src/components/mcp/mcp-detail.tsx
  - src/components/mcp/mcp-status-badge.tsx
  - src/components/mcp/tools-table.tsx
  - src/components/ui/avatar-square.tsx
  - src/components/ui/dialog.tsx
  - src/components/ui/table.tsx
  - src/lib/mock/index.ts
  - src/lib/mock/mcp-servers.ts
  - src/stores/use-mcp-store.ts
  - src/types/mcp.ts
findings:
  critical: 1
  warning: 5
  info: 2
  total: 8
status: issues_found
---

# Phase 04: Code Review Report

**Reviewed:** 2026-07-21
**Depth:** standard
**Files Reviewed:** 26
**Status:** issues_found

## Summary

A fase 04 entrega o gerenciamento de servidores MCP: catálogo, página de detalhe, diálogos de adição/conexão, tabela de ferramentas e integração read-only no editor de agentes. A estrutura geral está correta — separação de responsabilidades limpa, estado local de formulário em `useState`, padrão `_hasHydrated` para guards de hidratação, e testes cobrindo os fluxos críticos.

Foram identificados **1 BLOCKER** (estado de formulário não resetado ao fechar o dialog via Escape/backdrop) e **5 WARNINGs** substantivos. O BLOCKER afeta qualquer usuário que abandone o formulário "Add MCP Server" sem clicar em "Discard" — ao reabrir, encontrará os dados parciais da tentativa anterior.

---

## Critical Issues

### CR-01: Form state não resetado ao fechar `AddServerDialog` via Escape ou backdrop

**File:** `src/components/mcp/add-server-dialog.tsx:89`

**Issue:**
O `Dialog` usa `onOpenChange={setOpen}`. Quando o usuário fecha o dialog clicando fora (backdrop) ou pressionando Escape, o Base UI chama `onOpenChange(false)`, que executa apenas `setOpen(false)`. A função `resetForm` **nunca é chamada** nesse caminho. Da próxima vez que o usuário abrir o dialog, `name`, `endpoint`, `description`, `type` e `errors` mantêm os valores da sessão anterior.

Por contraste, `ConnectAgentDialog` trata esse caso corretamente (linhas 57-62) com um `handleOpenChange` que reseta o estado local. E o próprio botão "Discard" em `AddServerDialog` chama `resetForm` via `onClick` — mas isso só cobre o botão, não o dismiss implícito.

```tsx
// add-server-dialog.tsx linha 89 — problema atual
<Dialog open={open} onOpenChange={setOpen}>

// Correção: alinhar com o padrão de ConnectAgentDialog
<Dialog
  open={open}
  onOpenChange={(next) => {
    setOpen(next)
    if (!next) resetForm()
  }}
>
```

---

## Warnings

### WR-01: `_hasHydrated` persisted to localStorage sem `partialize`

**File:** `src/stores/use-mcp-store.ts:15-42`

**Issue:**
O `persist` middleware serializa o estado completo por padrão. Sem `partialize`, o campo `_hasHydrated: true` é gravado no localStorage após a primeira visita. Em loads subsequentes, o merge com o localStorage injeta `_hasHydrated: true` **antes** do callback `onRehydrateStorage` disparar, fazendo com que o guard de hidratação seja ignorado na prática. Embora para o fluxo feliz (dados presentes no localStorage) isso não cause problema visível, há uma inconsistência de design: `_hasHydrated` é estado transiente (representa o ciclo de hidratação atual) e não deveria sobreviver a reloads. O mesmo problema existe em `use-agent-store.ts`.

Se o Zustand processar a hidratação de forma assíncrona (o que o pattern `_hasHydrated: false` inicial sugere), existe ainda um window de race condition no primeiro acesso a `/mcp/[id]` com localStorage vazio: `onRehydrateStorage` pode disparar e setar `_hasHydrated: true` **antes** de `MockDataBootstrap.useEffect` semear os dados — fazendo `McpDetail` enxergar `hasHydrated: true` + `server: undefined` e redirecionar incorretamente para `/mcp`, mesmo que o ID seja válido nos dados mock.

```typescript
// Correção: excluir estado transiente da persistência
{
  name: 'ntools-mcp-store',
  partialize: (state) => ({ servers: state.servers }),
  onRehydrateStorage: () => (state) => {
    state?.setHasHydrated(true)
  },
}
```

### WR-02: Duas instâncias de `AddServerDialog` renderizadas simultaneamente no estado vazio

**File:** `src/components/mcp/mcp-catalog.tsx:24-48`

**Issue:**
A primeira instância de `AddServerDialog` está **sempre** presente no header (linha 24). Quando `servers.length === 0`, uma segunda instância é renderizada no empty state (linha 46). Isso resulta em dois botões "+ Add Server" visíveis ao mesmo tempo no viewport, o que:

1. Viola WCAG 2.5.3 (dois botões idênticos com mesmo label e propósito)
2. Cria dois dialogs independentes com estado local separado (cada um tem seu próprio `open` e dados de formulário)
3. É código redundante — se o usuário preencher e cancelar em um dialog, o outro não é afetado

A correção mais simples é trocar o `AddServerDialog` no empty state por um `Button` que usa `onClick` para acionar o dialog do header, ou usar um único dialog com referência elevada.

```tsx
// Opção mais simples: reutilizar o dialog do header, sem segunda instância
{servers.length === 0 ? (
  <div className="flex flex-col items-center justify-center py-24 text-center">
    <h2 className="text-lg font-semibold text-foreground mb-2">No MCP servers yet</h2>
    <p className="text-sm text-muted-foreground mb-6">
      Add your first MCP server to connect tools to your agents.
    </p>
    {/* Instrução visual sem duplicar o dialog */}
    <p className="text-sm text-muted-foreground">
      Use the <strong>+ Add Server</strong> button above to get started.
    </p>
  </div>
```

### WR-03: `ConnectAgentDialog` não exibe empty state quando não há agentes

**File:** `src/components/mcp/connect-agent-dialog.tsx:75-87`

**Issue:**
Quando `agents.length === 0` (store vazio ou não inicializado), o `ScrollArea` renderiza uma lista vazia sem nenhuma mensagem. O usuário vê um dialog com o título "Connect to Agent", área em branco e um botão "Connect" permanentemente desabilitado — aparência de componente quebrado sem feedback informativo.

```tsx
// Adicionar dentro do ScrollArea, antes do map
{agents.length === 0 ? (
  <p className="px-3 py-4 text-sm text-muted-foreground text-center">
    No agents available. Create an agent first.
  </p>
) : (
  <div className="flex flex-col gap-1 py-1">
    {agents.map((agent) => { ... })}
  </div>
)}
```

### WR-04: `navigator.clipboard` sem null guard e sem tratamento de erro

**File:** `src/components/editor/agent-editor-client.tsx:182-186`

**Issue:**
`navigator.clipboard` pode ser `undefined` em dois cenários válidos: contexto inseguro (HTTP) e navegadores antigos. A chamada `.writeText(...)` lançaria `TypeError: Cannot read properties of undefined` nesses casos. Além disso, a Promise não tem `.catch()` — erros de permissão negada (usuário recusa permissão de clipboard) são silenciados.

```typescript
const handleCopy = useCallback(() => {
  if (!navigator.clipboard) {
    toast.error('Clipboard not available in this context')
    return
  }
  navigator.clipboard.writeText(displayContent).then(() => {
    toast.success('Copied to clipboard')
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }).catch(() => {
    toast.error('Failed to copy to clipboard')
  })
}, [displayContent])
```

### WR-05: `key={tool.name}` frágil em `ToolsTable`

**File:** `src/components/mcp/tools-table.tsx:98`

**Issue:**
```tsx
tools.map((tool) => <ToolRow key={tool.name} tool={tool} />)
```

O tipo `McpTool` não tem campo `id`. Usar `tool.name` como key funciona apenas se nomes são únicos por servidor. Servidores MCP reais (e mesmo os dados mock do GitHub e Linear) têm ferramentas com o mesmo nome em servidores distintos — mas se dois servidores registrarem uma tool com o mesmo nome na mesma listagem, o React emitirá avisos de key duplicada e o estado de expansão das linhas (`isOpen`) poderá se confundir entre ferramentas.

Como `McpTool` não tem `id`, a alternativa é usar o índice com ressalva, ou garantir no tipo:

```typescript
// Opção 1: usar índice (menor risco que nome duplicado para listas estáticas)
tools.map((tool, i) => <ToolRow key={`${tool.name}-${i}`} tool={tool} />)

// Opção 2 (ideal): adicionar id ao tipo McpTool em src/types/mcp.ts
export type McpTool = {
  id: string  // adicionar
  name: string
  description: string
  parameters: McpToolParameter[]
}
```

---

## Info

### IN-01: `React.ReactNode` sem import explícito de React em `layout.tsx`

**File:** `src/app/(platform)/layout.tsx:11`

**Issue:**
```typescript
export default function PlatformLayout({ children }: { children: React.ReactNode }) {
```

Sem `import React from 'react'` ou `import type { ReactNode } from 'react'`, a referência `React.ReactNode` depende dos tipos globais do React injetados pelo Next.js. Funciona na configuração atual, mas é uma dependência implícita. Prefer explícito:

```typescript
import type { ReactNode } from 'react'

export default function PlatformLayout({ children }: { children: ReactNode }) {
```

### IN-02: `MOCK_MCP_IDS` não re-exportado pelo barrel `src/lib/mock/index.ts`

**File:** `src/lib/mock/index.ts:1-3`

**Issue:**
```typescript
export { mockAgents } from './agents'
export { mockPlaygroundResponses } from './playground-responses'
export { mockMcpServers } from './mcp-servers'
// MOCK_MCP_IDS não está aqui
```

`MOCK_MCP_IDS` é importado diretamente de `'@/lib/mock/mcp-servers'` em `use-mcp-store.test.ts`. O barrel não o re-exporta, forçando consumidores a importar do caminho interno. Adicionar ao barrel mantém o contrato do módulo:

```typescript
export { mockMcpServers, MOCK_MCP_IDS } from './mcp-servers'
```

---

_Reviewed: 2026-07-21_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
