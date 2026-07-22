'use client'

import { Badge } from '@/components/ui/badge'
import type { McpStatus } from '@/types/mcp'

export const mcpStatusConfig = {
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
    animate: true,
  },
} satisfies Record<McpStatus, { label: string; className: string; animate: boolean }>

interface McpStatusBadgeProps {
  status: McpStatus
}

export function McpStatusBadge({ status }: McpStatusBadgeProps) {
  // Runtime guard: persisted localStorage pode conter status desconhecido após renomeação
  const config =
    (mcpStatusConfig as Record<string, { label: string; className: string; animate: boolean }>)[status] ?? {
      label: status,
      className: 'bg-slate-400/15 text-slate-400 hover:bg-slate-400/15',
      animate: false,
    }

  const badge = (
    <Badge variant="secondary" className={config.className}>
      {config.label}
    </Badge>
  )

  if (config.animate) {
    return <span className="animate-pulse">{badge}</span>
  }

  return badge
}
