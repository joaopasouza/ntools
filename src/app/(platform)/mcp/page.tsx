// src/app/(platform)/mcp/page.tsx — Server Component (sem "use client")
// Rota /mcp: renderiza o catálogo de servidores MCP.
import { McpCatalog } from '@/components/mcp/mcp-catalog'

export default function McpPage() {
  return (
    <div className="px-8 py-8">
      <McpCatalog />
    </div>
  )
}
