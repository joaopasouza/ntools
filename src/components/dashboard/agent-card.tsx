'use client'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { AvatarSquare } from '@/components/ui/avatar-square'
import type { Agent } from '@/types/agent'

const statusConfig = {
  active: {
    label: 'Active',
    className: 'bg-green-500/15 text-green-500 hover:bg-green-500/15',
  },
  draft: {
    label: 'Draft',
    className: 'bg-slate-400/15 text-slate-400 hover:bg-slate-400/15',
  },
  inactive: {
    label: 'Inactive',
    className: 'bg-amber-500/15 text-amber-500 hover:bg-amber-500/15',
  },
} satisfies Record<Agent['status'], { label: string; className: string }>

interface AgentCardProps {
  agent: Agent
}

export function AgentCard({ agent }: AgentCardProps) {
  // Runtime guard: typed union satisfies statusConfig, but persisted localStorage
  // may contain unknown values after a status rename.
  const status =
    (statusConfig as Record<string, { label: string; className: string }>)[agent.status] ?? {
      label: agent.status,
      className: 'bg-slate-400/15 text-slate-400 hover:bg-slate-400/15',
    }

  return (
    <Link href={`/agents/edit?id=${agent.id}`} className="group block">
      <Card className="bg-card border border-border rounded-lg p-6 hover:border-blue-500/40 transition-colors duration-150 group-focus-visible:ring-2 group-focus-visible:ring-blue-500">
        <CardHeader className="p-0 mb-3">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-3">
              <AvatarSquare name={agent.name} id={agent.id} />
              <h2 className="text-lg font-semibold text-foreground">{agent.name}</h2>
            </div>
            <Badge className={status.className} variant="secondary">
              {status.label}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Badge variant="secondary" className="text-xs font-semibold mb-3">
            {agent.model}
          </Badge>
          <p className="text-sm text-muted-foreground line-clamp-2">{agent.systemPrompt}</p>
        </CardContent>
      </Card>
    </Link>
  )
}
