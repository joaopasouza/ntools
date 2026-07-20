import { beforeEach, describe, expect, it } from 'vitest'
import { mockAgents } from '@/lib/mock'
import { MOCK_AGENT_IDS } from '@/lib/mock/agents'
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
    useAgentStore.getState().setSelectedAgentId(MOCK_AGENT_IDS.SUPPORT_BOT)
    const { selectedAgentId } = useAgentStore.getState()
    expect(selectedAgentId).toBe(MOCK_AGENT_IDS.SUPPORT_BOT)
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

  it('updateAgent updates a specific agent name and status by id', () => {
    useAgentStore.getState().setAgents(mockAgents)
    useAgentStore.getState().updateAgent(MOCK_AGENT_IDS.SUPPORT_BOT, { name: 'Updated Bot', status: 'active' })
    const { agents } = useAgentStore.getState()
    const updated = agents.find((a) => a.id === MOCK_AGENT_IDS.SUPPORT_BOT)
    expect(updated?.name).toBe('Updated Bot')
    expect(updated?.status).toBe('active')
  })

  it('updateAgent does not affect other agents', () => {
    useAgentStore.getState().setAgents(mockAgents)
    useAgentStore.getState().updateAgent(MOCK_AGENT_IDS.SUPPORT_BOT, { name: 'Changed' })
    const { agents } = useAgentStore.getState()
    expect(agents.find((a) => a.id === MOCK_AGENT_IDS.CODE_REVIEWER)?.name).toBe('Code Reviewer')
    expect(agents.find((a) => a.id === MOCK_AGENT_IDS.DATA_ANALYST)?.name).toBe('Data Analyst')
  })

  it('addAgent appends a new agent and increases length by 1', () => {
    useAgentStore.getState().setAgents(mockAgents)
    const newAgent = {
      id: 'agent-new',
      name: 'New Agent',
      model: 'gpt-4o',
      status: 'draft' as const,
      systemPrompt: 'You are a helpful assistant.',
      tools: [],
      createdAt: new Date().toISOString(),
    }
    useAgentStore.getState().addAgent(newAgent)
    const { agents } = useAgentStore.getState()
    expect(agents.length).toBe(mockAgents.length + 1)
    expect(agents[agents.length - 1].id).toBe('agent-new')
  })
})
