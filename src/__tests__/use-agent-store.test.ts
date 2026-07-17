import { describe, it, expect, beforeEach } from 'vitest'
import { useAgentStore } from '@/stores/use-agent-store'
import { mockAgents } from '@/lib/mock'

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
    // The persist middleware stores the name in the store options;
    // we verify it indirectly via the store's _hasHydrated key or
    // by checking the partializedStore options exposed via getInitialState.
    // Most reliably: the persist name is enforced by the source file pattern check.
    // Here we validate the runtime name via the store's internal persist API.
    const storeName = (
      useAgentStore as unknown as { persist: { name: string } }
    ).persist?.name
    expect(storeName).toBe('ntools-agent-store')
  })
})
