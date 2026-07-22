# Phase 4: MCP Server Management — Research

**Researched:** 2026-07-20
**Domain:** Next.js App Router + Zustand + shadcn/ui base-nova — catálogo de servidores MCP com dialogs, tabela expansível e integração cross-store
**Confidence:** HIGH

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

**Catálogo (/mcp)**
- D-01: Layout em grid de cards, seguindo o padrão visual de `agents-list`. Cada card exibe: nome do servidor, status badge, contagem de tools.
- D-02: Dados mockados com mix representativo de status: 2 Connected, 1 Error, 1 Offline, 1 Connecting — garante que todos os badges apareçam na tela inicial.
- D-03: Botão "Add Server" no header da página /mcp abre um Dialog modal (não navega para rota nova).

**Detalhe do servidor (/mcp/[id])**
- D-04: Rota dedicada `/mcp/[id]` — clicar no card navega para a página de detalhe. URL compartilhável.
- D-05: A página exibe três seções: header com info do servidor (nome, endpoint, type, status), tabela de tools, e lista de agentes conectados.
- D-06: Cada linha da tabela de tools é expansível — clicar expande uma sub-linha com a lista de parâmetros (nome, tipo, required). Padrão do MCP Inspector oficial.

**Adicionar servidor customizado**
- D-07: Formulário no Dialog modal com campos: Nome (required), Endpoint/Comando (required), Descrição (optional), Type (HTTP vs STDIO — radio/select).
- D-08: Servidor recém-adicionado recebe status "Connecting" e lista de tools vazia — simula a fase de descoberta assíncrona.

**Conexão servidor ↔ agente**
- D-09: Relação armazenada como `connectedAgents: string[]` (array de agentIds) no MCP store, dentro de cada servidor. O agent store não precisa saber de MCP.
- D-10: Fluxo de conexão: botão "Connect to Agent" na página `/mcp/[id]` → Dialog modal com lista de todos os agentes do store → selecionar agente → adiciona agentId ao `connectedAgents` do servidor.
- D-11: O editor de agente (/agents/edit) ganha uma seção "Connected MCP Servers" read-only: lista os nomes dos servidores conectados com badge de status e link "Ver detalhes" para `/mcp/[id]`. Não permite conectar/desconectar pelo editor.

### Claude's Discretion

Nenhum item explicitamente em discretion do Claude para esta fase. As decisões D-01 a D-11 cobrem toda a superfície.

### Deferred Ideas (OUT OF SCOPE)

- Desconectar servidor pelo editor de agente: o editor fica read-only para MCP; desconexão fica em /mcp/[id] (v2).
- Mock de tools geradas automaticamente para servidor recém-adicionado: começa com tools vazia + status Connecting.
</user_constraints>

---

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| MCP-01 | Dev vê catálogo de servidores MCP disponíveis com badge de status (Connected/Error/Offline/Connecting) | D-01, D-02: grid de cards, statusConfig map, mock data com 5 servidores de status distintos |
| MCP-02 | Dev adiciona servidor MCP customizado informando nome, URL/comando e descrição | D-03, D-07, D-08: Dialog modal "Add Server" com form + validation + addServer action no store |
| MCP-03 | Dev inspeciona as ferramentas expostas por um servidor MCP (nome, descrição, parâmetros em tabela formatada) | D-04, D-05, D-06: rota /mcp/[id], shadcn Table, expandable rows com local useState |
| MCP-04 | Dev conecta um servidor MCP a um agente específico via modal com picker de agente | D-10: Dialog "Connect to Agent" com ScrollArea + single-select + connectAgentToServer action |
| MCP-05 | Dev vê lista de MCPs já conectados a um agente na página de detalhe do servidor | D-09, D-11: connectedAgents[] no MCP store; seção read-only no editor via cross-store read |
</phase_requirements>

---

## Summary

Esta fase constrói a área de gerenciamento de MCP Servers do protótipo ntools. A superfície cobre: um catálogo navegável em `/mcp` (grid de cards com status badges), uma página de detalhe em `/mcp/[id]` (header de servidor, tabela de tools expansível, lista de agentes conectados), dois Dialogs modais (Add Server e Connect to Agent), e uma seção read-only no editor de agentes que lista servidores conectados.

Todo o estado vive em um `useMcpStore` Zustand com persist middleware — o mesmo padrão do `useAgentStore` já implementado. A integração entre stores é unidirecional: o MCP store lê do agent store (listar agentes no dialog de conexão) e o editor de agentes lê do MCP store (exibir servidores conectados). Nenhum store precisa ser modificado por outro store.

Nenhum novo pacote npm é necessário. Dois componentes shadcn precisam ser instalados via CLI (`dialog` e `table`). Ambos usam Base UI primitives (preset base-nova) — o padrão de API é idêntico ao `alert-dialog.tsx` já instalado.

**Primary recommendation:** Copiar o padrão de `agent-card.tsx` e `agents-list.tsx` integralmente para a implementação do catálogo MCP. Copiar o padrão de `TraceStepCard` (local useState para expansão) para as linhas da tabela de tools. Usar `alert-dialog.tsx` como referência canônica para a implementação do Dialog.

---

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Catálogo MCP (/mcp) | Frontend Client | — | Leitura do Zustand store — componente client puro |
| Página de detalhe (/mcp/[id]) | Frontend Client | — | Leitura de store por id dinâmico — requer client component |
| Add Server Dialog | Frontend Client | — | Estado do form em local useState; submete ao store |
| Connect to Agent Dialog | Frontend Client | — | Lê useAgentStore; escreve em useMcpStore |
| MCP store (estado global) | Client Singleton | localStorage (persist) | Zustand persist — sobrevive navegação entre rotas |
| Mock data seed | Frontend Client | — | MockDataBootstrap client component — mesmo padrão de agents |
| Seção MCP no editor | Frontend Client | — | Leitura cruzada de useMcpStore dentro de AgentEditorClient |
| Tipos TypeScript | Módulo compartilhado | — | src/types/mcp.ts — sem "use client", consumido por stores e componentes |

---

## Standard Stack

### Core (tudo já instalado — nenhum npm install novo)

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Zustand | 5.0.14 [VERIFIED: npm registry] | Estado global do MCP store | Padrão do projeto — mesmo padrão do useAgentStore |
| `zustand/middleware` (persist) | bundled | Persistência de connectedAgents no localStorage | Conexões servidor↔agente sobrevivem ao reload |
| Next.js App Router | 15.5.20 [VERIFIED: npm registry] | Rota dinâmica `/mcp/[id]` | Padrão do projeto |
| shadcn/ui base-nova | CLI `shadcn@4.13.1` [VERIFIED: npm registry] | Componentes UI (Card, Badge, Table, Dialog) | Padrão do projeto |
| `@base-ui/react` | 1.6.0 [VERIFIED: npm registry] | Primitivas de Dialog (via shadcn add dialog) | shadcn base-nova usa Base UI — não Radix |
| lucide-react | 1.25.0 [VERIFIED: npm registry] | Ícones (ChevronDown, ChevronLeft, Check) | Padrão do projeto |

### Componentes shadcn a instalar via CLI

| Componente | Comando | Usado em |
|------------|---------|---------|
| `dialog` | `npx shadcn add dialog` | Add Server modal (D-03), Connect to Agent modal (D-10) |
| `table` | `npx shadcn add table` | Tools table em /mcp/[id] (D-06) |

**Atenção:** `dialog` e `table` NÃO são pacotes npm — são copiados pelo shadcn CLI para `src/components/ui/`. Não instalar via `npm install`.

### Já instalados (reutilizar diretamente)

| Componente | Arquivo | Uso na Phase 4 |
|------------|---------|---------------|
| `card` | `@/components/ui/card` | Cards do catálogo MCP |
| `badge` | `@/components/ui/badge` | Status badges (Connected/Error/Offline/Connecting) |
| `button` | `@/components/ui/button` | "Add Server", "Connect to Agent", form submit/cancel |
| `input` | `@/components/ui/input` | Name, Endpoint no Add Server dialog; Search no catálogo |
| `label` | `@/components/ui/label` | Labels dos campos dos dialogs |
| `select` | `@/components/ui/select` | Type selector (HTTP vs STDIO) no Add Server dialog |
| `textarea` | `@/components/ui/textarea` | Description no Add Server dialog |
| `separator` | `@/components/ui/separator` | Divisores de seção na página de detalhe |
| `scroll-area` | `@/components/ui/scroll-area` | Lista de agentes no Connect to Agent dialog |
| `skeleton` | `@/components/ui/skeleton` | Loading enquanto store hidrata |

**Version verification:**
```bash
# Já instalados no projeto — confirmado via package.json
node -e "const p = require('./package.json'); console.log(p.dependencies['zustand'], p.dependencies['@base-ui/react'])"
# zustand: ^5.0.14 | @base-ui/react: ^1.6.0
```

---

## Package Legitimacy Audit

> Nenhum pacote npm novo é instalado nesta fase. Os componentes shadcn (dialog, table) são copiados pelo CLI — não são pacotes npm de terceiros.

| Package | Registry | Age | Downloads | Source Repo | Verdict | Disposition |
|---------|----------|-----|-----------|-------------|---------|-------------|
| zustand | npm | 5+ yrs | 46M/wk | github.com/pmndrs/zustand | OK | Approved — já instalado |
| @base-ui/react | npm | ~1 yr | 7.8M/wk | github.com/mui/base-ui | OK | Approved — já instalado |
| lucide-react | npm | 3+ yrs | 95M/wk | github.com/lucide-icons/lucide | SUS (too-new: v1.25.0 pub. 2026-07-17) | Aprovado — já instalado no projeto; novo lançamento de versão menor, não novo pacote |

**Packages removed due to [SLOP] verdict:** none

**Packages flagged as suspicious [SUS]:** `lucide-react` — flagged apenas por atualização de versão recente (v1.25.0 publicada 2026-07-17). O pacote tem 6+ anos de histórico e 95M downloads/semana — risco efetivo zero. Não requer checkpoint adicional pois já está instalado e em uso no projeto.

---

## Architecture Patterns

### System Architecture Diagram

```
Mock Data (src/lib/mock/mcp-servers.ts)
         │
         ▼
MockDataBootstrap (client, guarded: servers.length === 0)
         │ useMcpStore.setServers()
         ▼
┌─────────────────────────────────────────────────────┐
│  useMcpStore (Zustand persist → localStorage)        │
│  servers: McpServer[]  connectedAgents[]              │
│  addServer()  connectAgentToServer()                  │
└────────────┬────────────────────────────────────────┘
             │
    ┌────────┴──────────────────────────────────┐
    │                                           │
    ▼                                           ▼
/mcp page                              /agents/edit page
McpCatalog (client)                    AgentEditorClient (client)
    │                                       │
    ├─► McpCard ──────────────────────►  reads useMcpStore
    │     └── Link href="/mcp/[id]"       for connected servers
    │                                       (read-only section D-11)
    └─► AddServerDialog (local state)
          └── useMcpStore.addServer()
                                           │
                         /mcp/[id] page    │
                         McpDetail (client)◄┘
                              │
                    ┌─────────┼──────────────┐
                    ▼         ▼              ▼
             ServerInfo  ToolsTable   ConnectedAgentsList
             (metadata)  (shadcn       (agentIds → names
                          Table +       via useAgentStore)
                          local
                          useState
                          per row)
                              │
                         ConnectAgentDialog (local state)
                              │ reads useAgentStore for picker
                              └── useMcpStore.connectAgentToServer()
```

### Recommended Project Structure

```
src/
├── types/
│   └── mcp.ts              # McpServer, McpTool, McpToolParameter, McpStatus
├── lib/mock/
│   └── mcp-servers.ts      # mockMcpServers: McpServer[] (5 servidores, D-02)
├── stores/
│   └── use-mcp-store.ts    # Store completo (substitui stub)
├── components/mcp/
│   ├── mcp-catalog.tsx     # Análogo a agents-list.tsx
│   ├── mcp-card.tsx        # Análogo a agent-card.tsx
│   ├── mcp-detail.tsx      # Página de detalhe (Server Component wrapper não — Client)
│   ├── tools-table.tsx     # Tabela shadcn com rows expansíveis
│   ├── add-server-dialog.tsx    # Dialog "Add MCP Server"
│   └── connect-agent-dialog.tsx # Dialog "Connect to Agent"
└── app/(platform)/mcp/
    ├── page.tsx            # Server Component — renderiza McpCatalog
    └── [id]/
        └── page.tsx        # Server Component — renderiza McpDetail
```

### Pattern 1: McpStatus Badge (statusConfig map)

**What:** Map estático de status → className para Badge, evitando if/else e mantendo type-safety.

**When to use:** Sempre que renderizar status badge de servidor MCP.

```typescript
// Source: agents-list.tsx pattern (agent-card.tsx statusConfig)
// src/components/mcp/mcp-card.tsx

const mcpStatusConfig = {
  connected: {
    label: 'Connected',
    className: 'bg-green-500/15 text-green-500 hover:bg-green-500/15',
    animate: false,
  },
  error: {
    label: 'Error',
    className: 'bg-red-500/15 text-red-500 hover:bg-red-500/15',
    animate: false,
  },
  offline: {
    label: 'Offline',
    className: 'bg-slate-400/15 text-slate-400 hover:bg-slate-400/15',
    animate: false,
  },
  connecting: {
    label: 'Connecting',
    className: 'bg-blue-500/15 text-blue-500 hover:bg-blue-500/15',
    animate: true, // animate-pulse wrapper
  },
} satisfies Record<McpStatus, { label: string; className: string; animate: boolean }>

// Render: status "Connecting" ganha wrapper animate-pulse
function McpStatusBadge({ status }: { status: McpStatus }) {
  const config = mcpStatusConfig[status]
  const badge = <Badge variant="secondary" className={config.className}>{config.label}</Badge>
  return config.animate ? <span className="animate-pulse">{badge}</span> : badge
}
```

### Pattern 2: Expandable Table Row (local useState)

**What:** Cada linha da tabela de tools controla seu próprio estado de expansão via local useState. Nunca Zustand — o mesmo padrão de TraceStepCard.

**When to use:** Rows expansíveis em tabela onde o estado de expansão não precisa ser compartilhado.

```typescript
// Source: Phase 3 TraceStepCard pattern (STATE.md accumulated context)
// src/components/mcp/tools-table.tsx

function ToolRow({ tool }: { tool: McpTool }) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <TableRow>
        <TableCell>{tool.name}</TableCell>
        <TableCell className="text-muted-foreground text-sm">{tool.description}</TableCell>
        <TableCell className="text-right">
          <button
            onClick={() => setIsOpen((v) => !v)}
            aria-label={`${isOpen ? 'Collapse' : 'Expand'} ${tool.name} parameters`}
            className="p-1 rounded hover:bg-muted"
          >
            <ChevronDown
              size={16}
              className={cn(
                'transition-transform duration-150',
                isOpen && 'rotate-180'
              )}
            />
          </button>
        </TableCell>
      </TableRow>
      {isOpen && (
        <TableRow>
          <TableCell colSpan={3} className="bg-muted/30 py-2 px-4">
            <ul className="space-y-1">
              {tool.parameters.map((p) => (
                <li key={p.name} className="flex items-center gap-2 text-xs font-mono">
                  <span>{p.name}: {p.type}</span>
                  {p.required && (
                    <Badge variant="secondary" className="bg-orange-500/15 text-orange-500 hover:bg-orange-500/15">
                      required
                    </Badge>
                  )}
                </li>
              ))}
            </ul>
          </TableCell>
        </TableRow>
      )}
    </>
  )
}
```

### Pattern 3: Dialog com Base UI (shadcn base-nova)

**What:** O Dialog instalado pelo `npx shadcn add dialog` usa `@base-ui/react/dialog` — API idêntica ao `alert-dialog.tsx` já no projeto.

**When to use:** Todos os dialogs modais desta fase (Add Server, Connect to Agent).

```typescript
// Source: alert-dialog.tsx pattern (src/components/ui/alert-dialog.tsx)
// O Dialog component recém-instalado seguirá este padrão exato.

// Estado do dialog: LOCAL useState no componente pai — nunca Zustand
const [open, setOpen] = useState(false)

// Dialog.Close usa render prop (Base UI pattern), não asChild (Radix pattern)
// Exemplo equivalente ao AlertDialogCancel:
<DialogClose render={<Button variant="outline" />}>
  Discard
</DialogClose>

// Trigger não precisa de render prop — aceita children normalmente
<DialogTrigger>
  <Button>+ Add Server</Button>
</DialogTrigger>

// Data attributes: data-open / data-closed (não data-state="open")
```

### Pattern 4: useMcpStore — estrutura completa

**What:** Expansão do stub para store funcional com persist, seguindo use-agent-store.ts.

```typescript
// Source: use-agent-store.ts pattern (src/stores/use-agent-store.ts)
// src/stores/use-mcp-store.ts — sem "use client" (módulo, não componente)

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { McpServer } from '@/types/mcp'

interface McpState {
  servers: McpServer[]
  setServers: (servers: McpServer[]) => void
  addServer: (server: McpServer) => void
  connectAgentToServer: (serverId: string, agentId: string) => void
  _hasHydrated: boolean
  setHasHydrated: (v: boolean) => void
}

export const useMcpStore = create<McpState>()(
  persist(
    (set) => ({
      servers: [],
      setServers: (servers) => set({ servers }),
      addServer: (server) =>
        set((state) => ({ servers: [...state.servers, server] })),
      connectAgentToServer: (serverId, agentId) =>
        set((state) => ({
          servers: state.servers.map((s) =>
            s.id === serverId && !s.connectedAgents.includes(agentId)
              ? { ...s, connectedAgents: [...s.connectedAgents, agentId] }
              : s
          ),
        })),
      _hasHydrated: false,
      setHasHydrated: (v) => set({ _hasHydrated: v }),
    }),
    {
      name: 'ntools-mcp-store',
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true)
      },
    }
  )
)
```

### Pattern 5: MockDataBootstrap — extensão para MCP

**What:** O componente `MockDataBootstrap` (já existente) precisa ser estendido para semear dados MCP.

**When to use:** Wave 0 ou Plan 1 — garantir que mock data MCP está disponível antes de testar componentes.

```typescript
// Extensão do padrão já estabelecido em Phase 1
// Guard: servers.length === 0 — preserva estado persist no reload

const servers = useMcpStore((s) => s.servers)
const setServers = useMcpStore((s) => s.setServers)

useEffect(() => {
  if (servers.length === 0) {
    setServers(mockMcpServers)
  }
}, [servers.length, setServers])
```

### Pattern 6: Cross-store read (MCP store no agent editor)

**What:** O editor de agentes lê do MCP store para exibir servidores conectados. Leitura unidirecional — o editor não escreve no MCP store.

```typescript
// src/components/editor/agent-editor-client.tsx — adição da seção D-11
// Leitura do agentId do próprio editor para filtrar servidores conectados

const connectedServers = useMcpStore((s) =>
  s.servers.filter((srv) => agentId && srv.connectedAgents.includes(agentId))
)
```

### Anti-Patterns to Avoid

- **Estado de Dialog no Zustand:** `open` state do Dialog DEVE ser local useState no componente pai. Zustand cria re-renders desnecessários e não há razão para persistir estado de abertura de modal.
- **Estado de expansão de row no Zustand:** Cada `ToolRow` controla seu próprio `isOpen` via local useState. Nunca levantar para store global (TraceStepCard pitfall #6 nos accumulated context do STATE.md).
- **Estado do formulário no Zustand:** Campos de Name/Endpoint/Description/Type dentro do AddServerDialog DEVEM ser local useState. Padrão estabelecido em Phase 2.1 (NEVER Zustand para form state).
- **AvatarSquare duplicado:** Não copiar `AvatarSquare` da agent-card.tsx sem extraí-la. Extrair para componente compartilhado ou importá-la exportada — evitar divergência futura.
- **"use client" no store:** `use-mcp-store.ts` NÃO recebe `"use client"` — é módulo, não componente. Decisão estabelecida na Phase 01 (STATE.md accumulated context).

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Status badge de servidor | Switch/if-else por status | statusConfig map com `satisfies Record<McpStatus, ...>` | Type-safety em tempo de compilação; unknown status tem fallback automático (padrão AgentCard) |
| Expandable table rows | Estado global ou accordion customizado | Local useState por row (Pattern 2) | Rows independentes; estado de uma row não afeta outras; evita re-renders globais |
| Dialog modal | Componente div customizado com backdrop | `npx shadcn add dialog` → Base UI Dialog | Focus trap, keyboard (Esc), backdrop click, ARIA — tudo gratuito |
| Tabela de tools | `<div>` estilizado manualmente | `npx shadcn add table` → `Table`, `TableRow`, `TableCell` | Acessibilidade semântica (`role="table"`) automática; colSpan para sub-rows sem hack |
| Scroll na lista de agentes do dialog | `overflow-y-auto` manual | shadcn `ScrollArea` (`@base-ui/react/scroll-area`) | Scrollbar customizada já instalada; comportamento consistente entre OS |
| Persist de connectedAgents | localStorage manual | Zustand `persist` middleware | Rehydration, SSR guard (`_hasHydrated`), cross-tab behavior — tudo resolvido |

**Key insight:** Esta fase não introduz nenhuma nova primitiva técnica — é composição de padrões já validados nas fases 1-3. O risco está em desviar dos padrões existentes, não em descobrir novos.

---

## Common Pitfalls

### Pitfall 1: Dialog usa Base UI — API diferente do Radix

**What goes wrong:** Developer assume que `DialogClose` aceita `asChild` (padrão Radix/shadcn docs genéricos) e os botões não aparecem corretamente.

**Why it happens:** A documentação oficial do shadcn/ui mostra exemplos com Radix. O preset `base-nova` substituiu Radix por Base UI internamente.

**How to avoid:** Referenciar `alert-dialog.tsx` no projeto como canônico. `DialogClose` usa `render={<Button variant="outline" />}` — não `asChild`. Confirmar após `npx shadcn add dialog` se o arquivo gerado usa `@base-ui/react/dialog` (deve usar).

**Warning signs:** Botão "Discard" sem estilo ou sem resposta a clique; dialog não fecha ao clicar em cancel.

### Pitfall 2: MockDataBootstrap não estendido

**What goes wrong:** A página `/mcp` renderiza sem servidores — catálogo vazio — porque o bootstrap só semeia agents.

**Why it happens:** `MockDataBootstrap` em `src/components/layout/` (ou app layout) só chama `setAgents`. A extensão para MCP não é automática.

**How to avoid:** Estender `MockDataBootstrap` no Wave 0 / Plan 1 — adicionar o guard `servers.length === 0` para `setServers(mockMcpServers)` antes de implementar o catálogo.

**Warning signs:** `/mcp` exibe "No MCP servers yet" mesmo sem ter feito nenhuma mudança no catálogo.

### Pitfall 3: AvatarSquare não é componente exportado

**What goes wrong:** `McpCard` precisa de um avatar visual (como AgentCard) mas `AvatarSquare` está declarada localmente em `agent-card.tsx` sem export.

**Why it happens:** Foi definida inline no componente pai em Phase 2 para simplicidade.

**How to avoid:** Antes de criar McpCard, verificar se há necessidade de avatar. Segundo UI-SPEC Pattern 1, o card MCP não usa AvatarSquare — usa apenas nome + badge. Mas o **Connect to Agent Dialog** (Pattern 6) lista agentes com `AvatarSquare size-7`. Para isso, exportar `AvatarSquare` de `agent-card.tsx` ou duplicar a função mínima no dialog.

**Warning signs:** TypeScript error "AvatarSquare is not exported" ao tentar importar de agent-card.tsx.

### Pitfall 4: Rota dinâmica /mcp/[id] — hidratação sem guard

**What goes wrong:** No primeiro render (SSR → client), `useMcpStore` retorna `servers: []` antes da reidratação. A página de detalhe renderiza estado de "servidor não encontrado" por um frame.

**Why it happens:** Zustand persist reidrata de forma assíncrona — o `_hasHydrated` flag é false no primeiro render.

**How to avoid:** Em `/mcp/[id]/page.tsx` ou no componente client correspondente, verificar `_hasHydrated` antes de fazer lookup por id. Enquanto `!_hasHydrated`, renderizar skeleton (shadcn `Skeleton`). Padrão idêntico ao redirect guard do AgentEditorClient.

**Warning signs:** Flash de "server not found" seguido imediatamente de conteúdo correto.

### Pitfall 5: connectedAgents duplicados

**What goes wrong:** Clicar "Connect" várias vezes no mesmo agente adiciona o mesmo agentId múltiplas vezes ao array `connectedAgents`.

**Why it happens:** `addServer` pushes sem verificar duplicatas.

**How to avoid:** A ação `connectAgentToServer` no store usa o guard `!s.connectedAgents.includes(agentId)` (já contemplado no Pattern 4 acima). Além disso, na UI, agentes já conectados devem aparecer dimmed com `opacity-50 cursor-not-allowed` (UI-SPEC Pattern 6).

**Warning signs:** Lista de agentes conectados exibe o mesmo agente duas vezes.

### Pitfall 6: Servidor não encontrado em /mcp/[id] — sem redirect

**What goes wrong:** Navegar para `/mcp/999` (id inválido) causa crash ou tela em branco.

**Why it happens:** O lookup `servers.find((s) => s.id === id)` retorna undefined e o componente tenta renderizar `undefined.name`.

**How to avoid:** Adicionar guard após hidratação: se `_hasHydrated && !server`, `router.replace('/mcp')`. Padrão idêntico ao redirect de AgentEditorClient (linha 59-63 de agent-editor-client.tsx).

---

## Code Examples

### TypeScript Types (src/types/mcp.ts)

```typescript
// Source: Established project pattern (src/types/agent.ts)

export type McpStatus = 'connected' | 'error' | 'offline' | 'connecting'
export type McpServerType = 'http' | 'stdio'

export type McpToolParameter = {
  name: string
  type: string
  required: boolean
}

export type McpTool = {
  name: string
  description: string
  parameters: McpToolParameter[]
}

export type McpServer = {
  id: string
  name: string
  endpoint: string
  type: McpServerType
  description?: string
  status: McpStatus
  tools: McpTool[]
  connectedAgents: string[]  // D-09: array de agentIds
}
```

### Mock Data Structure (src/lib/mock/mcp-servers.ts)

```typescript
// Source: Established project pattern (src/lib/mock/agents.ts)
// D-02: 2 connected, 1 error, 1 offline, 1 connecting

export const MOCK_MCP_IDS = {
  GITHUB:   'mcp-0000-0000-0000-000000000001',
  SLACK:    'mcp-0000-0000-0000-000000000002',
  NOTION:   'mcp-0000-0000-0000-000000000003',
  LINEAR:   'mcp-0000-0000-0000-000000000004',
  POSTGRES: 'mcp-0000-0000-0000-000000000005',
} as const

export const mockMcpServers: McpServer[] = [
  {
    id: MOCK_MCP_IDS.GITHUB,
    name: 'GitHub MCP',
    endpoint: 'https://mcp.github.com/api',
    type: 'http',
    description: 'Access GitHub repos, issues, and pull requests.',
    status: 'connected',
    tools: [ /* 3-4 tools com parâmetros */ ],
    connectedAgents: ['550e8400-e29b-41d4-a716-446655440002'], // Code Reviewer
  },
  // ... 4 outros servidores cobrindo error/offline/connecting/connected
]
```

### Agent Editor MCP Section (adição em agent-editor-client.tsx)

```typescript
// Source: agent-editor-client.tsx pattern + UI-SPEC Pattern 7
// Adicionar após o último campo de formulário (Status), antes do PanelResizeHandle

// Selector no topo do componente (junto aos outros selectors):
const connectedServers = useMcpStore((s) =>
  isCreateMode ? [] : s.servers.filter((srv) => srv.connectedAgents.includes(agentId!))
)

// JSX — dentro do painel esquerdo, após o campo Status:
<Separator className="my-4" />
<div>
  <h2 className="text-sm font-semibold text-foreground mb-1">Connected MCP Servers</h2>
  <p className="text-xs text-muted-foreground mb-3">
    Read-only. Manage connections from the MCP catalog.
  </p>
  {connectedServers.length === 0 ? (
    <p className="text-xs text-muted-foreground">No MCP servers connected.</p>
  ) : (
    <ul className="space-y-1">
      {connectedServers.map((srv) => (
        <li key={srv.id} className="flex items-center gap-2 py-2">
          <span className="text-sm text-foreground">{srv.name}</span>
          <McpStatusBadge status={srv.status} />
          <Link
            href={`/mcp/${srv.id}`}
            className="text-xs text-primary hover:underline ml-auto"
          >
            View details
          </Link>
        </li>
      ))}
    </ul>
  )}
</div>
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Radix Dialog (shadcn default) | Base UI Dialog (shadcn base-nova) | shadcn v4 base-nova preset (2026) | `asChild` → `render` prop; `data-state` → `data-open/data-closed` |
| shadcn/ui `new-york` style | base-nova preset + zinc baseColor | Phase 1 do projeto | Todos os componentes já usam Base UI — Dialog seguirá o mesmo |

**Deprecated/outdated:**

- `asChild` no Dialog/AlertDialog: Não existe em shadcn base-nova — usar `render` prop.
- `data-state="open"` em testes: shadcn base-nova emite `data-open` — verificar no código gerado após install.

---

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | `npx shadcn add dialog` vai gerar um componente usando `@base-ui/react/dialog` | Architecture Patterns / Pattern 3 | Se gerar Radix, os padrões de render prop não se aplicam — verificar o arquivo gerado antes de usar |
| A2 | `npx shadcn add table` vai gerar componentes HTML semânticos sem primitivas Base UI | Standard Stack | Baixo risco — tabelas são HTML semântico; improvável ter diferença |
| A3 | MockDataBootstrap está em um arquivo/componente separado e pode ser estendido sem alterar múltiplos arquivos | Common Pitfalls / Pitfall 2 | Se estiver embutido em layout.tsx, extensão é trivialmente mais simples |

**Verificação recomendada para A1:** Após `npx shadcn add dialog`, abrir `src/components/ui/dialog.tsx` e confirmar `import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"`.

---

## Open Questions (RESOLVED)

1. **AvatarSquare: extrair ou duplicar?**
   - What we know: `AvatarSquare` está em `agent-card.tsx` sem export; a UI-SPEC do Connect to Agent Dialog referencia `AvatarSquare size-7` para listar agentes.
   - What's unclear: O planner precisa decidir se extrai `AvatarSquare` para `src/components/ui/avatar-square.tsx` (reutilizável) ou duplica a função no dialog.
   - Recommendation: Extrair para componente compartilhado — é usado em agent-card, e agora será necessário em connect-agent-dialog. Extrair no Plan 1 (junto com tipos e store).
   - **RESOLVED:** Plan 03 Task 2 extrai `AvatarSquare` para `src/components/ui/avatar-square.tsx`.

2. **MockDataBootstrap: onde está exatamente?**
   - What we know: Referenciado no STATE.md como "client component no dashboard layout". O guard `agents.length === 0` está documentado.
   - What's unclear: Caminho exato do arquivo.
   - Recommendation: O planner deve localizar com `find src -name "MockDataBootstrap*"` e estender o arquivo existente.
   - **RESOLVED:** Plan 01 Task 3 referencia `src/components/dashboard/mock-data-bootstrap.tsx`.

---

## Environment Availability

> Step 2.6: verificação de dependências externas

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | `npx shadcn add dialog table` | ✓ | 20+ | — |
| npm/npx | Instalação dos componentes shadcn | ✓ | bundled | — |
| shadcn CLI | `npx shadcn add` | ✓ | 4.13.1 (no projeto) | — |
| `@base-ui/react` | Dialog e Table (via shadcn) | ✓ | 1.6.0 | — |

**Missing dependencies:** Nenhuma — todas as dependências estão disponíveis.

---

## Validation Architecture

### Test Framework

| Property | Value |
|----------|-------|
| Framework | Vitest 4.1.10 |
| Config file | vitest.config.mts |
| Quick run command | `npm test` |
| Full suite command | `npm test` |
| Environment | jsdom + @testing-library/react |
| Setup file | src/__tests__/setup.ts (localStorage mock + scrollIntoView mock) |

### Phase Requirements → Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| MCP-01 | Catálogo renderiza cards com status badges (connected/error/offline/connecting) | unit | `npm test -- --grep "McpCatalog"` | ❌ Wave 0 |
| MCP-01 | useMcpStore.setServers popula store corretamente | unit | `npm test -- --grep "useMcpStore"` | ❌ Wave 0 |
| MCP-02 | AddServerDialog valida campos obrigatórios (Name, Endpoint) | unit | `npm test -- --grep "AddServerDialog"` | ❌ Wave 0 |
| MCP-02 | addServer adiciona servidor com status "connecting" e tools vazio | unit | `npm test -- --grep "useMcpStore"` | ❌ Wave 0 |
| MCP-03 | Tools table renderiza rows expansíveis com parâmetros | unit | `npm test -- --grep "ToolsTable"` | ❌ Wave 0 |
| MCP-04 | ConnectAgentDialog chama connectAgentToServer com serverId e agentId corretos | unit | `npm test -- --grep "ConnectAgentDialog"` | ❌ Wave 0 |
| MCP-04 | connectAgentToServer não duplica agentId já existente | unit | `npm test -- --grep "useMcpStore"` | ❌ Wave 0 |
| MCP-05 | McpDetail exibe lista de agentes conectados pelo nome | unit | `npm test -- --grep "McpDetail"` | ❌ Wave 0 |
| MCP-05 | Seção MCP no editor lista servidores do agente (read-only) | unit | `npm test -- --grep "AgentEditorClient.*MCP"` | ❌ Wave 0 |

### Sampling Rate

- **Por task commit:** `npm test`
- **Por wave merge:** `npm test`
- **Phase gate:** Full suite green antes do `/gsd-verify-work`

### Wave 0 Gaps

- [ ] `src/__tests__/use-mcp-store.test.ts` — cobre MCP-01 (setServers, addServer), MCP-02 (addServer com status connecting), MCP-04 (connectAgentToServer, dedup guard)
- [ ] `src/__tests__/mcp-catalog.test.tsx` — cobre MCP-01 (render de cards, badges, search, empty state)
- [ ] `src/__tests__/add-server-dialog.test.tsx` — cobre MCP-02 (form validation, submit, toast)
- [ ] `src/__tests__/tools-table.test.tsx` — cobre MCP-03 (render, expand/collapse rows, parâmetros)
- [ ] `src/__tests__/connect-agent-dialog.test.tsx` — cobre MCP-04 (picker, submit, already-connected state)
- [ ] `src/__tests__/mcp-detail.test.tsx` — cobre MCP-05 (connected agents list, server info)

---

## Security Domain

> `security_enforcement: true` | `security_asvs_level: 1` | `security_block_on: high`

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | no | Protótipo sem auth |
| V3 Session Management | no | Protótipo sem sessões |
| V4 Access Control | no | Protótipo single-user |
| V5 Input Validation | **yes** | Campos Name e Endpoint no AddServerDialog são required; validação client-side com mensagem inline (`text-xs text-destructive`) |
| V6 Cryptography | no | Nenhuma chave ou dado sensível |

### Known Threat Patterns for this stack

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| XSS via endpoint/name do servidor | Tampering | React escapa automaticamente strings no JSX — não usar `dangerouslySetInnerHTML` |
| Prototype pollution via mock data | Tampering | Tipos TypeScript estritos; sem `JSON.parse` de input não validado |
| Open Redirect via servidor URL | Elevation | Endpoint é exibido como texto, não usado como `href` de navegação — sem risco nesta fase |

**Nota:** Este é um protótipo com dados mockados sem backend real. Todos os riscos de ASVS de nível 1 ficam no cliente. A única superfície de input do usuário é o formulário Add Server — validação obrigatória para campos required.

---

## Project Constraints (from CLAUDE.md)

| Constraint | Impact na Phase 4 |
|------------|------------------|
| Stack Next.js + Tailwind — não negociável | Rota /mcp/[id] usa App Router; estilização via Tailwind classes |
| Protótipo navegável — dados mockados, sem backend real | useMcpStore com mock data; nenhuma chamada de API real |
| Dark mode como padrão | Usar `dark:` prefixes quando necessário; tokens de cor do design system |
| Público developer técnico — UI pode ser densa | Tabela de tools com parâmetros detalhados (type, required) é bem-vinda |
| Mock data em `src/lib/mock/` como source of truth | mcp-servers.ts vai para este diretório |
| Zustand persist com `_hasHydrated` flag para SSR safety | Obrigatório em McpDetail para evitar flash de "not found" |
| Store files sem "use client" — módulo, não componente | use-mcp-store.ts não recebe "use client" |
| Commits em pt-br, semânticos | Mensagens de commit: `feat(mcp): ...`, `test(mcp): ...` |

---

## Sources

### Primary (HIGH confidence)
- `src/components/ui/alert-dialog.tsx` — API canônica para Dialog com Base UI (verificado no codebase)
- `src/stores/use-agent-store.ts` — padrão canônico de store Zustand persist com _hasHydrated
- `src/components/agents/agents-list.tsx` — padrão canônico de catálogo com grid, search, empty states
- `src/components/dashboard/agent-card.tsx` — padrão canônico de card com statusConfig map
- `.planning/phases/04-mcp-server-management/04-CONTEXT.md` — decisões bloqueadas D-01 a D-11
- `.planning/phases/04-mcp-server-management/04-UI-SPEC.md` — contrato de design (Patterns 1-7)
- `.planning/STATE.md` — accumulated context (TraceStepCard pattern, Base UI render prop, _hasHydrated)

### Secondary (MEDIUM confidence)
- `package.json` — versões exatas de todas as dependências instaladas
- `vitest.config.mts` e `src/__tests__/setup.ts` — configuração e padrão de testes
- `.planning/config.json` — nyquist_validation: true, security_enforcement: true

### Tertiary (LOW confidence)
- Nenhuma fonte de baixa confiança utilizada — toda informação vem do codebase verificado.

---

## Metadata

**Confidence breakdown:**
- Standard Stack: HIGH — verificado via package.json e componentes existentes no projeto
- Architecture: HIGH — baseado em padrões idênticos nas Phases 1-3 (codebase lido diretamente)
- Pitfalls: HIGH — baseado em accumulated context do STATE.md e inspeção direta de agent-editor-client.tsx e alert-dialog.tsx
- Test Map: HIGH — estrutura de testes idêntica aos existentes em src/__tests__/

**Research date:** 2026-07-20
**Valid until:** 2026-08-20 (stack estável; único risco é mudança no shadcn base-nova CLI entre hoje e a execução)
