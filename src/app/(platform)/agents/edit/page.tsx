import AgentEditorDynamic from '@/components/editor/agent-editor-dynamic'

export default async function AgentEditPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>
}) {
  const { id } = await searchParams
  return <AgentEditorDynamic agentId={id} />
}
