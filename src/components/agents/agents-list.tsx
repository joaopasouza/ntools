'use client'
// src/components/agents/agents-list.tsx
// Client component that renders the /agents page list.
//
// Responsibilities:
// - Lists filtered agents from the Zustand store using AgentCard (D-05)
// - Search input: filtra por nome em tempo real, case-insensitive (AGENT-LIST-02)
// - Filters popover: checkboxes Active/Draft/Inactive (AGENT-LIST-03)
// - "New Agent" button: navega para /agents/new (modo criação — sem draft fantasma no store)
// - Empty state original quando agents.length === 0 (sem toolbar)
// - Empty state filtrado "No agents match your filters" quando filteredAgents.length === 0
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button, buttonVariants } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { AgentCard } from '@/components/dashboard/agent-card'
import { filterAgents } from '@/lib/utils/agent-avatar'
import { useAgentStore } from '@/stores/use-agent-store'
import type { AgentStatus } from '@/types/agent'

const STATUS_OPTIONS: { label: string; value: AgentStatus }[] = [
  { label: 'Active', value: 'active' },
  { label: 'Draft', value: 'draft' },
  { label: 'Inactive', value: 'inactive' },
]

export function AgentsList() {
  const router = useRouter()
  const agents = useAgentStore((s) => s.agents)

  const [search, setSearch] = useState('')
  const [selectedStatuses, setSelectedStatuses] = useState<AgentStatus[]>([])

  const filteredAgents = filterAgents(agents, search, selectedStatuses)
  const activeFilterCount = selectedStatuses.length

  function handleNewAgent() {
    router.push('/agents/new')
  }

  function toggleStatus(status: AgentStatus) {
    setSelectedStatuses((prev) =>
      prev.includes(status) ? prev.filter((s) => s !== status) : [...prev, status]
    )
  }

  return (
    <div>
      {/* Page header: title + primary New Agent action */}
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-semibold text-foreground">Agents</h1>
        {/* UI-SPEC: accent reserved use #4 — "+ New Agent" primary button */}
        <Button onClick={handleNewAgent}>+ New Agent</Button>
      </div>

      {/* Toolbar: busca + filtros — visível apenas quando há agentes */}
      {agents.length > 0 && (
        <div className="flex items-center gap-3 mb-6">
          <Input
            placeholder="Search agents..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-xs"
          />
          <Popover>
            <PopoverTrigger className={buttonVariants({ variant: 'outline', size: 'sm' })}>
              {activeFilterCount > 0 ? `Filters · ${activeFilterCount}` : 'Filters'}
            </PopoverTrigger>
            <PopoverContent align="start">
              <div className="space-y-2">
                {STATUS_OPTIONS.map((option) => (
                  <div key={option.value} className="flex items-center gap-2">
                    <Checkbox
                      id={`filter-${option.value}`}
                      checked={selectedStatuses.includes(option.value)}
                      onCheckedChange={() => toggleStatus(option.value)}
                      aria-label={option.label}
                    />
                    <span
                      className="text-sm cursor-pointer"
                      onClick={() => toggleStatus(option.value)}
                    >
                      {option.label}
                    </span>
                  </div>
                ))}
              </div>
            </PopoverContent>
          </Popover>
        </div>
      )}

      {agents.length === 0 ? (
        /* Empty state — UI-SPEC copy exact */
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <h2 className="text-lg font-semibold text-foreground mb-2">No agents yet</h2>
          <p className="text-sm text-muted-foreground mb-6">
            Create your first agent to get started.
          </p>
          <Button onClick={handleNewAgent}>+ New Agent</Button>
        </div>
      ) : filteredAgents.length === 0 ? (
        /* Empty state filtrado */
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <h2 className="text-lg font-semibold text-foreground mb-2">
            No agents match your filters
          </h2>
          <p className="text-sm text-muted-foreground">
            Try adjusting your search or filter criteria.
          </p>
        </div>
      ) : (
        /* Agent grid — same responsive layout as agent-grid.tsx */
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {filteredAgents.map((agent) => (
            <AgentCard key={agent.id} agent={agent} />
          ))}
        </div>
      )}
    </div>
  )
}
