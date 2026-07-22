// src/types/mcp.ts — NO "use client" (módulo de tipos, não componente)

export type McpStatus = 'connected' | 'error' | 'offline' | 'connecting'

export type McpServerType = 'http' | 'stdio'

export type McpToolParameter = {
  name: string
  type: string
  required: boolean
}

export type McpTool = {
  name: string
  description: string
  parameters: McpToolParameter[]
}

export type McpServer = {
  id: string
  name: string
  endpoint: string
  type: McpServerType
  description?: string
  status: McpStatus
  tools: McpTool[]
  connectedAgents: string[] // array de agentIds (D-09)
}
