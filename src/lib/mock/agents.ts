import type { Agent } from '@/types/agent'

export const mockAgents: Agent[] = [
  {
    id: 'agent-001',
    name: 'Support Bot',
    model: 'gpt-4o',
    status: 'active',
    systemPrompt: 'You are a helpful customer support agent...',
    tools: ['search_kb', 'create_ticket', 'escalate'],
    createdAt: '2026-07-01T10:00:00Z',
  },
  {
    id: 'agent-002',
    name: 'Code Reviewer',
    model: 'claude-3-5-sonnet',
    status: 'draft',
    systemPrompt: 'You are a senior engineer reviewing pull requests...',
    tools: ['read_file', 'post_comment', 'approve_pr'],
    createdAt: '2026-07-10T14:30:00Z',
  },
  {
    id: 'agent-003',
    name: 'Data Analyst',
    model: 'gemini-2.0-flash',
    status: 'inactive',
    systemPrompt: 'You analyze data and produce structured reports...',
    tools: ['query_db', 'generate_chart', 'export_csv'],
    createdAt: '2026-07-15T09:00:00Z',
  },
]
