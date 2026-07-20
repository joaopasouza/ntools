// src/app/(platform)/agents/new/page.tsx — Server Component (NO "use client")
// Rota estática /agents/new — Next.js App Router prioriza rota estática sobre [id].
// AgentEditorDynamic sem agentId = modo criação (formulário em branco).
import AgentEditorDynamic from '@/components/editor/agent-editor-dynamic'

export default function NewAgentPage() {
  return <AgentEditorDynamic />
}
