export type GuardrailCategory = 'content' | 'language' | 'format' | 'behavior' | 'privacy'
export type GuardrailSeverity = 'low' | 'medium' | 'high'

export type Guardrail = {
  id: string
  name: string
  description: string
  category: GuardrailCategory
  severity: GuardrailSeverity
  rule: string
  connectedAgents: string[]
}
