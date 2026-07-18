'use client'
// src/components/agents/agents-list.tsx
// Client component that renders the /agents page list.
//
// Responsibilities:
// - Lists all agents from the Zustand store using AgentCard (D-05)
// - "New Agent" button: creates a draft via createDraftAgent + addAgent,
//   then navigates to /agents/[id]/edit (D-06)
// - Empty state with UI-SPEC copy when the store has no agents
// - crypto.randomUUID() for collision-resistant IDs (T-02-05)
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { createDraftAgent } from '@/lib/mock/agent-template'
import { useAgentStore } from '@/stores/use-agent-store'
import { AgentCard } from '@/components/dashboard/agent-card'

export function AgentsList() {
  const router = useRouter()
  const agents = useAgentStore((s) => s.agents)
  const addAgent = useAgentStore((s) => s.addAgent)

  function handleNewAgent() {
    // T-02-05: crypto.randomUUID() — collision-resistant, native browser API
    const id = crypto.randomUUID()
    // D-06: add draft to store first, then navigate to its editor
    addAgent(createDraftAgent(id))
    router.push(`/agents/${id}/edit`)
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
