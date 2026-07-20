import { describe, expect, it } from 'vitest'
import { parseYaml, convertContent, agentToYaml } from '@/lib/editor/yaml-parser'

describe('parseYaml', () => {
  it('returns ok:true for valid YAML object', () => {
    const result = parseYaml('name: Support Bot\nmodel: gpt-4o')
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.data).toEqual({ name: 'Support Bot', model: 'gpt-4o' })
    }
  })

  it('returns ok:false for invalid YAML (unbalanced brackets)', () => {
    const result = parseYaml('name: [unclosed bracket')
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.error).toBeTruthy()
    }
  })

  it('returns ok:true with empty data for empty string (Pitfall 4 — yaml.load("") returns undefined)', () => {
    const result = parseYaml('')
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.data).toEqual({})
    }
  })

  it('returns ok:true with empty data for whitespace-only string', () => {
    const result = parseYaml('   \n  ')
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.data).toEqual({})
    }
  })

  it('returns ok:false for YAML that parses to an array (not an object)', () => {
    const result = parseYaml('- item1\n- item2')
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.error).toBeTruthy()
    }
  })

  it('returns ok:false for YAML that parses to a scalar (not an object)', () => {
    // A bare scalar in YAML is valid YAML but not a valid agent config object
    const result = parseYaml('just a plain scalar')
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.error).toBeTruthy()
    }
  })
})

describe('convertContent', () => {
  const agentYaml = 'name: Support Bot\nmodel: gpt-4o\nsystemPrompt: You are a helpful assistant.\ntools:\n  - search_kb\n'

  it('converts valid YAML to JSON (all Agent fields preserved)', () => {
    const result = convertContent(agentYaml, 'yaml', 'json')
    expect(result.ok).toBe(true)
    if (result.ok) {
      const parsed = JSON.parse(result.value)
      expect(parsed.name).toBe('Support Bot')
      expect(parsed.model).toBe('gpt-4o')
      expect(parsed.systemPrompt).toBe('You are a helpful assistant.')
      expect(parsed.tools).toEqual(['search_kb'])
    }
  })

  it('round-trips YAML->JSON->YAML without data loss for {name, model, systemPrompt, tools}', () => {
    const jsonResult = convertContent(agentYaml, 'yaml', 'json')
    expect(jsonResult.ok).toBe(true)
    if (!jsonResult.ok) return

    const backResult = convertContent(jsonResult.value, 'json', 'yaml')
    expect(backResult.ok).toBe(true)
    if (!backResult.ok) return

    const finalParsed = parseYaml(backResult.value)
    expect(finalParsed.ok).toBe(true)
    if (!finalParsed.ok) return

    expect(finalParsed.data.name).toBe('Support Bot')
    expect(finalParsed.data.model).toBe('gpt-4o')
    expect(finalParsed.data.systemPrompt).toBe('You are a helpful assistant.')
    expect(finalParsed.data.tools).toEqual(['search_kb'])
  })

  it('converts valid JSON to YAML and re-parses correctly', () => {
    const json = JSON.stringify({ name: 'Test Agent', model: 'gpt-4o' }, null, 2)
    const result = convertContent(json, 'json', 'yaml')
    expect(result.ok).toBe(true)
    if (result.ok) {
      const reparsed = parseYaml(result.value)
      expect(reparsed.ok).toBe(true)
      if (reparsed.ok) {
        expect(reparsed.data.name).toBe('Test Agent')
        expect(reparsed.data.model).toBe('gpt-4o')
      }
    }
  })

  it('returns ok:false on malformed YAML input', () => {
    const result = convertContent('name: [unclosed', 'yaml', 'json')
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.error).toBeTruthy()
    }
  })

  it('returns ok:false on malformed JSON input', () => {
    const result = convertContent('{ invalid json }', 'json', 'yaml')
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.error).toBeTruthy()
    }
  })

  it('same-mode conversion (yaml->yaml) returns content unchanged', () => {
    const result = convertContent(agentYaml, 'yaml', 'yaml')
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.value).toBe(agentYaml)
    }
  })
})

describe('agentToYaml com userPrompt', () => {
  it('inclui userPrompt no YAML quando fornecido', () => {
    const result = agentToYaml({
      name: 'Test Agent',
      model: 'gpt-4o',
      systemPrompt: 'You are helpful.',
      userPrompt: 'oi',
      tools: [],
      status: 'draft',
    })
    expect(result).toContain('userPrompt: oi')
  })

  it('round-trip YAML->JSON->YAML preserva userPrompt via convertContent', () => {
    const yamlWithPrompt = agentToYaml({
      name: 'Test Agent',
      model: 'gpt-4o',
      systemPrompt: 'You are helpful.',
      userPrompt: 'Responda em português.',
      tools: [],
      status: 'draft',
    })

    const jsonResult = convertContent(yamlWithPrompt, 'yaml', 'json')
    expect(jsonResult.ok).toBe(true)
    if (!jsonResult.ok) return

    const backResult = convertContent(jsonResult.value, 'json', 'yaml')
    expect(backResult.ok).toBe(true)
    if (!backResult.ok) return

    const finalParsed = parseYaml(backResult.value)
    expect(finalParsed.ok).toBe(true)
    if (!finalParsed.ok) return

    expect(finalParsed.data.userPrompt).toBe('Responda em português.')
  })
})
