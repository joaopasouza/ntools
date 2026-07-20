'use client'
// src/components/playground/agent-selector.tsx
// Barra de seleção de agente — visível apenas quando não há agentId na URL.
// Após seleção: router.replace reescreve a URL sem reload de página.
// Usa Base UI Select (onValueChange, não asChild) — padrão shadcn base-nova.
import { useRouter } from 'next/navigation'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useAgentStore } from '@/stores/use-agent-store'

export function AgentSelector() {
  const router = useRouter()
  const agents = useAgentStore((s) => s.agents)

  return (
    <div className="sticky top-0 z-10 bg-secondary border-b border-border px-4 py-2">
      <Select
        onValueChange={(id) => router.replace(`/playground?agentId=${id}`)}
      >
        <SelectTrigger className="w-full max-w-sm">
          <SelectValue placeholder="Select an agent…" />
        </SelectTrigger>
        <SelectContent>
          {agents.map((agent) => (
            <SelectItem key={agent.id} value={agent.id}>
              {agent.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
