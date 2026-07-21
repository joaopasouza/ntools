// src/app/(platform)/mcp/[id]/page.tsx
// Rota dinâmica do detalhe do servidor MCP.
// Server Component: recebe params como Promise (Next.js 15) e renderiza McpDetail.
import { McpDetail } from '@/components/mcp/mcp-detail'

interface McpDetailPageProps {
  params: Promise<{ id: string }>
}

export default async function McpDetailPage({ params }: McpDetailPageProps) {
  const { id } = await params
  return <McpDetail serverId={id} />
}
