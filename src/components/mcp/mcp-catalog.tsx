'use client'
// src/components/mcp/mcp-catalog.tsx
// Grid catalog da página /mcp: busca, empty states, AddServerDialog.
// Espelha a estrutura de agents-list.tsx.
import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { AddServerDialog } from '@/components/mcp/add-server-dialog'
import { McpCard } from '@/components/mcp/mcp-card'
import { useMcpStore } from '@/stores/use-mcp-store'

export function McpCatalog() {
  const servers = useMcpStore((s) => s.servers)
  const [search, setSearch] = useState('')

  const filteredServers = servers.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div>
      {/* Page header: título + CTA primário (D-03) */}
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-semibold text-foreground">MCP Servers</h1>
        <AddServerDialog />
      </div>

      {/* Toolbar de busca — visível apenas quando há servidores */}
      {servers.length > 0 && (
        <div className="flex items-center gap-3 mb-6">
          <Input
            placeholder="Search servers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-xs"
          />
        </div>
      )}

      {servers.length === 0 ? (
        /* Empty state — 0 servidores (UI-SPEC Copywriting Contract) */
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <h2 className="text-lg font-semibold text-foreground mb-2">No MCP servers yet</h2>
          <p className="text-sm text-muted-foreground mb-6">
            Add your first MCP server to connect tools to your agents.
          </p>
          <p className="text-sm text-muted-foreground">
            Use the <strong>+ Add Server</strong> button above to get started.
          </p>
        </div>
      ) : filteredServers.length === 0 ? (
        /* Empty state filtrado — busca sem resultados */
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <h2 className="text-lg font-semibold text-foreground mb-2">
            No servers match your search
          </h2>
          <p className="text-sm text-muted-foreground">
            Try adjusting your search criteria.
          </p>
        </div>
      ) : (
        /* Grid responsivo — mirrors agents-list.tsx grid classes */
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {filteredServers.map((server) => (
            <McpCard key={server.id} server={server} />
          ))}
        </div>
      )}
    </div>
  )
}
