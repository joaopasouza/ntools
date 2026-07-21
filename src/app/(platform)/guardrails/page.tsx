import { GuardrailCatalog } from '@/components/guardrails/guardrail-catalog'

export default function GuardrailsPage() {
  return (
    <div className="flex flex-col gap-6 p-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Guardrails Hub</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Safety rules and behavioral constraints available for your agents.
        </p>
      </div>
      <GuardrailCatalog />
    </div>
  )
}
