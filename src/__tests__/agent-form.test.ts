import { describe, expect, it } from 'vitest'
import {
  inputToTools,
  toolsToInput,
  formToAgentFields,
  computeFormIsDirty,
  type AgentFormValues,
} from '@/lib/editor/agent-form'
import type { Agent } from '@/types/agent'

const baseValues: AgentFormValues = {
  name: 'Test Agent',
  model: 'gpt-4o',
  systemPrompt: 'You are helpful.',
  userPrompt: '',
  toolsInput: '',
  status: 'draft',
}

const savedAgent: Agent = {
  id: 'abc-123',
  name: 'Test Agent',
  model: 'gpt-4o',
  status: 'draft',
  systemPrompt: 'You are helpful.',
  tools: [],
  createdAt: '2026-01-01T00:00:00Z',
}

describe('inputToTools', () => {
  it('converte string separada por vírgula em array filtrado', () => {
    expect(inputToTools('a, b ,,c')).toEqual(['a', 'b', 'c'])
  })

  it('retorna [] para string vazia', () => {
    expect(inputToTools('')).toEqual([])
  })

  it('remove itens vazios após trim', () => {
    expect(inputToTools('  ,  ,  ')).toEqual([])
  })

  it('retorna array com um elemento para input sem vírgula', () => {
    expect(inputToTools('search_kb')).toEqual(['search_kb'])
  })
})

describe('toolsToInput', () => {
  it('converte array em string separada por ", "', () => {
    expect(toolsToInput(['a', 'b'])).toBe('a, b')
  })

  it('retorna string vazia para array vazio', () => {
    expect(toolsToInput([])).toBe('')
  })
})

describe('formToAgentFields', () => {
  it('retorna campos editáveis do agente com tools convertidas', () => {
    const values: AgentFormValues = {
      ...baseValues,
      toolsInput: 'search_kb, create_ticket',
    }
    const result = formToAgentFields(values)
    expect(result.name).toBe('Test Agent')
    expect(result.model).toBe('gpt-4o')
    expect(result.systemPrompt).toBe('You are helpful.')
    expect(result.userPrompt).toBe('')
    expect(result.tools).toEqual(['search_kb', 'create_ticket'])
    expect(result.status).toBe('draft')
  })

  it('retorna userPrompt quando fornecido', () => {
    const values: AgentFormValues = {
      ...baseValues,
      userPrompt: 'Responda em português.',
    }
    const result = formToAgentFields(values)
    expect(result.userPrompt).toBe('Responda em português.')
  })
})

describe('computeFormIsDirty', () => {
  it('modo criação (savedAgent=null): retorna true quando name tem conteúdo', () => {
    const values: AgentFormValues = { ...baseValues, name: 'Meu Agente' }
    expect(computeFormIsDirty(values, null)).toBe(true)
  })

  it('modo criação (savedAgent=null): retorna false quando name está vazio', () => {
    const values: AgentFormValues = { ...baseValues, name: '' }
    expect(computeFormIsDirty(values, null)).toBe(false)
  })

  it('modo criação (savedAgent=null): retorna false quando name é só espaços', () => {
    const values: AgentFormValues = { ...baseValues, name: '   ' }
    expect(computeFormIsDirty(values, null)).toBe(false)
  })

  it('modo edição: retorna false quando todos campos batem com agente salvo', () => {
    expect(computeFormIsDirty(baseValues, savedAgent)).toBe(false)
  })

  it('modo edição: retorna true quando name difere', () => {
    const values: AgentFormValues = { ...baseValues, name: 'Outro Nome' }
    expect(computeFormIsDirty(values, savedAgent)).toBe(true)
  })

  it('modo edição: retorna true quando systemPrompt difere', () => {
    const values: AgentFormValues = { ...baseValues, systemPrompt: 'Diferente.' }
    expect(computeFormIsDirty(values, savedAgent)).toBe(true)
  })

  it('modo edição: trata userPrompt ausente no agente salvo como ""', () => {
    // savedAgent não tem userPrompt — deve ser tratado como ''
    const values: AgentFormValues = { ...baseValues, userPrompt: '' }
    expect(computeFormIsDirty(values, savedAgent)).toBe(false)
  })

  it('modo edição: retorna true quando userPrompt difere do agente salvo', () => {
    const agentWithPrompt: Agent = { ...savedAgent, userPrompt: 'Responda em inglês.' }
    const values: AgentFormValues = { ...baseValues, userPrompt: 'Responda em português.' }
    expect(computeFormIsDirty(values, agentWithPrompt)).toBe(true)
  })
})
