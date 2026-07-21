import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { McpDetail } from '@/components/mcp/mcp-detail'
import { useAgentStore } from '@/stores/use-agent-store'
import { useMcpStore } from '@/stores/use-mcp-store'
import type { Agent } from '@/types/agent'
import type { McpServer } from '@/types/mcp'

// Mock next/navigation — McpDetail usa useRouter para redirect
const mockReplace = vi.fn()
vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mockReplace }),
}))

// Mock sonner para evitar erros de importação em ConnectAgentDialog (filho)
vi.mock('sonner', () => ({
  toast: { success: vi.fn(), error: vi.fn() },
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
  description: 'GitHub MCP server',
  status: 'connected',
  tools: [
    {
      name: 'list_repos',
      description: 'List repositories',
      parameters: [{ name: 'owner', type: 'string', required: true }],
    },
  ],
  connectedAgents: ['agent-001'],
}

describe('McpDetail', () => {
  beforeEach(() => {
    useAgentStore.setState({ agents: testAgents })
    useMcpStore.setState({ servers: [testServer], _hasHydrated: true })
    mockReplace.mockClear()
  })

  it('renders the server name and status in the header', () => {
    render(<McpDetail serverId="server-001" />)
    expect(screen.getByText('GitHub MCP')).toBeInTheDocument()
    // 'Connected' badge aparece no header e na seção de info — ambos presentes é correto
    const connectedBadges = screen.getAllByText('Connected')
    expect(connectedBadges.length).toBeGreaterThanOrEqual(1)
  })

  it('renders a Tools section heading', () => {
    render(<McpDetail serverId="server-001" />)
    expect(screen.getByRole('heading', { name: 'Tools' })).toBeInTheDocument()
  })

  it('renders a Connected Agents section heading', () => {
    render(<McpDetail serverId="server-001" />)
    expect(screen.getByRole('heading', { name: 'Connected Agents' })).toBeInTheDocument()
  })

  it('lists connected agents by resolving their ids to names via useAgentStore', () => {
    render(<McpDetail serverId="server-001" />)
    // agent-001 = 'Support Bot' should be visible in the connected agents section
    expect(screen.getByText('Support Bot')).toBeInTheDocument()
  })

  it("shows 'No agents connected' when there are no connected agents", () => {
    useMcpStore.setState({
      servers: [{ ...testServer, connectedAgents: [] }],
      _hasHydrated: true,
    })
    render(<McpDetail serverId="server-001" />)
    expect(screen.getByText('No agents connected')).toBeInTheDocument()
  })

  it('does not render server content when _hasHydrated is true and serverId is not found', () => {
    // server not found → component should return null / not show server content
    render(<McpDetail serverId="nonexistent-id" />)
    expect(screen.queryByText('GitHub MCP')).not.toBeInTheDocument()
  })

  it('calls router.replace("/mcp") when _hasHydrated and server not found', async () => {
    render(<McpDetail serverId="nonexistent-id" />)
    // useEffect fires after render
    await new Promise((r) => setTimeout(r, 0))
    expect(mockReplace).toHaveBeenCalledWith('/mcp')
  })
})
