import { describe, expect, it } from 'vitest'
import * as yaml from 'js-yaml'
import { computeIsDirty } from '@/lib/editor/dirty-flag'
import { agentToYaml } from '@/lib/editor/yaml-parser'
import type { Agent } from '@/types/agent'

const savedAgent: Agent = {
  id: 'agent-001',
  name: 'Support Bot',
  model: 'gpt-4o',
  status: 'active',
  systemPrompt: 'You are a helpful customer support agent...',
  tools: ['search_kb', 'create_ticket'],
  createdAt: '2026-07-01T10:00:00Z',
}

describe('computeIsDirty', () => {
  it('is false when editorValue equals agentToYaml(savedAgent) in yaml mode', () => {
    const savedYaml = agentToYaml(savedAgent)
    expect(computeIsDirty(savedYaml, savedYaml, 'yaml')).toBe(false)
  })

  it('is true when editorValue differs from saved YAML in yaml mode', () => {
    const savedYaml = agentToYaml(savedAgent)
    const modifiedYaml = savedYaml.replace('Support Bot', 'Changed Bot')
    expect(computeIsDirty(modifiedYaml, savedYaml, 'yaml')).toBe(true)
  })

  it('is true when editorValue is unparseable YAML (parse error counts as dirty)', () => {
    const savedYaml = agentToYaml(savedAgent)
    expect(computeIsDirty('name: [unclosed bracket', savedYaml, 'yaml')).toBe(true)
  })

  it('is false in json mode when JSON.parse(editorValue) matches yaml.load(savedYaml)', () => {
    const savedYaml = agentToYaml(savedAgent)
    // Construct JSON from the exact object yaml.load would return from savedYaml
    const parsedFromYaml = yaml.load(savedYaml) as Record<string, unknown>
    const jsonValue = JSON.stringify(parsedFromYaml)
    expect(computeIsDirty(jsonValue, savedYaml, 'json')).toBe(false)
  })

  it('is true in json mode when parsed objects differ', () => {
    const savedYaml = agentToYaml(savedAgent)
    const differentJson = JSON.stringify({ name: 'Different Bot', model: 'claude-3' })
    expect(computeIsDirty(differentJson, savedYaml, 'json')).toBe(true)
  })

  it('is true in json mode when editorValue is invalid JSON', () => {
    const savedYaml = agentToYaml(savedAgent)
    expect(computeIsDirty('{ invalid json }', savedYaml, 'json')).toBe(true)
  })
})
