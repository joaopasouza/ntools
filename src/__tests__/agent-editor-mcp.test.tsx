import { fireEvent, render, screen } from '@testing-library/react'
import React from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useAgentStore } from '@/stores/use-agent-store'
import { useMcpStore } from '@/stores/use-mcp-store'
import AgentEditorClient from '@/components/editor/agent-editor-client'
import type { Agent } from '@/types/agent'
import type { McpServer } from '@/types/mcp'

// Mock next/navigation — AgentEditorClient usa useRouter para redirect e navegação pós-publish.
const mockReplace = vi.fn()
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: mockReplace }),
}))

// Mock sonner para evitar erros de importação em AgentEditorClient.
vi.mock('sonner', () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}))

// Mock ConnectServerDialog para isolar o editor do dialog de conexão.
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

const connectedServer: McpServer = {
  id: 'server-001',
  name: 'GitHub MCP',
  endpoint: 'https://api.github.com/mcp',
  type: 'http',
  status: 'connected',
  tools: [],
  connectedAgents: ['agent-001'],
}

const unrelatedServer: McpServer = {
  id: 'server-002',
  name: 'Slack MCP',
  endpoint: 'https://slack.com/api/mcp',
  type: 'http',
  status: 'connected',
  tools: [],
  connectedAgents: [],
}

describe('AgentEditorClient — MCP section', () => {
  beforeEach(() => {
    useAgentStore.setState({ agents: [testAgent], _hasHydrated: true })
    useMcpStore.setState({
      servers: [connectedServer, unrelatedServer],
      _hasHydrated: true,
    })
    mockReplace.mockClear()
  })

  it('(1) modo edição: exibe nome do servidor conectado ao agente', () => {
    render(<AgentEditorClient agentId="agent-001" />)
    // "GitHub MCP" aparece na lista E no YAML gerado — ambos devem estar presentes
    expect(screen.getAllByText('GitHub MCP').length).toBeGreaterThanOrEqual(1)
  })

  it('(2) modo edição: servidor conectado exibe badge de status', () => {
    render(<AgentEditorClient agentId="agent-001" />)
    // McpStatusBadge para status 'connected' exibe 'Connected'
    expect(screen.getByText('Connected')).toBeInTheDocument()
  })

  it("(3) modo edição: servidor conectado exibe link 'View details' apontando para /mcp/[id]", () => {
    render(<AgentEditorClient agentId="agent-001" />)
    const link = screen.getByRole('link', { name: 'View details' })
    expect(link).toHaveAttribute('href', '/mcp/server-001')
  })

  it("(4) modo edição sem servidores conectados: exibe 'No MCP servers connected.'", () => {
    useMcpStore.setState({
      servers: [{ ...connectedServer, connectedAgents: [] }, unrelatedServer],
      _hasHydrated: true,
    })
    render(<AgentEditorClient agentId="agent-001" />)
    expect(screen.getByText('No MCP servers connected.')).toBeInTheDocument()
  })

  it("(5) modo criação: exibe 'No MCP servers connected.' e não lista nenhum servidor", () => {
    // create mode: agentId undefined → nenhuma filtragem possível
    render(<AgentEditorClient />)
    expect(screen.getByText('No MCP servers connected.')).toBeInTheDocument()
    expect(screen.queryByText('GitHub MCP')).not.toBeInTheDocument()
  })

  it('(6) modo edição: exibe botão "Connect Server" no cabeçalho da seção MCP', () => {
    render(<AgentEditorClient agentId="agent-001" />)
    expect(screen.getByRole('button', { name: 'Connect Server' })).toBeInTheDocument()
  })

  it('(7) modo criação: exibe botão "Connect Server"', () => {
    render(<AgentEditorClient />)
    expect(screen.getByRole('button', { name: 'Connect Server' })).toBeInTheDocument()
  })

  it('(8) modo edição com server conectado: exibe botão Disconnect para o server', () => {
    render(<AgentEditorClient agentId="agent-001" />)
    expect(screen.getByRole('button', { name: /disconnect github mcp/i })).toBeInTheDocument()
  })

  it('(9) clicar Disconnect chama disconnectAgentFromServer com args corretos', () => {
    const disconnectSpy = vi.spyOn(useMcpStore.getState(), 'disconnectAgentFromServer')
    render(<AgentEditorClient agentId="agent-001" />)
    fireEvent.click(screen.getByRole('button', { name: /disconnect github mcp/i }))
    expect(disconnectSpy).toHaveBeenCalledWith('server-001', 'agent-001')
  })
})
