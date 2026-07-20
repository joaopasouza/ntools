'use client'
// src/components/playground/playground-header.tsx
// Header fixo do playground: nome do agente + badge de modelo.
// Slot direito vazio aqui — Plan 03 adiciona Clear + Back-to-editor.
import type { Agent } from '@/types/agent'
import { Badge } from '@/components/ui/badge'

interface PlaygroundHeaderProps {
  agent: Agent | undefined | null
}

export function PlaygroundHeader({ agent }: PlaygroundHeaderProps) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-card px-4">
      <div className="flex items-center gap-3">
        {agent ? (
          <>
            <h1 className="text-base font-semibold text-foreground">
              {agent.name}
            </h1>
            <Badge variant="secondary">{agent.model}</Badge>
          </>
        ) : (
          <h1 className="text-base font-semibold text-muted-foreground">
            Playground
          </h1>
        )}
      </div>
      {/* Slot direito: Plan 03 adiciona Clear + Back-to-editor */}
      <div className="flex items-center gap-2" />
    </header>
  )
}
