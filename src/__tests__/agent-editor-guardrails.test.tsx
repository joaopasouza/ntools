import { render, screen } from '@testing-library/react'
import React from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useAgentStore } from '@/stores/use-agent-store'
import { useMcpStore } from '@/stores/use-mcp-store'
import { useGuardrailsStore } from '@/stores/use-guardrails-store'
import AgentEditorClient from '@/components/editor/agent-editor-client'
import type { Agent } from '@/types/agent'
import type { Guardrail } from '@/types/guardrail'

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}))

vi.mock('sonner', () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}))

vi.mock('@/components/mcp/connect-server-dialog', () => ({
  ConnectServerDialog: () => <button type="button">Connect Server</button>,
}))

vi.mock('@/components/guardrails/connect-guardrail-dialog', () => ({
  ConnectGuardrailDialog: () => <button type="button">Add Guardrail</button>,
}))

vi.mock('@/components/editor/markdown-editor', () => ({
  MarkdownEditor: ({ id, value, onChange, placeholder }: {
    id?: string; value: string; onChange: (v: string) => void; placeholder?: string
  }) => (
    <textarea id={id} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
  ),
}))

const testAgent: Agent = {
  id: 'agent-001',
  name: 'Code Reviewer',
  model: 'claude-3-5-sonnet',
  status: 'active',
  systemPrompt: 'You review code',
  tools: [],
  createdAt: '2026-07-01T10:00:00Z',
}

const connectedGuardrail: Guardrail = {
  id: 'gr-001',
  name: 'No Harmful Content',
  description: 'Prevents harmful output',
  category: 'content',
  severity: 'high',
  rule: 'Never generate harmful content.',
  connectedAgents: ['agent-001'],
}

describe('AgentEditorClient — Guardrails section', () => {
  beforeEach(() => {
    useAgentStore.setState({ agents: [testAgent], _hasHydrated: true })
    useMcpStore.setState({ servers: [], _hasHydrated: true })
    useGuardrailsStore.setState({ guardrails: [connectedGuardrail], _hasHydrated: true })
  })

  it('(1) label "Guardrails" está presente no formulário em modo criação', () => {
    useAgentStore.setState({ agents: [], _hasHydrated: true })
    render(<AgentEditorClient />)
    expect(screen.getByText('Guardrails')).toBeInTheDocument()
  })

  it('(2) modo edição: guardrail conectado exibe o nome do guardrail', () => {
    render(<AgentEditorClient agentId="agent-001" />)
    expect(screen.getByText('No Harmful Content')).toBeInTheDocument()
  })

  it('(3) botão "Add Guardrail" está presente', () => {
    render(<AgentEditorClient agentId="agent-001" />)
    expect(screen.getByRole('button', { name: 'Add Guardrail' })).toBeInTheDocument()
  })
})
