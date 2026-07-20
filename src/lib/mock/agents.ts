import type { Agent } from '@/types/agent'

export const MOCK_AGENT_IDS = {
  SUPPORT_BOT: '550e8400-e29b-41d4-a716-446655440001',
  CODE_REVIEWER: '550e8400-e29b-41d4-a716-446655440002',
  DATA_ANALYST: '550e8400-e29b-41d4-a716-446655440003',
} as const

export const mockAgents: Agent[] = [
  {
    id: MOCK_AGENT_IDS.SUPPORT_BOT,
    name: 'Support Bot',
    model: 'gpt-4o',
    status: 'active',
    systemPrompt: 'You are a helpful customer support agent...',
    tools: ['search_kb', 'create_ticket', 'escalate'],
    createdAt: '2026-07-01T10:00:00Z',
  },
  {
    id: MOCK_AGENT_IDS.CODE_REVIEWER,
    name: 'Code Reviewer',
    model: 'claude-3-5-sonnet',
    status: 'draft',
    systemPrompt: 'You are a senior engineer reviewing pull requests...',
    tools: ['read_file', 'post_comment', 'approve_pr'],
    createdAt: '2026-07-10T14:30:00Z',
  },
  {
    id: MOCK_AGENT_IDS.DATA_ANALYST,
    name: 'Data Analyst',
    model: 'gemini-2.0-flash',
    status: 'inactive',
    systemPrompt: 'You analyze data and produce structured reports...',
    tools: ['query_db', 'generate_chart', 'export_csv'],
    createdAt: '2026-07-15T09:00:00Z',
  },
]
