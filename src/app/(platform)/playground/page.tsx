import PlaygroundClient from '@/components/playground/playground-client'

export default async function PlaygroundPage({
  searchParams,
}: {
  searchParams: Promise<{ agentId?: string }>
}) {
  const { agentId } = await searchParams
  return <PlaygroundClient agentId={agentId} />
}
