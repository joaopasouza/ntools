import { beforeEach, describe, expect, it } from 'vitest'
import { mockAgents } from '@/lib/mock'
import { useAgentStore } from '@/stores/use-agent-store'

describe('useAgentStore', () => {
  beforeEach(() => {
    useAgentStore.setState({ agents: [], selectedAgentId: null })
  })

  it('initial agents is an empty array', () => {
    const state = useAgentStore.getState()
    expect(state.agents).toEqual([])
  })

  it('initial selectedAgentId is null', () => {
    const state = useAgentStore.getState()
    expect(state.selectedAgentId).toBeNull()
  })

  it('setAgents populates the agents array', () => {
    useAgentStore.getState().setAgents(mockAgents)
    const { agents } = useAgentStore.getState()
    expect(agents).toEqual(mockAgents)
    expect(agents.length).toBe(mockAgents.length)
  })

  it('setSelectedAgentId updates selectedAgentId', () => {
    useAgentStore.getState().setSelectedAgentId('agent-001')
    const { selectedAgentId } = useAgentStore.getState()
    expect(selectedAgentId).toBe('agent-001')
  })

  it('persist store name is ntools-agent-store', () => {
    // Zustand persist grava no localStorage usando o nome configurado como chave.
    // Após qualquer mutação de estado, a chave 'ntools-agent-store' deve existir.
    useAgentStore.getState().setAgents(mockAgents)
    const persisted = localStorage.getItem('ntools-agent-store')
    expect(persisted).not.toBeNull()
    const parsed = JSON.parse(persisted as string)
    expect(parsed?.version).toBeGreaterThanOrEqual(0)
  })
})
