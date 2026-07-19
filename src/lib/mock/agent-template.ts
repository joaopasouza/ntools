// src/lib/mock/agent-template.ts — NO "use client" (pure module, no browser APIs)
import type { Agent } from '@/types/agent'

/**
 * createDraftAgent — factory for a new agent with sensible defaults.
 * Used by the "New Agent" flow (D-06): creates a draft in the store
 * then navigates to /agents/[id]/edit with this object pre-populated.
 */
export function createDraftAgent(id: string): Agent {
  return {
    id,
    name: 'New Agent',
    model: 'gpt-4o',
    status: 'draft',
    systemPrompt: 'You are a helpful assistant.',
    userPrompt: '',
    tools: [],
    createdAt: new Date().toISOString(),
  }
}

/**
 * DEFAULT_AGENT_YAML — YAML template string shown in the editor when a
 * new agent is created. Matches the editable fields of createDraftAgent()
 * (excludes id and createdAt, which are platform-managed).
 */
export const DEFAULT_AGENT_YAML = `name: New Agent
model: gpt-4o
status: draft
systemPrompt: You are a helpful assistant.
userPrompt: ''
tools: []
`
