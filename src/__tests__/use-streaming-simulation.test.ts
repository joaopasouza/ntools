import { renderHook, act } from '@testing-library/react'
import { vi, beforeEach, afterEach, describe, it, expect } from 'vitest'
import { useStreamingSimulation } from '@/hooks/use-streaming-simulation'
import { mockPlaygroundResponses } from '@/lib/mock/playground-responses'

// Resposta determinística com 5 caracteres para testes precisos de threshold
// charIndex/5 = progress
// step1 revealAt 0.4 → revela em charIndex 2 (progress = 2/5 = 0.4)
// step2 revealAt 0.8 → revela em charIndex 4 (progress = 4/5 = 0.8)
const deterministicResponse = {
  text: 'ABCDE',
  steps: [
    { type: 'tool_call' as const, name: 'first_step', latencyMs: 100, body: '{"key":"val"}', revealAt: 0.4 },
    { type: 'llm_thinking' as const, name: 'second_step', latencyMs: 50, body: 'thinking here', revealAt: 0.8 },
  ],
  metrics: { inputTokens: 10, outputTokens: 5, cost: '$0.0001' },
}

// Resposta determinística com apenas 1 step para testar flush final
const responseWithLateStep = {
  text: 'ABCDE',
  steps: [
    // revealAt 0.99 → não revelado até o flush final
    { type: 'tool_result' as const, name: 'late_step', latencyMs: 30, body: '{}', revealAt: 0.99 },
  ],
  metrics: { inputTokens: 5, outputTokens: 3, cost: '$0.0001' },
}

describe('useStreamingSimulation', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  // PLAY-02: onChar é chamado com substring cumulativa crescente
  it('onChar recebe substring cumulativa a cada tick de 20ms (PLAY-02)', () => {
    const { result } = renderHook(() => useStreamingSimulation())
    const onChar = vi.fn()
    const onStepReveal = vi.fn()
    const onComplete = vi.fn()

    act(() => {
      result.current.start(deterministicResponse, { onChar, onStepReveal, onComplete })
    })

    // Tick 1: 20ms
    act(() => { vi.advanceTimersByTime(20) })
    expect(onChar).toHaveBeenCalledTimes(1)
    expect(onChar).toHaveBeenLastCalledWith('A')

    // Tick 2: 40ms total
    act(() => { vi.advanceTimersByTime(20) })
    expect(onChar).toHaveBeenCalledTimes(2)
    expect(onChar).toHaveBeenLastCalledWith('AB')

    // Tick 3: 60ms total
    act(() => { vi.advanceTimersByTime(20) })
    expect(onChar).toHaveBeenLastCalledWith('ABC')
  })

  // PLAY-04: steps revelados na ordem correta pelo threshold revealAt
  it('revela steps em ordem crescente de revealAt no threshold correto (PLAY-04)', () => {
    const { result } = renderHook(() => useStreamingSimulation())
    const onChar = vi.fn()
    const onStepReveal = vi.fn()
    const onComplete = vi.fn()

    act(() => {
      result.current.start(deterministicResponse, { onChar, onStepReveal, onComplete })
    })

    // Após tick 1 (charIndex=1, progress=0.2): nenhum step revelado
    act(() => { vi.advanceTimersByTime(20) })
    expect(onStepReveal).toHaveBeenCalledTimes(0)

    // Após tick 2 (charIndex=2, progress=0.4): step1 revelado (revealAt=0.4)
    act(() => { vi.advanceTimersByTime(20) })
    expect(onStepReveal).toHaveBeenCalledTimes(1)
    expect(onStepReveal).toHaveBeenLastCalledWith(expect.objectContaining({ name: 'first_step' }))

    // Após tick 3 (charIndex=3, progress=0.6): sem novo step
    act(() => { vi.advanceTimersByTime(20) })
    expect(onStepReveal).toHaveBeenCalledTimes(1)

    // Após tick 4 (charIndex=4, progress=0.8): step2 revelado (revealAt=0.8)
    act(() => { vi.advanceTimersByTime(20) })
    expect(onStepReveal).toHaveBeenCalledTimes(2)
    expect(onStepReveal).toHaveBeenLastCalledWith(expect.objectContaining({ name: 'second_step' }))
  })

  // PLAY-04: steps com revealAt desordenado no array são ordenados antes de revelar
  it('revela steps em ordem ascendente mesmo se array vier desordenado', () => {
    const { result } = renderHook(() => useStreamingSimulation())
    const onStepReveal = vi.fn()
    const onComplete = vi.fn()

    const outOfOrderResponse = {
      text: 'ABCDE',
      steps: [
        // Ordem invertida no array — deve revelar step_low antes de step_high
        { type: 'llm_thinking' as const, name: 'step_high', latencyMs: 50, body: 'later', revealAt: 0.8 },
        { type: 'tool_call' as const, name: 'step_low', latencyMs: 100, body: '{}', revealAt: 0.4 },
      ],
      metrics: { inputTokens: 10, outputTokens: 5, cost: '$0.0001' },
    }

    act(() => {
      result.current.start(outOfOrderResponse, { onChar: vi.fn(), onStepReveal, onComplete })
    })

    // Tick 2: progress = 0.4 → step_low (revealAt 0.4) revelado primeiro
    act(() => { vi.advanceTimersByTime(40) })
    expect(onStepReveal).toHaveBeenCalledTimes(1)
    expect(onStepReveal).toHaveBeenLastCalledWith(expect.objectContaining({ name: 'step_low' }))

    // Tick 4: progress = 0.8 → step_high (revealAt 0.8) revelado segundo
    act(() => { vi.advanceTimersByTime(40) })
    expect(onStepReveal).toHaveBeenCalledTimes(2)
    expect(onStepReveal).toHaveBeenLastCalledWith(expect.objectContaining({ name: 'step_high' }))
  })

  // PLAY-01: onComplete disparado exatamente uma vez ao final do streaming
  it('onComplete é chamado exatamente uma vez após todos os chars (PLAY-01)', () => {
    const { result } = renderHook(() => useStreamingSimulation())
    const onComplete = vi.fn()

    act(() => {
      result.current.start(deterministicResponse, { onChar: vi.fn(), onStepReveal: vi.fn(), onComplete })
    })

    // 5 chars × 20ms + 1 tick para o else-branch = 120ms
    act(() => { vi.advanceTimersByTime(120) })
    expect(onComplete).toHaveBeenCalledTimes(1)
  })

  it('onComplete não é chamado antes do texto completo ser revelado', () => {
    const { result } = renderHook(() => useStreamingSimulation())
    const onComplete = vi.fn()

    act(() => {
      result.current.start(deterministicResponse, { onChar: vi.fn(), onStepReveal: vi.fn(), onComplete })
    })

    // Avança apenas 3 ticks (60ms) — texto ainda não completo
    act(() => { vi.advanceTimersByTime(60) })
    expect(onComplete).not.toHaveBeenCalled()
  })

  // Step com revealAt alto é revelado no último tick de char (progress = 1.0)
  it('step com revealAt 0.99 é revelado no último tick de char (progress = 1.0)', () => {
    const { result } = renderHook(() => useStreamingSimulation())
    const onStepReveal = vi.fn()
    const onComplete = vi.fn()

    act(() => {
      result.current.start(responseWithLateStep, { onChar: vi.fn(), onStepReveal, onComplete })
    })

    // Após 4 ticks (80ms): charIndex=4, progress=4/5=0.8 — revealAt 0.99 não atingido
    act(() => { vi.advanceTimersByTime(80) })
    expect(onStepReveal).toHaveBeenCalledTimes(0)

    // Tick 5 (100ms): charIndex=5, progress=5/5=1.0 → 0.99 <= 1.0 → late_step revelado
    act(() => { vi.advanceTimersByTime(20) })
    expect(onStepReveal).toHaveBeenCalledTimes(1)
    expect(onStepReveal).toHaveBeenCalledWith(expect.objectContaining({ name: 'late_step' }))

    // Tick 6 (120ms): else branch → onComplete (revealedCount já = steps.length, sem flush)
    act(() => { vi.advanceTimersByTime(20) })
    expect(onComplete).toHaveBeenCalledTimes(1)
  })

  // Chamando start() novamente cancela o intervalo anterior
  it('chamar start() duas vezes não duplica os callbacks (reinicia streaming)', () => {
    const { result } = renderHook(() => useStreamingSimulation())
    const onChar1 = vi.fn()
    const onChar2 = vi.fn()
    const onComplete1 = vi.fn()
    const onComplete2 = vi.fn()

    act(() => {
      result.current.start(deterministicResponse, { onChar: onChar1, onStepReveal: vi.fn(), onComplete: onComplete1 })
    })

    // Avança 1 tick
    act(() => { vi.advanceTimersByTime(20) })
    expect(onChar1).toHaveBeenCalledTimes(1)

    // Inicia de novo com callbacks diferentes — cancela o primeiro
    act(() => {
      result.current.start(deterministicResponse, { onChar: onChar2, onStepReveal: vi.fn(), onComplete: onComplete2 })
    })

    // Avança tempo suficiente para completar o segundo streaming
    act(() => { vi.advanceTimersByTime(120) })

    // onChar1 não deve ter sido chamado após o restart (apenas 1 call antes)
    expect(onChar1).toHaveBeenCalledTimes(1)
    // onChar2 deve ter sido chamado para todos os 5 chars
    expect(onChar2).toHaveBeenCalledTimes(5)
    // onComplete1 nunca foi chamado (intervalo cancelado antes)
    expect(onComplete1).not.toHaveBeenCalled()
    // onComplete2 foi chamado uma vez
    expect(onComplete2).toHaveBeenCalledTimes(1)
  })

  // stop() limpa o intervalo
  it('stop() interrompe o streaming e onChar para de ser chamado', () => {
    const { result } = renderHook(() => useStreamingSimulation())
    const onChar = vi.fn()
    const onComplete = vi.fn()

    act(() => {
      result.current.start(deterministicResponse, { onChar, onStepReveal: vi.fn(), onComplete })
    })

    act(() => { vi.advanceTimersByTime(40) }) // 2 ticks
    expect(onChar).toHaveBeenCalledTimes(2)

    act(() => { result.current.stop() })

    act(() => { vi.advanceTimersByTime(100) }) // mais tempo — não deve chamar mais
    expect(onChar).toHaveBeenCalledTimes(2) // ainda 2, não cresceu
    expect(onComplete).not.toHaveBeenCalled()
  })

  // Validação do pool de respostas mockadas
  it('mockPlaygroundResponses tem entre 4 e 6 entradas', () => {
    expect(mockPlaygroundResponses.length).toBeGreaterThanOrEqual(4)
    expect(mockPlaygroundResponses.length).toBeLessThanOrEqual(6)
  })

  it('todas as entradas de mockPlaygroundResponses têm text.length entre 75 e 150 chars', () => {
    for (const response of mockPlaygroundResponses) {
      expect(response.text.length).toBeGreaterThanOrEqual(75)
      expect(response.text.length).toBeLessThanOrEqual(150)
    }
  })

  it('cada entrada de mockPlaygroundResponses tem pelo menos 1 step', () => {
    for (const response of mockPlaygroundResponses) {
      expect(response.steps.length).toBeGreaterThanOrEqual(1)
    }
  })
})
