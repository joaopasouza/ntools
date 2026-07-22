import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ConnectAgentDialog } from '@/components/mcp/connect-agent-dialog'
import { useAgentStore } from '@/stores/use-agent-store'
import { useMcpStore } from '@/stores/use-mcp-store'
import type { Agent } from '@/types/agent'
import type { McpServer } from '@/types/mcp'

// Mock sonner para capturar toast.success
vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}))

const testAgents: Agent[] = [
  {
    id: 'agent-001',
    name: 'Support Bot',
    model: 'gpt-4o',
    status: 'active',
    systemPrompt: 'You are a helpful support agent',
    tools: [],
    createdAt: '2026-07-01T10:00:00Z',
  },
  {
    id: 'agent-002',
    name: 'Code Reviewer',
    model: 'claude-3-5-sonnet',
    status: 'active',
    systemPrompt: 'You review code',
    tools: [],
    createdAt: '2026-07-01T10:00:00Z',
  },
]

const testServer: McpServer = {
  id: 'server-001',
  name: 'GitHub MCP',
  endpoint: 'https://mcp.github.com',
  type: 'http',
  status: 'connected',
  tools: [],
  connectedAgents: [],
}

describe('ConnectAgentDialog', () => {
  beforeEach(() => {
    useAgentStore.setState({ agents: testAgents })
    useMcpStore.setState({ servers: [testServer] })
    vi.clearAllMocks()
  })

  function openDialog() {
    fireEvent.click(screen.getByRole('button', { name: 'Connect to Agent' }))
  }

  it('renders the "Connect to Agent" trigger button', () => {
    render(<ConnectAgentDialog serverId="server-001" connectedAgents={[]} />)
    expect(screen.getByRole('button', { name: 'Connect to Agent' })).toBeInTheDocument()
  })

  it('lists all agents from useAgentStore showing the agent name', () => {
    render(<ConnectAgentDialog serverId="server-001" connectedAgents={[]} />)
    openDialog()
    expect(screen.getByText('Support Bot')).toBeInTheDocument()
    expect(screen.getByText('Code Reviewer')).toBeInTheDocument()
  })

  it('"Connect" button is disabled until an agent is selected', () => {
    render(<ConnectAgentDialog serverId="server-001" connectedAgents={[]} />)
    openDialog()
    const connectBtn = screen.getByRole('button', { name: 'Connect' })
    expect(connectBtn).toBeDisabled()
  })

  it('selecting an agent enables the Connect button', () => {
    render(<ConnectAgentDialog serverId="server-001" connectedAgents={[]} />)
    openDialog()
    fireEvent.click(screen.getByText('Support Bot'))
    const connectBtn = screen.getByRole('button', { name: 'Connect' })
    expect(connectBtn).not.toBeDisabled()
  })

  it('clicking Connect calls connectAgentToServer with correct args', () => {
    render(<ConnectAgentDialog serverId="server-001" connectedAgents={[]} />)
    const connectAgentSpy = vi.spyOn(useMcpStore.getState(), 'connectAgentToServer')
    openDialog()
    fireEvent.click(screen.getByText('Support Bot'))
    fireEvent.click(screen.getByRole('button', { name: 'Connect' }))
    expect(connectAgentSpy).toHaveBeenCalledWith('server-001', 'agent-001')
  })

  it('fires toast.success with agent name on successful connect', async () => {
    const { toast } = await import('sonner')
    render(<ConnectAgentDialog serverId="server-001" connectedAgents={[]} />)
    openDialog()
    fireEvent.click(screen.getByText('Support Bot'))
    fireEvent.click(screen.getByRole('button', { name: 'Connect' }))
    expect(toast.success).toHaveBeenCalledWith('Server connected to Support Bot')
  })

  it('already-connected agent renders with opacity-50 cursor-not-allowed and is disabled', () => {
    render(<ConnectAgentDialog serverId="server-001" connectedAgents={['agent-001']} />)
    openDialog()
    // Procura pelo botão do agente já conectado — deve ter opacity-50 e ser disabled
    const agentButtons = screen.getAllByRole('button')
    const supportBotBtn = agentButtons.find((btn) =>
      btn.textContent?.includes('Support Bot')
    )
    expect(supportBotBtn).toBeDefined()
    expect(supportBotBtn).toBeDisabled()
    expect(supportBotBtn?.className).toContain('opacity-50')
  })
})
