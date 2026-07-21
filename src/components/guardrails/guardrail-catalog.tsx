'use client'
import { useState } from 'react'
import { useGuardrailsStore } from '@/stores/use-guardrails-store'
import type { GuardrailCategory } from '@/types/guardrail'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { GuardrailCategoryBadge } from './guardrail-category-badge'
import { GuardrailSeverityBadge } from './guardrail-severity-badge'

const ALL_CATEGORIES: Array<{ value: GuardrailCategory | 'all'; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'content', label: 'Content' },
  { value: 'language', label: 'Language' },
  { value: 'format', label: 'Format' },
  { value: 'behavior', label: 'Behavior' },
  { value: 'privacy', label: 'Privacy' },
]

export function GuardrailCatalog() {
  const guardrails = useGuardrailsStore((s) => s.guardrails)
  const [activeCategory, setActiveCategory] = useState<GuardrailCategory | 'all'>('all')

  const filtered = activeCategory === 'all'
    ? guardrails
    : guardrails.filter((g) => g.category === activeCategory)

  return (
    <div className="flex flex-col gap-4">
      <Tabs value={activeCategory} onValueChange={(v) => setActiveCategory(v as GuardrailCategory | 'all')}>
        <TabsList>
          {ALL_CATEGORIES.map((cat) => (
            <TabsTrigger key={cat.value} value={cat.value}>
              {cat.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {filtered.length === 0 ? (
        <p className="text-sm text-muted-foreground">No guardrails in this category.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((guardrail) => (
            <Card key={guardrail.id} className="flex flex-col gap-0">
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-sm font-semibold text-foreground leading-snug">
                    {guardrail.name}
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <GuardrailCategoryBadge category={guardrail.category} />
                    <GuardrailSeverityBadge severity={guardrail.severity} />
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mt-1">{guardrail.description}</p>
              </CardHeader>
              <CardContent className="pt-0">
                <code className="text-xs bg-muted/50 rounded p-2 block leading-relaxed text-muted-foreground">
                  {guardrail.rule}
                </code>
                <p className="text-xs text-muted-foreground mt-2">
                  {guardrail.connectedAgents.length} agent{guardrail.connectedAgents.length !== 1 ? 's' : ''} connected
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
