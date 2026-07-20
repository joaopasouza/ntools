'use client'
// src/components/editor/yaml-json-toggle.tsx
// YAML/JSON pill switcher for the editor mode toggle.
// UI-SPEC Pattern 3: active pill bg-secondary text-foreground font-medium,
// inactive text-muted-foreground hover:text-foreground, labels uppercase.
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import type { EditorMode } from '@/lib/editor/yaml-parser'

interface YamlJsonToggleProps {
  mode: EditorMode
  onModeChange: (mode: EditorMode) => void
  actions?: ReactNode
}

export function YamlJsonToggle({ mode, onModeChange, actions }: YamlJsonToggleProps) {
  return (
    <div className="flex items-center justify-between px-3 py-2 border-b border-border shrink-0">
      <div className="flex items-center gap-1">
        {(['yaml', 'json'] as const).map((m) => (
          <button
            key={m}
            type="button"
            className={cn(
              'px-3 py-1 rounded-full text-sm transition-colors',
              mode === m
                ? 'bg-secondary text-foreground font-medium'
                : 'text-muted-foreground hover:text-foreground'
            )}
            onClick={() => onModeChange(m)}
          >
            {m.toUpperCase()}
          </button>
        ))}
      </div>
      {actions && <div className="flex items-center gap-1">{actions}</div>}
    </div>
  )
}
