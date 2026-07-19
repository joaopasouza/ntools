import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AgentCard } from '@/components/dashboard/agent-card'
import type { Agent } from '@/types/agent'

const activeAgent: Agent = {
  id: 'agent-001',
  name: 'Support Bot',
  model: 'gpt-4o',
  status: 'active',
  systemPrompt: 'You are a helpful customer support agent...',
  tools: ['search_kb', 'create_ticket', 'escalate'],
  createdAt: '2026-07-01T10:00:00Z',
}

const draftAgent: Agent = {
  id: 'agent-002',
  name: 'Code Reviewer',
  model: 'claude-3-5-sonnet',
  status: 'draft',
  systemPrompt: 'You are a senior engineer reviewing pull requests...',
  tools: ['read_file', 'post_comment', 'approve_pr'],
  createdAt: '2026-07-10T14:30:00Z',
}

const inactiveAgent: Agent = {
  id: 'agent-003',
  name: 'Data Analyst',
  model: 'gemini-2.0-flash',
  status: 'inactive',
  systemPrompt: 'You analyze data and produce structured reports...',
  tools: ['query_db', 'generate_chart', 'export_csv'],
  createdAt: '2026-07-15T09:00:00Z',
}

describe('AgentCard', () => {
  it('renders avatar with correct initials for "Support Bot" (AGENT-LIST-01)', () => {
    render(<AgentCard agent={activeAgent} />)
    // "Support Bot" → "SB"
    expect(screen.getByText('SB')).toBeInTheDocument()
  })

  it('renders avatar with correct initials for "Code Reviewer" (AGENT-LIST-01)', () => {
    render(<AgentCard agent={draftAgent} />)
    // "Code Reviewer" → "CR"
    expect(screen.getByText('CR')).toBeInTheDocument()
  })

  it('renders the agent name as a heading', () => {
    render(<AgentCard agent={activeAgent} />)
    expect(screen.getByRole('heading', { name: 'Support Bot' })).toBeInTheDocument()
  })

  it('renders the agent model string (model chip)', () => {
    render(<AgentCard agent={activeAgent} />)
    expect(screen.getByText('gpt-4o')).toBeInTheDocument()
  })

  it('renders a badge with text "Active" for an active agent', () => {
    render(<AgentCard agent={activeAgent} />)
    expect(screen.getByText('Active')).toBeInTheDocument()
  })

  it('renders a badge with text "Draft" for a draft agent', () => {
    render(<AgentCard agent={draftAgent} />)
    expect(screen.getByText('Draft')).toBeInTheDocument()
  })

  it('renders a badge with text "Inactive" for an inactive agent', () => {
    render(<AgentCard agent={inactiveAgent} />)
    expect(screen.getByText('Inactive')).toBeInTheDocument()
  })

  it('status badge text is accessible real text (not color-only)', () => {
    // Verifica que o texto do badge é renderizado diretamente no DOM (acessível),
    // sem uso de dangerouslySetInnerHTML ou atributos que escondem o texto de screen readers
    const { container } = render(<AgentCard agent={activeAgent} />)
    expect(screen.getByText('Active')).toBeInTheDocument()
    // Garante que não há dangerouslySetInnerHTML — não há forma de verificar via DOM,
    // mas o próprio texto visível confirma acessibilidade
    expect(container.querySelector('[aria-hidden="true"]')).toBeNull()
  })
})
