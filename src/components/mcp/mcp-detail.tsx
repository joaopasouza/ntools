'use client'
// src/components/mcp/mcp-detail.tsx
// Página de detalhe do servidor MCP: três seções (D-05).
// Hydration guard: Skeleton durante hidratação; redirect para /mcp se id inválido (Pitfall 4/6).
import { useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ChevronLeft } from 'lucide-react'
import { AvatarSquare } from '@/components/ui/avatar-square'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { ConnectAgentDialog } from '@/components/mcp/connect-agent-dialog'
import { McpStatusBadge } from '@/components/mcp/mcp-status-badge'
import { ToolsTable } from '@/components/mcp/tools-table'
import { useAgentStore } from '@/stores/use-agent-store'
import { useMcpStore } from '@/stores/use-mcp-store'

interface McpDetailProps {
  serverId: string
}

export function McpDetail({ serverId }: McpDetailProps) {
  const router = useRouter()
  const server = useMcpStore((s) => s.servers.find((srv) => srv.id === serverId))
  const hasHydrated = useMcpStore((s) => s._hasHydrated)
  const agents = useAgentStore((s) => s.agents)

  // Redirect silencioso para /mcp quando servidor não encontrado após hidratação (Pitfall 6)
  useEffect(() => {
    if (!hasHydrated) return
    if (!server) router.replace('/mcp')
  }, [hasHydrated, server, router])

  // Skeleton durante hidratação (Pitfall 4 — evita flash de "not found")
  if (!hasHydrated) {
    return (
      <div className="px-8 py-8">
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }

  // Aguarda redirect se servidor não encontrado
  if (!server) return null

  return (
    <div className="px-8 py-8">
      {/* Header: back nav + nome + status badge */}
      <div className="flex items-center gap-3 mb-8">
        <Link
          href="/mcp"
          className="inline-flex items-center text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Back to MCP Servers"
        >
          <ChevronLeft size={20} />
        </Link>
        <h1 className="text-2xl font-semibold text-foreground">{server.name}</h1>
        <McpStatusBadge status={server.status} />
      </div>

      {/* Seção 1: Server Info */}
      <Separator className="my-6" />
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1">
          <span className="text-xs text-muted-foreground uppercase tracking-wide">Endpoint</span>
          <span className="font-mono text-sm">{server.endpoint}</span>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-xs text-muted-foreground uppercase tracking-wide">Type</span>
          <Badge variant="secondary" className="w-fit text-xs">
            {server.type.toUpperCase()}
          </Badge>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-xs text-muted-foreground uppercase tracking-wide">Status</span>
          <McpStatusBadge status={server.status} />
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-xs text-muted-foreground uppercase tracking-wide">Tools</span>
          <span className="text-sm">{server.tools.length} tools</span>
        </div>
      </div>

      {/* Seção 2: Tools */}
      <Separator className="my-6" />
      <h2 className="text-lg font-semibold mb-4">Tools</h2>
      <ToolsTable tools={server.tools} />

      {/* Seção 3: Connected Agents */}
      <Separator className="my-6" />
      <h2 className="text-lg font-semibold mb-4">Connected Agents</h2>

      {server.connectedAgents.length === 0 ? (
        <p className="text-sm text-muted-foreground mb-4">No agents connected</p>
      ) : (
        <ul className="flex flex-col gap-2 mb-4">
          {server.connectedAgents.map((agentId) => {
            const agent = agents.find((a) => a.id === agentId)
            if (!agent) return null
            return (
              <li key={agentId} className="flex items-center gap-3">
                <AvatarSquare name={agent.name} id={agent.id} className="size-7" />
                <span className="text-sm font-medium">{agent.name}</span>
              </li>
            )
          })}
        </ul>
      )}

      <ConnectAgentDialog
        serverId={server.id}
        connectedAgents={server.connectedAgents}
      />
    </div>
  )
}
