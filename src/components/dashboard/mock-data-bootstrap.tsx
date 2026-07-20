'use client'
import { useEffect } from 'react'
import { mockAgents } from '@/lib/mock/agents'
import { useAgentStore } from '@/stores/use-agent-store'

export function MockDataBootstrap() {
  const setAgents = useAgentStore((s) => s.setAgents)
  const agents = useAgentStore((s) => s.agents)

  useEffect(() => {
    // Apenas semeia se o store estiver vazio (preserva estado persistido no reload)
    if (agents.length === 0) {
      setAgents(mockAgents)
    }
  }, [agents.length, setAgents])

  return null
}
