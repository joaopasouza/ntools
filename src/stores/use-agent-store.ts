// src/stores/use-agent-store.ts — NO "use client" (module, not component)
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Agent } from '@/types/agent'

interface AgentState {
  agents: Agent[]
  setAgents: (agents: Agent[]) => void
  selectedAgentId: string | null
  setSelectedAgentId: (id: string | null) => void
  updateAgent: (id: string, updates: Partial<Agent>) => void
  addAgent: (agent: Agent) => void
}

export const useAgentStore = create<AgentState>()(
  persist(
    (set) => ({
      agents: [],
      setAgents: (agents) => set({ agents }),
      selectedAgentId: null,
      setSelectedAgentId: (id) => set({ selectedAgentId: id }),
      updateAgent: (id, updates) =>
        set((state) => ({
          agents: state.agents.map((a) =>
            a.id === id ? { ...a, ...updates } : a
          ),
        })),
      addAgent: (agent) =>
        set((state) => ({
          agents: [...state.agents, agent],
        })),
    }),
    { name: 'ntools-agent-store' }
  )
)
