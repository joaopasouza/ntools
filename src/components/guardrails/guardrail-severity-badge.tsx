'use client'
import { Badge } from '@/components/ui/badge'
import type { GuardrailSeverity } from '@/types/guardrail'

const severityStyles: Record<GuardrailSeverity, string> = {
  low:    'bg-green-500/10 text-green-400 border-green-500/20',
  medium: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
  high:   'bg-red-500/10 text-red-400 border-red-500/20',
}

const severityLabels: Record<GuardrailSeverity, string> = {
  low:    'Low',
  medium: 'Medium',
  high:   'High',
}

export function GuardrailSeverityBadge({ severity }: { severity: GuardrailSeverity }) {
  return (
    <Badge variant="outline" className={severityStyles[severity]}>
      {severityLabels[severity]}
    </Badge>
  )
}
