'use client'
// src/components/playground/metrics-panel.tsx
// Painel de métricas: blocos por exchange + total de sessão acumulado.
import { usePlaygroundStore } from '@/stores/use-playground-store'

export function MetricsPanel() {
  const metrics = usePlaygroundStore((s) => s.metrics)

  if (metrics.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center p-4">
        <p className="text-sm text-muted-foreground text-center">
          No metrics yet. Send a message to see token usage.
        </p>
      </div>
    )
  }

  const totalInputTokens = metrics.reduce((acc, m) => acc + m.inputTokens, 0)
  const totalOutputTokens = metrics.reduce((acc, m) => acc + m.outputTokens, 0)

  return (
    <div className="flex flex-col gap-2 p-3">
      {/* Blocos por exchange */}
      {metrics.map((m) => (
        <div
          key={m.exchangeIndex}
          className="border border-border rounded-lg bg-card px-4 py-3"
        >
          <div className="text-xs font-semibold text-muted-foreground mb-2">
            Exchange {m.exchangeIndex}
          </div>
          <div className="flex justify-between">
            <span className="text-xs text-muted-foreground">Input tokens</span>
            <span className="text-xs font-mono text-foreground">{m.inputTokens}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-xs text-muted-foreground">Output tokens</span>
            <span className="text-xs font-mono text-foreground">{m.outputTokens}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-xs text-muted-foreground">Estimated cost</span>
            <span className="text-xs font-mono text-foreground">{m.cost}</span>
          </div>
        </div>
      ))}

      {/* Rodapé com total da sessão */}
      <div className="border-t border-border pt-3 mt-1 flex justify-between items-baseline">
        <span className="text-sm font-semibold text-foreground">Session total</span>
        <div className="flex gap-3">
          <span className="text-xs font-mono text-muted-foreground">{totalInputTokens}</span>
          <span className="text-xs text-muted-foreground">/</span>
          <span className="text-xs font-mono text-muted-foreground">{totalOutputTokens}</span>
        </div>
      </div>
    </div>
  )
}
