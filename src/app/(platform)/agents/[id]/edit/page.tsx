// src/app/(platform)/agents/[id]/edit/page.tsx — Server Component (NO "use client")
// AgentEditorDynamic is a Client Component that wraps next/dynamic with ssr:false.
// ssr:false is not allowed directly in Server Components (Next.js App Router restriction).
import AgentEditorDynamic from '@/components/editor/agent-editor-dynamic'

export default async function AgentEditorPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  // Next.js 15: params is a Promise — must be awaited (PATTERNS edit/page.tsx)
  const { id } = await params
  return <AgentEditorDynamic agentId={id} />
}
