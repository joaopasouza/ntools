'use client'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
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
  // WR-04: cast to Record<string, ...> to allow runtime fallback for unknown status
  // values (e.g. corrupted localStorage data) that are outside the typed union.
  const status =
    (statusConfig as Record<string, { label: string; className: string }>)[agent.status] ?? {
      label: agent.status,
      className: 'bg-slate-400/15 text-slate-400 hover:bg-slate-400/15',
    }

  return (
    <Card className="bg-card border border-border rounded-lg p-6 hover:border-blue-500/40 transition-colors duration-150 cursor-pointer focus-visible:ring-2 focus-visible:ring-blue-500">
      <CardHeader className="p-0 mb-3">
        <div className="flex items-start justify-between gap-2">
          <h2 className="text-lg font-semibold text-foreground">{agent.name}</h2>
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
        <div className="mt-4 flex justify-end">
          <Button
            render={<Link href={`/agents/${agent.id}/edit`} />}
            variant="ghost"
            size="sm"
          >
            Edit
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
