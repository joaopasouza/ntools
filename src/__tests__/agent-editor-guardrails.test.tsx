import { render, screen } from '@testing-library/react'
import React from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useAgentStore } from '@/stores/use-agent-store'
import { useMcpStore } from '@/stores/use-mcp-store'
import AgentEditorClient from '@/components/editor/agent-editor-client'
import type { Agent } from '@/types/agent'

// Mock next/navigation — AgentEditorClient usa useRouter para redirect e navegação pós-publish.
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}))

// Mock sonner para evitar erros de importação em AgentEditorClient.
vi.mock('sonner', () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}))

// Mock ConnectServerDialog para isolar o editor do dialog de conexão.
vi.mock('@/components/mcp/connect-server-dialog', () => ({
  ConnectServerDialog: () => <button type="button">Connect Server</button>,
}))

const testAgent: Agent = {
  id: 'agent-001',
  name: 'Code Reviewer',
  model: 'claude-3-5-sonnet',
  status: 'active',
  systemPrompt: 'You review code',
  tools: [],
  guardrails: ['No harmful content', 'Respond in English'],
  createdAt: '2026-07-01T10:00:00Z',
}

describe('AgentEditorClient — Guardrails section', () => {
  beforeEach(() => {
    useAgentStore.setState({ agents: [testAgent], _hasHydrated: true })
    useMcpStore.setState({ servers: [], _hasHydrated: true })
  })

  it('(1) label "Guardrails" está renderizado no formulário em modo criação', () => {
    useAgentStore.setState({ agents: [], _hasHydrated: true })
    render(<AgentEditorClient />)
    expect(screen.getByText('Guardrails')).toBeInTheDocument()
  })

  it('(2) guardrails do agente aparecem como tags no campo em modo edição', () => {
    render(<AgentEditorClient agentId="agent-001" />)
    // Tags aparecem no TagInput e no YAML gerado — verificar presença (1 ou mais ocorrências)
    expect(screen.getAllByText('No harmful content').length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText('Respond in English').length).toBeGreaterThanOrEqual(1)
  })
})
