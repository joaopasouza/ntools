// src/app/(platform)/agents/page.tsx
// Thin Server Component wrapper — delegates to AgentsList client component.
// Padding matches the dashboard page-level spacing (px-8 py-8 per UI-SPEC xl token).
import { AgentsList } from '@/components/agents/agents-list'

export default function AgentsPage() {
  return (
    <div className="px-8 py-8">
      <AgentsList />
    </div>
  )
}
