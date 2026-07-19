'use client'
// src/components/agents/agents-list.tsx
// Client component that renders the /agents page list.
//
// Responsibilities:
// - Lists all agents from the Zustand store using AgentCard (D-05)
// - "New Agent" button: navega para /agents/new (modo criação — sem draft fantasma no store)
// - Empty state with UI-SPEC copy when the store has no agents
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { useAgentStore } from '@/stores/use-agent-store'
import { AgentCard } from '@/components/dashboard/agent-card'

export function AgentsList() {
  const router = useRouter()
  const agents = useAgentStore((s) => s.agents)

  function handleNewAgent() {
    router.push('/agents/new')
  }

  return (
    <div>
      {/* Page header: title + primary New Agent action */}
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-semibold text-foreground">Agents</h1>
        {/* UI-SPEC: accent reserved use #4 — "+ New Agent" primary button */}
        <Button onClick={handleNewAgent}>+ New Agent</Button>
      </div>

      {agents.length === 0 ? (
        /* Empty state — UI-SPEC copy exact */
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <h2 className="text-lg font-semibold text-foreground mb-2">No agents yet</h2>
          <p className="text-sm text-muted-foreground mb-6">
            Create your first agent to get started.
          </p>
          <Button onClick={handleNewAgent}>+ New Agent</Button>
        </div>
      ) : (
        /* Agent grid — same responsive layout as agent-grid.tsx */
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {agents.map((agent) => (
            <AgentCard key={agent.id} agent={agent} />
          ))}
        </div>
      )}
    </div>
  )
}
