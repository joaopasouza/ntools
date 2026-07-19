'use client'
import dynamic from 'next/dynamic'

const AgentEditorClient = dynamic(
  () => import('@/components/editor/agent-editor-client'),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full items-center justify-center">
        <span className="text-muted-foreground text-sm">Loading editor…</span>
      </div>
    ),
  }
)

export default function AgentEditorDynamic({ agentId }: { agentId?: string }) {
  return <AgentEditorClient agentId={agentId} />
}
