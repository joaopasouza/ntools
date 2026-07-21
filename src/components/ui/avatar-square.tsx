'use client'
// src/components/ui/avatar-square.tsx
// Componente compartilhado de avatar quadrado com iniciais e cor determinística.
// Extraído de agent-card.tsx — sem duplicação (RESEARCH Pitfall 3).
import { cn } from '@/lib/utils'
import { getAvatarColor, getAvatarInitials } from '@/lib/utils/agent-avatar'

interface AvatarSquareProps {
  name: string
  id: string
  className?: string
}

export function AvatarSquare({ name, id, className }: AvatarSquareProps) {
  const initials = getAvatarInitials(name)
  const color = getAvatarColor(id)
  return (
    <div
      className={cn(
        'flex size-9 items-center justify-center rounded-md text-sm font-bold shrink-0',
        color.bg,
        color.text,
        className
      )}
    >
      {initials}
    </div>
  )
}
