import { beforeEach, describe, expect, it } from 'vitest'
import { mockMcpServers, MOCK_MCP_IDS } from '@/lib/mock/mcp-servers'
import { useMcpStore } from '@/stores/use-mcp-store'
import type { McpServer } from '@/types/mcp'

describe('useMcpStore', () => {
  beforeEach(() => {
    useMcpStore.setState({ servers: [] })
  })

  it('estado inicial tem servers como array vazio', () => {
    const state = useMcpStore.getState()
    expect(state.servers).toEqual([])
  })

  it('setServers popula com 5 servidores', () => {
    useMcpStore.getState().setServers(mockMcpServers)
    const { servers } = useMcpStore.getState()
    expect(servers.length).toBe(5)
  })

  it('mockMcpServers contém exatamente 2 connected, 1 error, 1 offline, 1 connecting (D-02)', () => {
    const connected = mockMcpServers.filter((s) => s.status === 'connected')
    const error = mockMcpServers.filter((s) => s.status === 'error')
    const offline = mockMcpServers.filter((s) => s.status === 'offline')
    const connecting = mockMcpServers.filter((s) => s.status === 'connecting')

    expect(connected.length).toBe(2)
    expect(error.length).toBe(1)
    expect(offline.length).toBe(1)
    expect(connecting.length).toBe(1)
  })

  it('servidor connecting tem tools vazio e outros têm tools não-vazio (D-08)', () => {
    const connecting = mockMcpServers.find((s) => s.status === 'connecting')
    const others = mockMcpServers.filter((s) => s.status !== 'connecting')

    expect(connecting?.tools).toEqual([])
    for (const s of others) {
      expect(s.tools.length).toBeGreaterThan(0)
    }
  })

  it('addServer adiciona servidor e aumenta length em 1', () => {
    useMcpStore.getState().setServers(mockMcpServers)
    const newServer: McpServer = {
      id: 'mcp-test-0000',
      name: 'Test MCP',
      endpoint: 'http://localhost:9999',
      type: 'http',
      status: 'offline',
      tools: [],
      connectedAgents: [],
    }
    useMcpStore.getState().addServer(newServer)
    const { servers } = useMcpStore.getState()
    expect(servers.length).toBe(mockMcpServers.length + 1)
  })

  it('servidor adicionado com status connecting e tools [] mantém esses valores (D-08)', () => {
    useMcpStore.getState().setServers(mockMcpServers)
    const connectingServer: McpServer = {
      id: 'mcp-test-connecting',
      name: 'New Connecting MCP',
      endpoint: 'stdio://custom',
      type: 'stdio',
      status: 'connecting',
      tools: [],
      connectedAgents: [],
    }
    useMcpStore.getState().addServer(connectingServer)
    const { servers } = useMcpStore.getState()
    const added = servers.find((s) => s.id === 'mcp-test-connecting')
    expect(added?.status).toBe('connecting')
    expect(added?.tools).toEqual([])
  })

  it('connectAgentToServer adiciona agentId ao connectedAgents do servidor', () => {
    useMcpStore.getState().setServers(mockMcpServers)
    const serverId = MOCK_MCP_IDS.SLACK
    useMcpStore.getState().connectAgentToServer(serverId, 'agent-xyz')
    const { servers } = useMcpStore.getState()
    const server = servers.find((s) => s.id === serverId)
    expect(server?.connectedAgents).toContain('agent-xyz')
  })

  it('connectAgentToServer com mesmo agentId não duplica (Pitfall 5)', () => {
    useMcpStore.getState().setServers(mockMcpServers)
    const serverId = MOCK_MCP_IDS.GITHUB
    useMcpStore.getState().connectAgentToServer(serverId, 'agent-dup')
    useMcpStore.getState().connectAgentToServer(serverId, 'agent-dup')
    const { servers } = useMcpStore.getState()
    const server = servers.find((s) => s.id === serverId)
    const count = server?.connectedAgents.filter((id) => id === 'agent-dup').length
    expect(count).toBe(1)
  })

  it('persist grava no localStorage com chave ntools-mcp-store', () => {
    useMcpStore.getState().setServers(mockMcpServers)
    const persisted = localStorage.getItem('ntools-mcp-store')
    expect(persisted).not.toBeNull()
    const parsed = JSON.parse(persisted as string)
    expect(parsed?.version).toBeGreaterThanOrEqual(0)
  })

  describe('disconnectAgentFromServer', () => {
    it('remove agentId do connectedAgents do servidor', () => {
      useMcpStore.getState().setServers(mockMcpServers)
      const serverId = MOCK_MCP_IDS.GITHUB
      useMcpStore.getState().connectAgentToServer(serverId, 'agent-xyz')
      useMcpStore.getState().disconnectAgentFromServer(serverId, 'agent-xyz')
      const { servers } = useMcpStore.getState()
      const server = servers.find((s) => s.id === serverId)
      expect(server?.connectedAgents).not.toContain('agent-xyz')
    })

    it('é idempotente: desconectar agentId ausente não muda o estado', () => {
      useMcpStore.getState().setServers(mockMcpServers)
      const serverId = MOCK_MCP_IDS.SLACK
      const before = useMcpStore.getState().servers.find((s) => s.id === serverId)?.connectedAgents.length ?? 0
      useMcpStore.getState().disconnectAgentFromServer(serverId, 'agent-nao-existe')
      const after = useMcpStore.getState().servers.find((s) => s.id === serverId)?.connectedAgents.length ?? 0
      expect(after).toBe(before)
    })

    it('desconectar em servidor inexistente é noop silencioso', () => {
      useMcpStore.getState().setServers(mockMcpServers)
      const lengthBefore = useMcpStore.getState().servers.length
      useMcpStore.getState().disconnectAgentFromServer('servidor-inexistente', 'agent-xyz')
      const lengthAfter = useMcpStore.getState().servers.length
      expect(lengthAfter).toBe(lengthBefore)
    })
  })
})
