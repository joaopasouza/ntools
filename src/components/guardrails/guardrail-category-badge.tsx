'use client'
import { Badge } from '@/components/ui/badge'
import type { GuardrailCategory } from '@/types/guardrail'

const categoryStyles: Record<GuardrailCategory, string> = {
  content:  'bg-red-500/10 text-red-400 border-red-500/20',
  language: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  format:   'bg-zinc-500/10 text-zinc-400 border-zinc-500/20',
  behavior: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
  privacy:  'bg-purple-500/10 text-purple-400 border-purple-500/20',
}

const categoryLabels: Record<GuardrailCategory, string> = {
  content:  'Content',
  language: 'Language',
  format:   'Format',
  behavior: 'Behavior',
  privacy:  'Privacy',
}

export function GuardrailCategoryBadge({ category }: { category: GuardrailCategory }) {
  return (
    <Badge variant="outline" className={categoryStyles[category]}>
      {categoryLabels[category]}
    </Badge>
  )
}
