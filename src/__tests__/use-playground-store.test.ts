import { beforeEach, describe, expect, it } from 'vitest'
import { usePlaygroundStore } from '@/stores/use-playground-store'
import type {
  PlaygroundMessage,
  PlaygroundTraceStep,
  PlaygroundMetrics,
} from '@/stores/use-playground-store'

describe('usePlaygroundStore', () => {
  beforeEach(() => {
    usePlaygroundStore.setState({
      agentId: null,
      messages: [],
      revealedSteps: [],
      metrics: [],
      mockIndex: 0,
    })
  })

  // Estado inicial
  it('estado inicial: agentId é null', () => {
    const state = usePlaygroundStore.getState()
    expect(state.agentId).toBeNull()
  })

  it('estado inicial: messages é array vazio', () => {
    const state = usePlaygroundStore.getState()
    expect(state.messages).toEqual([])
  })

  it('estado inicial: revealedSteps é array vazio', () => {
    const state = usePlaygroundStore.getState()
    expect(state.revealedSteps).toEqual([])
  })

  it('estado inicial: metrics é array vazio', () => {
    const state = usePlaygroundStore.getState()
    expect(state.metrics).toEqual([])
  })

  it('estado inicial: mockIndex é 0', () => {
    const state = usePlaygroundStore.getState()
    expect(state.mockIndex).toBe(0)
  })

  // setAgentId
  it('setAgentId atualiza agentId para o valor informado', () => {
    usePlaygroundStore.getState().setAgentId('agent-123')
    expect(usePlaygroundStore.getState().agentId).toBe('agent-123')
  })

  it('setAgentId aceita null', () => {
    usePlaygroundStore.getState().setAgentId('agent-123')
    usePlaygroundStore.getState().setAgentId(null)
    expect(usePlaygroundStore.getState().agentId).toBeNull()
  })

  // addMessage
  it('addMessage adiciona mensagem ao array messages', () => {
    const msg: PlaygroundMessage = {
      id: 'msg-1',
      role: 'user',
      content: 'Olá!',
      timestamp: '2026-07-20T00:00:00Z',
    }
    usePlaygroundStore.getState().addMessage(msg)
    const { messages } = usePlaygroundStore.getState()
    expect(messages).toHaveLength(1)
    expect(messages[0]).toEqual(msg)
  })

  it('addMessage acumula múltiplas mensagens', () => {
    const msg1: PlaygroundMessage = { id: 'm1', role: 'user', content: 'Oi', timestamp: 't1' }
    const msg2: PlaygroundMessage = { id: 'm2', role: 'agent', content: 'Olá', timestamp: 't2' }
    usePlaygroundStore.getState().addMessage(msg1)
    usePlaygroundStore.getState().addMessage(msg2)
    expect(usePlaygroundStore.getState().messages).toHaveLength(2)
  })

  // updateLastAgentMessage
  it('updateLastAgentMessage substitui o conteúdo da última mensagem quando role é agent', () => {
    const userMsg: PlaygroundMessage = { id: 'm1', role: 'user', content: 'Olá', timestamp: 't1' }
    const agentMsg: PlaygroundMessage = { id: 'm2', role: 'agent', content: '', timestamp: 't2' }
    usePlaygroundStore.getState().addMessage(userMsg)
    usePlaygroundStore.getState().addMessage(agentMsg)
    usePlaygroundStore.getState().updateLastAgentMessage('Resposta completa')
    const { messages } = usePlaygroundStore.getState()
    expect(messages[1].content).toBe('Resposta completa')
  })

  it('updateLastAgentMessage é no-op quando a última mensagem é de role user', () => {
    const userMsg: PlaygroundMessage = { id: 'm1', role: 'user', content: 'Oi', timestamp: 't1' }
    usePlaygroundStore.getState().addMessage(userMsg)
    usePlaygroundStore.getState().updateLastAgentMessage('Tentativa inválida')
    const { messages } = usePlaygroundStore.getState()
    expect(messages[0].content).toBe('Oi')
  })

  it('updateLastAgentMessage não modifica mensagens anteriores', () => {
    const msg1: PlaygroundMessage = { id: 'm1', role: 'user', content: 'Oi', timestamp: 't1' }
    const msg2: PlaygroundMessage = { id: 'm2', role: 'agent', content: '', timestamp: 't2' }
    usePlaygroundStore.getState().addMessage(msg1)
    usePlaygroundStore.getState().addMessage(msg2)
    usePlaygroundStore.getState().updateLastAgentMessage('Novo conteúdo')
    const { messages } = usePlaygroundStore.getState()
    expect(messages[0].content).toBe('Oi')
  })

  // revealStep
  it('revealStep adiciona step ao array revealedSteps', () => {
    const step: PlaygroundTraceStep = {
      id: 'step-1',
      type: 'tool_call',
      name: 'search_web',
      latencyMs: 200,
      body: '{"query":"test"}',
      revealAt: 0.3,
    }
    usePlaygroundStore.getState().revealStep(step)
    const { revealedSteps } = usePlaygroundStore.getState()
    expect(revealedSteps).toHaveLength(1)
    expect(revealedSteps[0]).toEqual(step)
  })

  // addMetrics
  it('addMetrics adiciona entrada ao array metrics', () => {
    const entry: PlaygroundMetrics = {
      exchangeIndex: 1,
      inputTokens: 128,
      outputTokens: 47,
      cost: '$0.0012',
    }
    usePlaygroundStore.getState().addMetrics(entry)
    const { metrics } = usePlaygroundStore.getState()
    expect(metrics).toHaveLength(1)
    expect(metrics[0]).toEqual(entry)
  })

  // incrementMockIndex
  it('incrementMockIndex aumenta mockIndex em exatamente 1', () => {
    usePlaygroundStore.getState().incrementMockIndex()
    expect(usePlaygroundStore.getState().mockIndex).toBe(1)
  })

  it('incrementMockIndex chamado 3 vezes resulta em mockIndex === 3', () => {
    usePlaygroundStore.getState().incrementMockIndex()
    usePlaygroundStore.getState().incrementMockIndex()
    usePlaygroundStore.getState().incrementMockIndex()
    expect(usePlaygroundStore.getState().mockIndex).toBe(3)
  })

  // clearConversation (PLAY-06)
  it('clearConversation esvazia messages, revealedSteps e metrics', () => {
    const msg: PlaygroundMessage = { id: 'm1', role: 'user', content: 'Oi', timestamp: 't1' }
    const step: PlaygroundTraceStep = { id: 's1', type: 'llm_thinking', name: 'thinking', latencyMs: 100, body: 'pensando', revealAt: 0.1 }
    const metrics: PlaygroundMetrics = { exchangeIndex: 1, inputTokens: 50, outputTokens: 20, cost: '$0.0005' }
    usePlaygroundStore.getState().addMessage(msg)
    usePlaygroundStore.getState().revealStep(step)
    usePlaygroundStore.getState().addMetrics(metrics)
    usePlaygroundStore.getState().clearConversation()
    const state = usePlaygroundStore.getState()
    expect(state.messages).toEqual([])
    expect(state.revealedSteps).toEqual([])
    expect(state.metrics).toEqual([])
  })

  it('clearConversation preserva agentId (PLAY-06)', () => {
    usePlaygroundStore.getState().setAgentId('agent-abc')
    usePlaygroundStore.getState().clearConversation()
    expect(usePlaygroundStore.getState().agentId).toBe('agent-abc')
  })

  it('clearConversation preserva mockIndex (PLAY-06)', () => {
    usePlaygroundStore.getState().incrementMockIndex()
    usePlaygroundStore.getState().incrementMockIndex()
    usePlaygroundStore.getState().clearConversation()
    expect(usePlaygroundStore.getState().mockIndex).toBe(2)
  })
})
