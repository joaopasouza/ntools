'use client'
// src/components/playground/trace-step-card.tsx
// Collapsible trace step card — local isOpen state (NUNCA Zustand, evita reset
// durante streaming — Pitfall 6 do RESEARCH.md).
import { useState } from 'react'
import { Wrench, Brain, CheckCircle, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { PlaygroundTraceStep } from '@/stores/use-playground-store'

// Mapa de ícone + cor por tipo de step
const STEP_ICONS = {
  tool_call: { icon: Wrench, color: 'text-blue-400' },
  llm_thinking: { icon: Brain, color: 'text-purple-400' },
  tool_result: { icon: CheckCircle, color: 'text-green-400' },
} as const

interface TraceStepCardProps {
  step: PlaygroundTraceStep
}

export function TraceStepCard({ step }: TraceStepCardProps) {
  const [isOpen, setIsOpen] = useState(false)
  const { icon: Icon, color } = STEP_ICONS[step.type]

  return (
    <div className="animate-in slide-in-from-top-2 duration-200 bg-card border border-border rounded-lg overflow-hidden">
      {/* Header — sempre visível; clicável para toggle */}
      <button
        type="button"
        className="flex items-center gap-2 w-full px-3 py-2 text-left"
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <Icon className={cn('size-3.5 shrink-0', color)} />
        <span className="text-sm">{step.name}</span>
        <span className="text-xs text-muted-foreground">•</span>
        <span className="text-xs text-muted-foreground">{step.latencyMs}ms</span>
        <ChevronDown
          className={cn(
            'ml-auto size-3.5 text-muted-foreground transition-transform duration-150',
            isOpen && 'rotate-180'
          )}
        />
      </button>

      {/* Body — renderizado apenas quando aberto (evita presença no DOM) */}
      {isOpen && (
        <div className="bg-accent/30 border-t border-border px-3 py-2">
          {step.type === 'llm_thinking' ? (
            <p className="text-sm text-muted-foreground italic">{step.body}</p>
          ) : (
            <pre className="font-mono text-xs text-foreground overflow-x-auto whitespace-pre-wrap">
              {step.body}
            </pre>
          )}
        </div>
      )}
    </div>
  )
}
