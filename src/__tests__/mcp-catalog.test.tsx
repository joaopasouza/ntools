import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { McpCatalog } from '@/components/mcp/mcp-catalog'
import { useMcpStore } from '@/stores/use-mcp-store'
import type { McpServer } from '@/types/mcp'

// Mock next/navigation — McpCard usa next/link; precaução para jsdom
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
}))

const testServer: McpServer = {
  id: 'mcp-test-001',
  name: 'Test MCP Server',
  endpoint: 'https://test.example.com/mcp',
  type: 'http',
  description: 'A test MCP server',
  status: 'connected',
  tools: [
    { name: 'tool1', description: 'Tool 1', parameters: [] },
    { name: 'tool2', description: 'Tool 2', parameters: [] },
  ],
  connectedAgents: [],
}

const connectingServer: McpServer = {
  id: 'mcp-test-002',
  name: 'Connecting Server',
  endpoint: 'https://connecting.example.com/mcp',
  type: 'http',
  status: 'connecting',
  tools: [],
  connectedAgents: [],
}

describe('McpCatalog', () => {
  beforeEach(() => {
    useMcpStore.setState({ servers: [] })
  })

  it('renders one card link per server pointing to /mcp/{id} (D-04)', () => {
    useMcpStore.setState({ servers: [testServer] })
    render(<McpCatalog />)
    const links = screen.getAllByRole('link')
    expect(links).toHaveLength(1)
    expect(links[0]).toHaveAttribute('href', `/mcp/${testServer.id}`)
  })

  it('renders the server name as a heading inside the card', () => {
    useMcpStore.setState({ servers: [testServer] })
    render(<McpCatalog />)
    expect(screen.getByRole('heading', { name: 'Test MCP Server' })).toBeInTheDocument()
  })

  it('renders the status badge label for each server (D-01)', () => {
    useMcpStore.setState({ servers: [testServer] })
    render(<McpCatalog />)
    expect(screen.getByText('Connected')).toBeInTheDocument()
  })

  it('renders the tool count for each server', () => {
    useMcpStore.setState({ servers: [testServer] })
    render(<McpCatalog />)
    expect(screen.getByText('2 tools')).toBeInTheDocument()
  })

  it('renders tool count "0 tools" for server with no tools', () => {
    useMcpStore.setState({ servers: [connectingServer] })
    render(<McpCatalog />)
    expect(screen.getByText('0 tools')).toBeInTheDocument()
  })

  it('shows "No MCP servers yet" heading when store is empty', () => {
    render(<McpCatalog />)
    expect(screen.getByRole('heading', { name: 'No MCP servers yet' })).toBeInTheDocument()
  })

  it('shows empty state body copy when store is empty', () => {
    render(<McpCatalog />)
    expect(
      screen.getByText('Add your first MCP server to connect tools to your agents.')
    ).toBeInTheDocument()
  })

  it('renders search input when servers exist', () => {
    useMcpStore.setState({ servers: [testServer] })
    render(<McpCatalog />)
    expect(screen.getByPlaceholderText('Search servers...')).toBeInTheDocument()
  })

  it('does not render search input when no servers', () => {
    render(<McpCatalog />)
    expect(screen.queryByPlaceholderText('Search servers...')).not.toBeInTheDocument()
  })

  it('filters cards by server name case-insensitively', () => {
    const otherServer: McpServer = { ...testServer, id: 'mcp-other-001', name: 'Other Server' }
    useMcpStore.setState({ servers: [testServer, otherServer] })
    render(<McpCatalog />)

    const input = screen.getByPlaceholderText('Search servers...')
    fireEvent.change(input, { target: { value: 'test' } })

    expect(screen.getByRole('heading', { name: 'Test MCP Server' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Other Server' })).not.toBeInTheDocument()
  })

  it('shows "No servers match your search" when search finds nothing', () => {
    useMcpStore.setState({ servers: [testServer] })
    render(<McpCatalog />)

    const input = screen.getByPlaceholderText('Search servers...')
    fireEvent.change(input, { target: { value: 'xyz-not-found' } })

    expect(
      screen.getByRole('heading', { name: 'No servers match your search' })
    ).toBeInTheDocument()
    expect(screen.getByText('Try adjusting your search criteria.')).toBeInTheDocument()
  })
})
