export type AgentStatus = 'active' | 'draft' | 'inactive'

export type Agent = {
  id: string
  name: string
  model: string
  status: AgentStatus
  systemPrompt: string

  tools: string[]
  createdAt: string
}
