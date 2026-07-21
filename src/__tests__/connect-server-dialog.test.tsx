import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ConnectServerDialog } from '@/components/mcp/connect-server-dialog'
import { useMcpStore } from '@/stores/use-mcp-store'
import type { McpServer } from '@/types/mcp'

// Mock sonner para capturar toast.success
vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}))

const testServers: McpServer[] = [
  {
    id: 'server-001',
    name: 'GitHub MCP',
    endpoint: 'https://mcp.github.com',
    type: 'http',
    status: 'connected',
    tools: [],
    connectedAgents: [],
  },
  {
    id: 'server-002',
    name: 'Slack MCP',
    endpoint: 'https://slack.com/api/mcp',
    type: 'http',
    status: 'connected',
    tools: [],
    connectedAgents: [],
  },
]

describe('ConnectServerDialog', () => {
  beforeEach(() => {
    useMcpStore.setState({ servers: testServers })
    vi.clearAllMocks()
  })

  function openDialog() {
    fireEvent.click(screen.getByRole('button', { name: 'Connect Server' }))
  }

  it('renderiza o botão trigger "Connect Server"', () => {
    render(<ConnectServerDialog agentId="agent-001" connectedServerIds={[]} />)
    expect(screen.getByRole('button', { name: 'Connect Server' })).toBeInTheDocument()
  })

  it('ao abrir, lista todos os servers do useMcpStore', () => {
    render(<ConnectServerDialog agentId="agent-001" connectedServerIds={[]} />)
    openDialog()
    expect(screen.getByText('GitHub MCP')).toBeInTheDocument()
    expect(screen.getByText('Slack MCP')).toBeInTheDocument()
  })

  it('server já conectado aparece com opacity-50 e disabled', () => {
    render(<ConnectServerDialog agentId="agent-001" connectedServerIds={['server-001']} />)
    openDialog()
    const serverButtons = screen.getAllByRole('button')
    const githubBtn = serverButtons.find((btn) => btn.textContent?.includes('GitHub MCP'))
    expect(githubBtn).toBeDefined()
    expect(githubBtn).toBeDisabled()
    expect(githubBtn?.className).toContain('opacity-50')
  })

  it('botão "Connect" fica disabled enquanto nenhum server está selecionado', () => {
    render(<ConnectServerDialog agentId="agent-001" connectedServerIds={[]} />)
    openDialog()
    const connectBtn = screen.getByRole('button', { name: 'Connect' })
    expect(connectBtn).toBeDisabled()
  })

  it('selecionar um server habilita o botão "Connect"', () => {
    render(<ConnectServerDialog agentId="agent-001" connectedServerIds={[]} />)
    openDialog()
    fireEvent.click(screen.getByText('GitHub MCP'))
    const connectBtn = screen.getByRole('button', { name: 'Connect' })
    expect(connectBtn).not.toBeDisabled()
  })

  it('clicar "Connect" com server selecionado chama connectAgentToServer com args corretos', () => {
    render(<ConnectServerDialog agentId="agent-001" connectedServerIds={[]} />)
    const connectAgentSpy = vi.spyOn(useMcpStore.getState(), 'connectAgentToServer')
    openDialog()
    fireEvent.click(screen.getByText('GitHub MCP'))
    fireEvent.click(screen.getByRole('button', { name: 'Connect' }))
    expect(connectAgentSpy).toHaveBeenCalledWith('server-001', 'agent-001')
  })

  it('dispara toast.success com nome do server ao conectar', async () => {
    const { toast } = await import('sonner')
    render(<ConnectServerDialog agentId="agent-001" connectedServerIds={[]} />)
    openDialog()
    fireEvent.click(screen.getByText('GitHub MCP'))
    fireEvent.click(screen.getByRole('button', { name: 'Connect' }))
    expect(toast.success).toHaveBeenCalledWith('Agent connected to GitHub MCP')
  })

  it('sem servers disponíveis: exibe "No MCP servers available."', () => {
    useMcpStore.setState({ servers: [] })
    render(<ConnectServerDialog agentId="agent-001" connectedServerIds={[]} />)
    openDialog()
    expect(screen.getByText('No MCP servers available.')).toBeInTheDocument()
  })
})
