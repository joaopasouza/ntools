import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { AgentGrid } from '@/components/dashboard/agent-grid'
import { mockAgents } from '@/lib/mock/agents'
import { useAgentStore } from '@/stores/use-agent-store'

describe('AgentGrid', () => {
  beforeEach(() => {
    // Reseta o store para garantir independência entre testes
    useAgentStore.setState({ agents: [] })
  })

  it('com store populado por mockAgents, renderiza um card por agente (3 cards) com o nome de cada agente', () => {
    useAgentStore.setState({ agents: mockAgents })
    render(<AgentGrid />)
    expect(screen.getByText('Support Bot')).toBeInTheDocument()
    expect(screen.getByText('Code Reviewer')).toBeInTheDocument()
    expect(screen.getByText('Data Analyst')).toBeInTheDocument()
  })

  it('com store vazio, renderiza o empty state com heading "No agents yet"', () => {
    render(<AgentGrid />)
    expect(screen.getByRole('heading', { name: 'No agents yet' })).toBeInTheDocument()
  })

  it('com store vazio, renderiza o body do empty state', () => {
    render(<AgentGrid />)
    expect(
      screen.getByText('Create your first agent to start building.')
    ).toBeInTheDocument()
  })
})
