import PlaygroundClient from '@/components/playground/playground-client'

interface Props {
  params: Promise<{ agentId: string }>
}

export default async function PlaygroundAgentPage({ params }: Props) {
  const { agentId } = await params
  return <PlaygroundClient agentId={agentId} />
}
