'use client'

import { useCallback, useEffect, useRef } from 'react'
import type { MockPlaygroundResponse, MockTraceStep } from '@/lib/mock/playground-responses'

interface StreamingCallbacks {
  onChar: (content: string) => void // chamado com o conteúdo acumulado até o momento
  onStepReveal: (step: MockTraceStep) => void
  onComplete: () => void
}

export function useStreamingSimulation() {
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const stop = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [])

  // Limpa o intervalo no desmonte do componente
  useEffect(() => () => stop(), [stop])

  const start = useCallback(
    (response: MockPlaygroundResponse, callbacks: StreamingCallbacks) => {
      stop() // cancela qualquer streaming anterior

      const text = response.text
      const totalChars = text.length
      let charIndex = 0 // let em closure — evita stale closure (Pitfall 1)
      let revealedCount = 0

      // Ordena steps por revealAt crescente (defensivo — mock data deve já estar ordenado)
      const steps = [...response.steps].sort((a, b) => a.revealAt - b.revealAt)

      intervalRef.current = setInterval(() => {
        if (charIndex < totalChars) {
          charIndex++
          const content = text.slice(0, charIndex)
          callbacks.onChar(content)

          const progress = charIndex / totalChars
          // Revela steps cujo threshold foi cruzado (em ordem crescente de revealAt)
          while (
            revealedCount < steps.length &&
            steps[revealedCount].revealAt <= progress
          ) {
            callbacks.onStepReveal(steps[revealedCount])
            revealedCount++
          }
        } else {
          // Texto completo — limpa o intervalo
          clearInterval(intervalRef.current!)
          intervalRef.current = null
          // Flush de steps que não foram revelados durante o streaming
          while (revealedCount < steps.length) {
            callbacks.onStepReveal(steps[revealedCount])
            revealedCount++
          }
          callbacks.onComplete()
        }
      }, 20) // ~20ms/char; respostas 75–150 chars → 1.5–3s total (PLAY-01)
    },
    [stop]
  )

  return { start, stop }
}
