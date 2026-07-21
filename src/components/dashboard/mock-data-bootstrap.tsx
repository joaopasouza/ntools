'use client'
import { useEffect } from 'react'
import { mockAgents } from '@/lib/mock/agents'
import { mockMcpServers } from '@/lib/mock/mcp-servers'
import { useAgentStore } from '@/stores/use-agent-store'
import { useMcpStore } from '@/stores/use-mcp-store'

export function MockDataBootstrap() {
  const setAgents = useAgentStore((s) => s.setAgents)
  const agents = useAgentStore((s) => s.agents)

  const setServers = useMcpStore((s) => s.setServers)
  const servers = useMcpStore((s) => s.servers)

  useEffect(() => {
    // Apenas semeia se o store estiver vazio (preserva estado persistido no reload)
    if (agents.length === 0) {
      setAgents(mockAgents)
    }
  }, [agents.length, setAgents])

  useEffect(() => {
    // Apenas semeia se o store estiver vazio (preserva estado persistido no reload)
    if (servers.length === 0) {
      setServers(mockMcpServers)
    }
  }, [servers.length, setServers])

  return null
}
