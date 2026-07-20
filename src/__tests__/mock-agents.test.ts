import { describe, expect, it } from 'vitest'
import { mockAgents } from '@/lib/mock'

describe('mockAgents — data contract', () => {
  it('exports an array with 3 to 4 agents', () => {
    expect(mockAgents.length).toBeGreaterThanOrEqual(3)
    expect(mockAgents.length).toBeLessThanOrEqual(4)
  })

  it('every agent has required non-empty fields', () => {
    for (const agent of mockAgents) {
      expect(agent.id).toBeTruthy()
      expect(agent.name).toBeTruthy()
      expect(agent.model).toBeTruthy()
      expect(agent.systemPrompt).toBeTruthy()
      expect(agent.createdAt).toBeTruthy()
      expect(Array.isArray(agent.tools)).toBe(true)
    }
  })

  it('every agent status is one of active | draft | inactive', () => {
    const valid = new Set(['active', 'draft', 'inactive'])
    for (const agent of mockAgents) {
      expect(valid.has(agent.status)).toBe(true)
    }
  })

  it('agents cover all three status values', () => {
    const statuses = new Set(mockAgents.map((a) => a.status))
    expect(statuses.has('active')).toBe(true)
    expect(statuses.has('draft')).toBe(true)
    expect(statuses.has('inactive')).toBe(true)
  })

  it('all id values are unique', () => {
    const ids = mockAgents.map((a) => a.id)
    const unique = new Set(ids)
    expect(unique.size).toBe(ids.length)
  })
})
