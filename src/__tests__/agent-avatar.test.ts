import { describe, expect, it } from 'vitest'
import { AVATAR_PALETTE, filterAgents, getAvatarColor, getAvatarInitials } from '@/lib/utils/agent-avatar'
import type { Agent } from '@/types/agent'

// Fixtures inline — sem importar mock data para manter o teste isolado
const agentActive: Agent = {
  id: 'a1',
  name: 'Support Bot',
  model: 'gpt-4o',
  status: 'active',
  systemPrompt: 'You are a helpful support agent.',
  tools: [],
  createdAt: '2026-07-01T10:00:00Z',
}

const agentDraft: Agent = {
  id: 'a2',
  name: 'Code Reviewer',
  model: 'claude-3-5-sonnet',
  status: 'draft',
  systemPrompt: 'You review pull requests.',
  tools: [],
  createdAt: '2026-07-10T14:30:00Z',
}

const agentInactive: Agent = {
  id: 'a3',
  name: 'Data Analyst',
  model: 'gemini-2.0-flash',
  status: 'inactive',
  systemPrompt: 'You analyze data.',
  tools: [],
  createdAt: '2026-07-15T09:00:00Z',
}

const allAgents = [agentActive, agentDraft, agentInactive]

describe('getAvatarInitials', () => {
  it('retorna as iniciais das 2 primeiras palavras para "Support Bot"', () => {
    expect(getAvatarInitials('Support Bot')).toBe('SB')
  })

  it('retorna as iniciais das 2 primeiras palavras para "Code Reviewer"', () => {
    expect(getAvatarInitials('Code Reviewer')).toBe('CR')
  })

  it('retorna os 2 primeiros caracteres para nome de palavra única "Alpha"', () => {
    expect(getAvatarInitials('Alpha')).toBe('AL')
  })

  it('usa apenas as 2 primeiras palavras para nomes com 3+ palavras "Alpha Beta Gamma"', () => {
    expect(getAvatarInitials('Alpha Beta Gamma')).toBe('AB')
  })

  it('retorna "??" para string vazia', () => {
    expect(getAvatarInitials('')).toBe('??')
  })

  it('sempre retorna uppercase para "support bot"', () => {
    expect(getAvatarInitials('support bot')).toBe('SB')
  })
})

describe('getAvatarColor', () => {
  it('retorna um objeto com propriedades bg e text', () => {
    const color = getAvatarColor('a1')
    expect(color).toHaveProperty('bg')
    expect(color).toHaveProperty('text')
    expect(typeof color.bg).toBe('string')
    expect(typeof color.text).toBe('string')
  })

  it('é determinístico: mesmo id sempre retorna o mesmo objeto', () => {
    const color1 = getAvatarColor('a1')
    const color2 = getAvatarColor('a1')
    expect(color1).toEqual(color2)
  })

  it('o objeto retornado pertence a AVATAR_PALETTE', () => {
    const color = getAvatarColor('a1')
    expect(AVATAR_PALETTE).toContainEqual(color)
  })

  it('AVATAR_PALETTE tem exatamente 8 entradas', () => {
    expect(AVATAR_PALETTE).toHaveLength(8)
  })
})

describe('filterAgents', () => {
  it('retorna todos os agentes quando query === "" e statuses === []', () => {
    expect(filterAgents(allAgents, '', [])).toEqual(allAgents)
  })

  it('filtra por nome case-insensitive: "support" e "SUPPORT" retornam mesmo resultado', () => {
    const lower = filterAgents(allAgents, 'support', [])
    const upper = filterAgents(allAgents, 'SUPPORT', [])
    expect(lower).toEqual(upper)
    expect(lower).toHaveLength(1)
    expect(lower[0].id).toBe('a1')
  })

  it('filtra por status: statuses=["active"] retorna só agentes active', () => {
    const result = filterAgents(allAgents, '', ['active'])
    expect(result).toHaveLength(1)
    expect(result[0].status).toBe('active')
  })

  it('combina filtros: query="bot" + statuses=["draft"] retorna [] pois "bot" é agente active', () => {
    const result = filterAgents(allAgents, 'bot', ['draft'])
    expect(result).toHaveLength(0)
  })

  it('retorna [] quando nenhum agente corresponde à query', () => {
    const result = filterAgents(allAgents, 'xyz-not-found', [])
    expect(result).toHaveLength(0)
  })
})
