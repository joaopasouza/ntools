// src/stores/use-guardrails-store.ts — NO "use client" (módulo, não componente)
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Guardrail } from '@/types/guardrail'
import { mockGuardrails } from '@/lib/mock/guardrails'

interface GuardrailsState {
  guardrails: Guardrail[]
  connectAgentToGuardrail: (guardrailId: string, agentId: string) => void
  disconnectAgentFromGuardrail: (guardrailId: string, agentId: string) => void
  _hasHydrated: boolean
  setHasHydrated: (v: boolean) => void
}

export const useGuardrailsStore = create<GuardrailsState>()(
  persist(
    (set) => ({
      guardrails: mockGuardrails,
      connectAgentToGuardrail: (guardrailId, agentId) =>
        set((state) => ({
          guardrails: state.guardrails.map((g) =>
            g.id === guardrailId && !g.connectedAgents.includes(agentId)
              ? { ...g, connectedAgents: [...g.connectedAgents, agentId] }
              : g
          ),
        })),
      disconnectAgentFromGuardrail: (guardrailId, agentId) =>
        set((state) => ({
          guardrails: state.guardrails.map((g) =>
            g.id === guardrailId
              ? { ...g, connectedAgents: g.connectedAgents.filter((id) => id !== agentId) }
              : g
          ),
        })),
      _hasHydrated: false,
      setHasHydrated: (v) => set({ _hasHydrated: v }),
    }),
    {
      name: 'guardrails-store',
      partialize: (state) => ({ guardrails: state.guardrails }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true)
      },
    }
  )
)
