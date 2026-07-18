// src/app/(platform)/agents/[id]/edit/page.tsx — Server Component (NO "use client")
// CodeMirror uses browser APIs (navigator, window) in module scope.
// next/dynamic with ssr:false must be defined in the Server Component page
// so the dynamic import boundary is at the page level (RESEARCH Pattern 1 / Pitfall 2).
// Placing it inside the Client Component would not prevent SSR of that component.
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

export default async function AgentEditorPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  // Next.js 15: params is a Promise — must be awaited (PATTERNS edit/page.tsx)
  const { id } = await params
  return <AgentEditorClient agentId={id} />
}
