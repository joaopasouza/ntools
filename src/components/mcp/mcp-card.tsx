'use client'
// src/components/mcp/mcp-card.tsx
// Card de servidor MCP: nome + badge de status + contagem de tools, wrapped em Link para /mcp/[id].
// UI-SPEC Pattern 1: name + badge apenas (sem AvatarSquare).
import Link from 'next/link'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { McpStatusBadge } from '@/components/mcp/mcp-status-badge'
import type { McpServer } from '@/types/mcp'

interface McpCardProps {
  server: McpServer
}

export function McpCard({ server }: McpCardProps) {
  return (
    <Link href={`/mcp/${server.id}`} className="group block">
      <Card className="bg-card border border-border rounded-lg p-6 hover:border-blue-500/40 transition-colors duration-150 group-focus-visible:ring-2 group-focus-visible:ring-blue-500">
        <CardHeader className="p-0 mb-3">
          <div className="flex items-start justify-between gap-2">
            <h2 className="text-lg font-semibold text-foreground">{server.name}</h2>
            <McpStatusBadge status={server.status} />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <p className="text-xs text-muted-foreground mb-2">
            {server.tools.length} tools
          </p>
          {server.description && (
            <p className="text-sm text-muted-foreground line-clamp-2">
              {server.description}
            </p>
          )}
        </CardContent>
      </Card>
    </Link>
  )
}
