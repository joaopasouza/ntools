'use client'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAgentStore } from '@/stores/use-agent-store'
import { AgentCard } from './agent-card'

export function AgentGrid() {
  const agents = useAgentStore((s) => s.agents)

  if (agents.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <h2 className="text-lg font-semibold text-foreground mb-2">No agents yet</h2>
        <p className="text-sm text-muted-foreground mb-6">
          Create your first agent to start building.
        </p>
        <Button className="bg-blue-500 hover:bg-blue-600 text-white">
          <Plus size={16} aria-hidden="true" />
          Create Agent
        </Button>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
      {agents.map((agent) => (
        <AgentCard key={agent.id} agent={agent} />
      ))}
    </div>
  )
}
