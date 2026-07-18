import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AgentsList } from '@/components/agents/agents-list'
import { useAgentStore } from '@/stores/use-agent-store'
import type { Agent } from '@/types/agent'

// Mock next/navigation — AgentsList uses useRouter for navigation after new-agent creation.
// Returns a push spy so jsdom can render without a real router.
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
}))

const testAgent: Agent = {
  id: 'test-agent-001',
  name: 'Test Agent',
  model: 'gpt-4o',
  status: 'active',
  systemPrompt: 'You are a test agent.',
  tools: [],
  createdAt: '2026-07-01T10:00:00Z',
}

describe('AgentsList', () => {
  beforeEach(() => {
    // Reset store between tests to prevent state leakage
    useAgentStore.setState({ agents: [] })
  })

  it('renders an Edit link pointing to /agents/{id}/edit for each agent (D-05)', () => {
    useAgentStore.setState({ agents: [testAgent] })
    render(<AgentsList />)
    const editLink = screen.getByRole('link', { name: 'Edit' })
    expect(editLink).toHaveAttribute('href', `/agents/${testAgent.id}/edit`)
  })

  it('renders "No agents yet" heading when store is empty (empty state)', () => {
    render(<AgentsList />)
    expect(screen.getByRole('heading', { name: 'No agents yet' })).toBeInTheDocument()
  })

  it('renders UI-SPEC empty state body copy when store is empty', () => {
    render(<AgentsList />)
    expect(
      screen.getByText('Create your first agent to get started.')
    ).toBeInTheDocument()
  })
})
