# Phase 4: MCP Server Management — Pattern Map

**Mapped:** 2026-07-20
**Files analyzed:** 11 novos/modificados
**Analogs found:** 11 / 11

---

## File Classification

| Arquivo novo/modificado | Role | Data Flow | Analog mais próximo | Match |
|-------------------------|------|-----------|---------------------|-------|
| `src/types/mcp.ts` | model | — | `src/types/agent.ts` | exact |
| `src/lib/mock/mcp-servers.ts` | utility | — | `src/lib/mock/agents.ts` | exact |
| `src/stores/use-mcp-store.ts` | store | CRUD | `src/stores/use-agent-store.ts` | exact |
| `src/components/dashboard/mock-data-bootstrap.tsx` | utility | event-driven | `src/components/dashboard/mock-data-bootstrap.tsx` | exact (extensão) |
| `src/app/(platform)/mcp/page.tsx` | route | request-response | `src/app/(platform)/page.tsx` | role-match |
| `src/app/(platform)/mcp/[id]/page.tsx` | route | request-response | `src/app/(platform)/page.tsx` | role-match |
| `src/components/mcp/mcp-catalog.tsx` | component | request-response | `src/components/agents/agents-list.tsx` | exact |
| `src/components/mcp/mcp-card.tsx` | component | request-response | `src/components/dashboard/agent-card.tsx` | exact |
| `src/components/mcp/mcp-detail.tsx` | component | request-response | `src/components/editor/agent-editor-client.tsx` | role-match |
| `src/components/mcp/add-server-dialog.tsx` | component | request-response | `src/components/ui/alert-dialog.tsx` | role-match |
| `src/components/mcp/connect-agent-dialog.tsx` | component | request-response | `src/components/ui/alert-dialog.tsx` | role-match |
| `src/components/mcp/tools-table.tsx` | component | request-response | (sem analog direto — ver No Analog) | partial |
| `src/components/editor/agent-editor-client.tsx` | component | request-response | `src/components/editor/agent-editor-client.tsx` | exact (extensão) |

---

## Pattern Assignments

### `src/types/mcp.ts` (model)

**Analog:** `src/types/agent.ts`

**Padrão de tipos** (linhas 1-12 do analog):
```typescript
// src/types/agent.ts — copiar estrutura de union type + object type
export type AgentStatus = 'active' | 'draft' | 'inactive'

export type Agent = {
  id: string
  name: string
  // ...campos
}
```

**Implementar como:**
```typescript
// src/types/mcp.ts — sem "use client", módulo puro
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
  connectedAgents: string[]   // D-09: array de agentIds
}
```

---

### `src/lib/mock/mcp-servers.ts` (utility)

**Analog:** `src/lib/mock/agents.ts` (linhas 1-37)

**Padrão de imports e MOCK_IDS** (linhas 1-7 do analog):
```typescript
import type { Agent } from '@/types/agent'

export const MOCK_AGENT_IDS = {
  SUPPORT_BOT: '550e8400-e29b-41d4-a716-446655440001',
  // ...
} as const

export const mockAgents: Agent[] = [
  {
    id: MOCK_AGENT_IDS.SUPPORT_BOT,
    name: 'Support Bot',
    // ...campos completos
  },
]
```

**Implementar como:**
```typescript
// src/lib/mock/mcp-servers.ts
import type { McpServer } from '@/types/mcp'

export const MOCK_MCP_IDS = {
  GITHUB:   'mcp-0000-0000-0000-000000000001',
  SLACK:    'mcp-0000-0000-0000-000000000002',
  NOTION:   'mcp-0000-0000-0000-000000000003',
  LINEAR:   'mcp-0000-0000-0000-000000000004',
  POSTGRES: 'mcp-0000-0000-0000-000000000005',
} as const

export const mockMcpServers: McpServer[] = [
  // D-02: 2 connected, 1 error, 1 offline, 1 connecting
  // Cada servidor com tools populadas (3-4 tools com parâmetros)
  // exceto servidor com status 'connecting' — tools: []
]
```

---

### `src/stores/use-mcp-store.ts` (store, CRUD)

**Analog:** `src/stores/use-agent-store.ts` (linhas 1-44) — match exato

**Padrão de imports** (linhas 1-4 do analog):
```typescript
// src/stores/use-agent-store.ts
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Agent } from '@/types/agent'
```

**Padrão de interface + create + persist** (linhas 6-44 do analog):
```typescript
interface AgentState {
  agents: Agent[]
  setAgents: (agents: Agent[]) => void
  // ...actions
  _hasHydrated: boolean
  setHasHydrated: (v: boolean) => void
}

export const useAgentStore = create<AgentState>()(
  persist(
    (set) => ({
      agents: [],
      setAgents: (agents) => set({ agents }),
      // ...actions
      _hasHydrated: false,
      setHasHydrated: (v) => set({ _hasHydrated: v }),
    }),
    {
      name: 'ntools-agent-store',
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true)
      },
    }
  )
)
```

**Implementar como (substituir stub):**
```typescript
// src/stores/use-mcp-store.ts — SEM "use client" (módulo, não componente)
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

**Anti-pattern:** NÃO adicionar `"use client"` neste arquivo. Padrão documentado no `use-agent-store.ts` linha 1 (comentário explícito).

---

### `src/components/dashboard/mock-data-bootstrap.tsx` (utility — extensão)

**Analog:** `src/components/dashboard/mock-data-bootstrap.tsx` (linhas 1-18) — extensão in-place

**Padrão completo atual** (linhas 1-18):
```typescript
'use client'
import { useEffect } from 'react'
import { mockAgents } from '@/lib/mock/agents'
import { useAgentStore } from '@/stores/use-agent-store'

export function MockDataBootstrap() {
  const setAgents = useAgentStore((s) => s.setAgents)
  const agents = useAgentStore((s) => s.agents)

  useEffect(() => {
    if (agents.length === 0) {
      setAgents(mockAgents)
    }
  }, [agents.length, setAgents])

  return null
}
```

**Extensão a aplicar — adicionar bloco MCP ao useEffect existente:**
```typescript
'use client'
import { useEffect } from 'react'
import { mockAgents } from '@/lib/mock/agents'
import { mockMcpServers } from '@/lib/mock/mcp-servers'
import { useAgentStore } from '@/stores/use-agent-store'
import { useMcpStore } from '@/stores/use-mcp-store'

export function MockDataBootstrap() {
  const setAgents = useAgentStore((s) => s.setAgents)
  const agents = useAgentStore((s) => s.agents)
  const setServers = useMcpStore((s) => s.setServers)
  const servers = useMcpStore((s) => s.servers)

  useEffect(() => {
    if (agents.length === 0) {
      setAgents(mockAgents)
    }
  }, [agents.length, setAgents])

  useEffect(() => {
    if (servers.length === 0) {
      setServers(mockMcpServers)
    }
  }, [servers.length, setServers])

  return null
}
```

---

### `src/app/(platform)/mcp/page.tsx` (route)

**Analog:** `src/app/(platform)/page.tsx` (Server Component sem "use client")

**Padrão:**
```typescript
// Server Component — não precisa de "use client"
// Responsabilidade: importar e renderizar McpCatalog (client component)
import { McpCatalog } from '@/components/mcp/mcp-catalog'

export default function McpPage() {
  return (
    <div className="px-8 py-8">
      <McpCatalog />
    </div>
  )
}
```

---

### `src/app/(platform)/mcp/[id]/page.tsx` (route)

**Padrão — rota dinâmica App Router:**
```typescript
// Server Component — recebe params via props
// Responsabilidade: extrair id dos params e passar para McpDetail (client)
import { McpDetail } from '@/components/mcp/mcp-detail'

interface Props {
  params: Promise<{ id: string }>
}

export default async function McpDetailPage({ params }: Props) {
  const { id } = await params
  return (
    <div className="px-8 py-8">
      <McpDetail serverId={id} />
    </div>
  )
}
```

---

### `src/components/mcp/mcp-catalog.tsx` (component, request-response)

**Analog:** `src/components/agents/agents-list.tsx` (linhas 1-124) — match exato

**Padrão de imports** (linhas 1-21 do analog):
```typescript
'use client'
import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useAgentStore } from '@/stores/use-agent-store'
// ...
```

**Padrão de busca + grid** (linhas 29-124 do analog):
```typescript
export function AgentsList() {
  const agents = useAgentStore((s) => s.agents)
  const [search, setSearch] = useState('')

  // Filtragem inline (case-insensitive)
  const filtered = agents.filter(...)

  return (
    <div>
      {/* Header: title + primary action */}
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-semibold text-foreground">Agents</h1>
        <Button onClick={...}>+ New Agent</Button>
      </div>

      {/* Toolbar — visível apenas quando há dados */}
      {agents.length > 0 && (
        <div className="flex items-center gap-3 mb-6">
          <Input placeholder="Search agents..." ... className="max-w-xs" />
        </div>
      )}

      {/* Empty state original */}
      {agents.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <h2 className="text-lg font-semibold text-foreground mb-2">No agents yet</h2>
          ...
        </div>
      ) : filtered.length === 0 ? (
        /* Empty state filtrado */
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <h2>No agents match your filters</h2>
        </div>
      ) : (
        /* Grid */
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((agent) => <AgentCard key={agent.id} agent={agent} />)}
        </div>
      )}
    </div>
  )
}
```

**Implementar como:**
```typescript
'use client'
import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { McpCard } from '@/components/mcp/mcp-card'
import { AddServerDialog } from '@/components/mcp/add-server-dialog'
import { useMcpStore } from '@/stores/use-mcp-store'

export function McpCatalog() {
  const servers = useMcpStore((s) => s.servers)
  const [search, setSearch] = useState('')

  const filtered = servers.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-semibold text-foreground">MCP Servers</h1>
        <AddServerDialog />
      </div>
      {/* Toolbar, grids, empty states — mesmo padrão agents-list.tsx */}
    </div>
  )
}
```

---

### `src/components/mcp/mcp-card.tsx` (component, request-response)

**Analog:** `src/components/dashboard/agent-card.tsx` (linhas 1-76) — match exato

**Padrão de statusConfig map** (linhas 9-22 do analog):
```typescript
const statusConfig = {
  active: {
    label: 'Active',
    className: 'bg-green-500/15 text-green-500 hover:bg-green-500/15',
  },
  // ...
} satisfies Record<Agent['status'], { label: string; className: string }>
```

**Padrão de runtime guard para status desconhecido** (linhas 46-51 do analog):
```typescript
const status =
  (statusConfig as Record<string, { label: string; className: string }>)[agent.status] ?? {
    label: agent.status,
    className: 'bg-slate-400/15 text-slate-400 hover:bg-slate-400/15',
  }
```

**Padrão de Card estrutura** (linhas 44-76 do analog):
```typescript
export function AgentCard({ agent }: AgentCardProps) {
  return (
    <Link href={`/agents/edit?id=${agent.id}`} className="group block">
      <Card className="bg-card border border-border rounded-lg p-6 hover:border-blue-500/40 transition-colors duration-150 group-focus-visible:ring-2 group-focus-visible:ring-blue-500">
        <CardHeader className="p-0 mb-3">
          <div className="flex items-start justify-between gap-2">
            {/* avatar + nome + badge */}
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {/* info secundária */}
        </CardContent>
      </Card>
    </Link>
  )
}
```

**Implementar como (adaptar para MCP):**
```typescript
'use client'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import type { McpServer, McpStatus } from '@/types/mcp'

// statusConfig com animate flag para "connecting"
const mcpStatusConfig = {
  connected: { label: 'Connected', className: 'bg-green-500/15 text-green-500 hover:bg-green-500/15', animate: false },
  error:     { label: 'Error',     className: 'bg-red-500/15 text-red-500 hover:bg-red-500/15',       animate: false },
  offline:   { label: 'Offline',   className: 'bg-slate-400/15 text-slate-400 hover:bg-slate-400/15', animate: false },
  connecting:{ label: 'Connecting',className: 'bg-blue-500/15 text-blue-500 hover:bg-blue-500/15',    animate: true  },
} satisfies Record<McpStatus, { label: string; className: string; animate: boolean }>

function McpStatusBadge({ status }: { status: McpStatus }) {
  const config = (mcpStatusConfig as Record<string, typeof mcpStatusConfig[McpStatus]>)[status]
    ?? { label: status, className: 'bg-slate-400/15 text-slate-400 hover:bg-slate-400/15', animate: false }
  const badge = <Badge variant="secondary" className={config.className}>{config.label}</Badge>
  return config.animate ? <span className="animate-pulse">{badge}</span> : badge
}

export function McpCard({ server }: { server: McpServer }) {
  return (
    <Link href={`/mcp/${server.id}`} className="group block">
      <Card className="bg-card border border-border rounded-lg p-6 hover:border-blue-500/40 transition-colors duration-150 ...">
        {/* nome + McpStatusBadge + contagem de tools */}
      </Card>
    </Link>
  )
}
```

---

### `src/components/mcp/mcp-detail.tsx` (component, request-response)

**Analog:** `src/components/editor/agent-editor-client.tsx` (linhas 44-63) — padrão de hydration guard e redirect

**Padrão de hydration guard + redirect** (linhas 51-63 do analog):
```typescript
const agent = useAgentStore((s) =>
  isCreateMode ? undefined : s.agents.find((a) => a.id === agentId)
)
const hasHydrated = useAgentStore((s) => s._hasHydrated)

// Redirect silencioso se não encontrado após hidratação
useEffect(() => {
  if (isCreateMode) return
  if (!hasHydrated) return
  if (!agent) router.replace('/agents')
}, [isCreateMode, hasHydrated, agent, router])
```

**Implementar como:**
```typescript
'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Skeleton } from '@/components/ui/skeleton'
import { useMcpStore } from '@/stores/use-mcp-store'
import { useAgentStore } from '@/stores/use-agent-store'
import { ToolsTable } from './tools-table'
import { ConnectAgentDialog } from './connect-agent-dialog'

export function McpDetail({ serverId }: { serverId: string }) {
  const router = useRouter()
  const server = useMcpStore((s) => s.servers.find((srv) => srv.id === serverId))
  const hasHydrated = useMcpStore((s) => s._hasHydrated)
  // Para resolver nomes de agentes conectados:
  const agents = useAgentStore((s) => s.agents)

  useEffect(() => {
    if (!hasHydrated) return
    if (!server) router.replace('/mcp')
  }, [hasHydrated, server, router])

  // Loading enquanto hidrata — Pitfall 4
  if (!hasHydrated) return <Skeleton className="h-64 w-full" />
  if (!server) return null  // redirect em andamento

  return (/* header + ToolsTable + lista de agentes conectados */)
}
```

---

### `src/components/mcp/add-server-dialog.tsx` (component, request-response)

**Analog:** `src/components/ui/alert-dialog.tsx` (linhas 1-191) — padrão Base UI com `render` prop

**Padrão de imports Base UI** (linhas 1-8 do analog):
```typescript
"use client"
import * as React from "react"
import { AlertDialog as AlertDialogPrimitive } from "@base-ui/react/alert-dialog"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
```

**Padrão de Close com render prop** (linhas 161-176 do analog — NÃO usar asChild):
```typescript
function AlertDialogCancel({ className, variant = "outline", size = "default", ...props }) {
  return (
    <AlertDialogPrimitive.Close
      data-slot="alert-dialog-cancel"
      className={cn(className)}
      render={<Button variant={variant} size={size} />}   // render prop, não asChild
      {...props}
    />
  )
}
```

**Padrão de overlay com data-open/data-closed** (linhas 33-38 do analog):
```typescript
className={cn(
  "fixed inset-0 isolate z-50 bg-black/10 ...",
  "data-open:animate-in data-open:fade-in-0",
  "data-closed:animate-out data-closed:fade-out-0",  // data-open / data-closed, NÃO data-state
  className
)}
```

**Implementar como:**
```typescript
'use client'
import { useState } from 'react'
import {
  Dialog, DialogTrigger, DialogContent, DialogHeader,
  DialogTitle, DialogFooter, DialogClose,
} from '@/components/ui/dialog'   // instalado via: npx shadcn add dialog
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useMcpStore } from '@/stores/use-mcp-store'

export function AddServerDialog() {
  // Estado do dialog: local useState — NUNCA Zustand (Anti-pattern #1 do RESEARCH.md)
  const [open, setOpen] = useState(false)
  // Estado do formulário: local useState — NUNCA Zustand (Anti-pattern #3)
  const [name, setName] = useState('')
  const [endpoint, setEndpoint] = useState('')
  const [description, setDescription] = useState('')
  const [type, setType] = useState<'http' | 'stdio'>('http')
  const [errors, setErrors] = useState<{ name?: string; endpoint?: string }>({})

  const addServer = useMcpStore((s) => s.addServer)

  function handleSubmit() {
    // Validação inline — campos required: nome e endpoint
    const newErrors: typeof errors = {}
    if (!name.trim()) newErrors.name = 'Name is required'
    if (!endpoint.trim()) newErrors.endpoint = 'Endpoint is required'
    if (Object.keys(newErrors).length > 0) { setErrors(newErrors); return }

    addServer({
      id: crypto.randomUUID(),
      name: name.trim(),
      endpoint: endpoint.trim(),
      description: description.trim() || undefined,
      type,
      status: 'connecting',    // D-08
      tools: [],               // D-08: lista de tools vazia
      connectedAgents: [],
    })
    setOpen(false)
    // reset form...
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>+ Add Server</DialogTrigger>
      <DialogContent>
        {/* form fields */}
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
          <Button onClick={handleSubmit}>Add Server</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
```

---

### `src/components/mcp/connect-agent-dialog.tsx` (component, request-response)

**Analog:** `src/components/ui/alert-dialog.tsx` — mesma API Base UI do AddServerDialog

**Padrão de cross-store read:**
```typescript
'use client'
import { useState } from 'react'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useAgentStore } from '@/stores/use-agent-store'   // leitura para picker
import { useMcpStore } from '@/stores/use-mcp-store'       // escrita connectAgentToServer

export function ConnectAgentDialog({ serverId, connectedAgents }: {
  serverId: string
  connectedAgents: string[]
}) {
  const [open, setOpen] = useState(false)
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null)

  const agents = useAgentStore((s) => s.agents)   // leitura cross-store (unidirecional)
  const connectAgentToServer = useMcpStore((s) => s.connectAgentToServer)

  function handleConnect() {
    if (!selectedAgentId) return
    connectAgentToServer(serverId, selectedAgentId)
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {/* lista de agentes com ScrollArea */}
      {/* agentes já conectados aparecem dimmed: opacity-50 cursor-not-allowed — Pitfall 5 */}
    </Dialog>
  )
}
```

---

### `src/components/mcp/tools-table.tsx` (component, request-response)

**Sem analog direto** — ver seção "No Analog Found".

**Padrão de expansão local (extraído do RESEARCH.md Pattern 2 + TraceStepCard):**
```typescript
'use client'
import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'   // instalado via: npx shadcn add table
import type { McpTool } from '@/types/mcp'

// Estado de expansão: local useState por row — NUNCA Zustand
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
              className={cn('transition-transform duration-150', isOpen && 'rotate-180')}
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

export function ToolsTable({ tools }: { tools: McpTool[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Description</TableHead>
          <TableHead className="text-right">Params</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {tools.map((tool) => <ToolRow key={tool.name} tool={tool} />)}
      </TableBody>
    </Table>
  )
}
```

---

### `src/components/editor/agent-editor-client.tsx` (extensão D-11)

**Analog:** `src/components/editor/agent-editor-client.tsx` (linhas 44-63) — extensão in-place

**Padrão de selector cruzado** — adicionar junto aos outros selectors (após linha 56):
```typescript
// Adicionar após: const hasHydrated = useAgentStore((s) => s._hasHydrated)
const connectedServers = useMcpStore((s) =>
  isCreateMode ? [] : s.servers.filter((srv) => agentId && srv.connectedAgents.includes(agentId))
)
```

**JSX a adicionar** — após o campo Status, antes do `PanelResizeHandle`:
```typescript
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
          <Link href={`/mcp/${srv.id}`} className="text-xs text-primary hover:underline ml-auto">
            View details
          </Link>
        </li>
      ))}
    </ul>
  )}
</div>
```

**Import a adicionar no topo:**
```typescript
import { useMcpStore } from '@/stores/use-mcp-store'
// McpStatusBadge: extrair de mcp-card.tsx para componente compartilhado ou definir inline
```

---

## Shared Patterns

### Hydration Guard + Redirect
**Fonte:** `src/components/editor/agent-editor-client.tsx` linhas 56-63
**Aplicar em:** `mcp-detail.tsx` (obrigatório — Pitfall 4)
```typescript
const hasHydrated = useStore((s) => s._hasHydrated)

useEffect(() => {
  if (!hasHydrated) return
  if (!entity) router.replace('/lista')
}, [hasHydrated, entity, router])

if (!hasHydrated) return <Skeleton className="h-64 w-full" />
if (!entity) return null
```

### StatusConfig Map com satisfies
**Fonte:** `src/components/dashboard/agent-card.tsx` linhas 9-22
**Aplicar em:** `mcp-card.tsx`, `agent-editor-client.tsx` (McpStatusBadge inline)
```typescript
const statusConfig = {
  connected: { label: 'Connected', className: '...' },
  // ...
} satisfies Record<McpStatus, { label: string; className: string }>

// Runtime guard para valores desconhecidos de localStorage:
const config =
  (statusConfig as Record<string, ...>)[status] ?? { label: status, className: '...' }
```

### Estado Local para Dialog/Form — nunca Zustand
**Fonte:** Padrão documentado em `src/components/editor/agent-editor-client.tsx` linhas 69-76
**Aplicar em:** `add-server-dialog.tsx`, `connect-agent-dialog.tsx`
```typescript
// CORRETO: local useState
const [open, setOpen] = useState(false)
const [name, setName] = useState('')

// ERRADO: não fazer
// const dialogOpen = useMcpStore((s) => s.addDialogOpen)
```

### Base UI render prop (não asChild)
**Fonte:** `src/components/ui/alert-dialog.tsx` linhas 154-158
**Aplicar em:** `add-server-dialog.tsx`, `connect-agent-dialog.tsx` — para botões dentro de Dialog.Close
```typescript
// CORRETO (Base UI base-nova):
render={<Button variant="outline" />}

// ERRADO (Radix pattern — não funciona no base-nova):
asChild
```

### Grid de Cards Responsivo
**Fonte:** `src/components/agents/agents-list.tsx` linha 116
**Aplicar em:** `mcp-catalog.tsx`
```typescript
<div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
```

### Empty State — dois casos
**Fonte:** `src/components/agents/agents-list.tsx` linhas 96-113
**Aplicar em:** `mcp-catalog.tsx`
```typescript
// Caso 1: sem dados no store
{servers.length === 0 && (
  <div className="flex flex-col items-center justify-center py-24 text-center">
    <h2 className="text-lg font-semibold text-foreground mb-2">No MCP servers yet</h2>
    ...
  </div>
)}

// Caso 2: busca sem resultado
{servers.length > 0 && filtered.length === 0 && (
  <div className="flex flex-col items-center justify-center py-24 text-center">
    <h2>No servers match your search</h2>
  </div>
)}
```

---

## No Analog Found

| Arquivo | Role | Data Flow | Motivo |
|---------|------|-----------|--------|
| `src/components/mcp/tools-table.tsx` | component | request-response | Nenhuma tabela expansível existe no projeto. Padrão de expansão por row via `useState` extraído do `TraceStepCard` da Phase 3 (documentado no RESEARCH.md Pattern 2). Usar shadcn `Table` após `npx shadcn add table`. |

---

## Notas de Execução

### Pré-condições (Wave 0 / Plan 1)
1. `npx shadcn add dialog` — confirmar que `src/components/ui/dialog.tsx` importa de `@base-ui/react/dialog` (Assumption A1)
2. `npx shadcn add table` — confirmar geração de `src/components/ui/table.tsx`
3. Criar `src/types/mcp.ts` antes dos outros arquivos (dependência de todos)
4. Substituir `src/stores/use-mcp-store.ts` stub antes de qualquer componente

### Ordem de dependências
```
src/types/mcp.ts
  └── src/lib/mock/mcp-servers.ts
  └── src/stores/use-mcp-store.ts
        └── src/components/dashboard/mock-data-bootstrap.tsx (extensão)
        └── src/components/mcp/mcp-card.tsx
              └── src/components/mcp/mcp-catalog.tsx
                    └── src/app/(platform)/mcp/page.tsx
        └── src/components/mcp/tools-table.tsx
        └── src/components/mcp/add-server-dialog.tsx
        └── src/components/mcp/connect-agent-dialog.tsx
              └── src/components/mcp/mcp-detail.tsx
                    └── src/app/(platform)/mcp/[id]/page.tsx
        └── src/components/editor/agent-editor-client.tsx (extensão)
```

---

## Metadata

**Escopo de busca de análogos:** `src/stores/`, `src/components/`, `src/types/`, `src/lib/mock/`, `src/app/(platform)/`
**Arquivos lidos:** 10
**Data de extração de padrões:** 2026-07-20
