// src/stores/use-mcp-store.ts — NO "use client" (módulo, não componente)
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { McpServer } from '@/types/mcp'

interface McpState {
  servers: McpServer[]
  setServers: (servers: McpServer[]) => void
  addServer: (server: McpServer) => void
  connectAgentToServer: (serverId: string, agentId: string) => void
  disconnectAgentFromServer: (serverId: string, agentId: string) => void
  _hasHydrated: boolean
  setHasHydrated: (v: boolean) => void
}

export const useMcpStore = create<McpState>()(
  persist(
    (set) => ({
      servers: [],
      setServers: (servers) => set({ servers }),
      addServer: (server) =>
        set((state) => ({
          servers: [...state.servers, server],
        })),
      connectAgentToServer: (serverId, agentId) =>
        set((state) => ({
          servers: state.servers.map((s) =>
            s.id === serverId && !s.connectedAgents.includes(agentId)
              ? { ...s, connectedAgents: [...s.connectedAgents, agentId] }
              : s
          ),
        })),
      disconnectAgentFromServer: (serverId, agentId) =>
        set((state) => ({
          servers: state.servers.map((s) =>
            s.id === serverId
              ? { ...s, connectedAgents: s.connectedAgents.filter((id) => id !== agentId) }
              : s
          ),
        })),
      _hasHydrated: false,
      setHasHydrated: (v) => set({ _hasHydrated: v }),
    }),
    {
      name: 'ntools-mcp-store',
      partialize: (state) => ({ servers: state.servers }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true)
      },
    }
  )
)
