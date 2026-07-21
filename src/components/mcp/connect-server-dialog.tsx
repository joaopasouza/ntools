'use client'
// src/components/mcp/connect-server-dialog.tsx
// Dialog "Connect Server" (D-gl1): lista servers do useMcpStore e chama connectAgentToServer
// ao confirmar. Espelha o padrão de connect-agent-dialog.tsx, mas com direção invertida
// (lista servers, conecta server ao agente).
// Estado local do form em useState — NUNCA Zustand (Anti-Pattern/Pitfall 3).
// Servers já conectados ao agente: opacity-50 cursor-not-allowed, disabled (Pitfall 5).
import { useState } from 'react'
import { Check } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'
import { useMcpStore } from '@/stores/use-mcp-store'
import { McpStatusBadge } from '@/components/mcp/mcp-status-badge'

interface ConnectServerDialogProps {
  agentId: string
  connectedServerIds: string[]
}

export function ConnectServerDialog({ agentId, connectedServerIds }: ConnectServerDialogProps) {
  const servers = useMcpStore((s) => s.servers)
  const connectAgentToServer = useMcpStore((s) => s.connectAgentToServer)

  const [open, setOpen] = useState(false)
  const [selectedServerId, setSelectedServerId] = useState<string | null>(null)

  function handleConnect() {
    if (!selectedServerId) return
    const server = servers.find((s) => s.id === selectedServerId)
    if (!server) return

    connectAgentToServer(selectedServerId, agentId)
    setOpen(false)
    setSelectedServerId(null)
    toast.success(`Agent connected to ${server.name}`)
  }

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen)
    if (!nextOpen) {
      setSelectedServerId(null)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={<Button />}>Connect Server</DialogTrigger>

      <DialogContent className="max-w-sm" showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>Connect MCP Server</DialogTitle>
          <DialogDescription>Select a server to connect to this agent.</DialogDescription>
        </DialogHeader>

        {/* Lista de servers com scroll — já conectados ficam dimmed e disabled */}
        <ScrollArea className="max-h-64">
          {servers.length === 0 ? (
            <p className="px-3 py-4 text-sm text-muted-foreground text-center">
              No MCP servers available.
            </p>
          ) : (
            <div className="flex flex-col gap-1 py-1">
              {servers.map((server) => {
                const isConnected = connectedServerIds.includes(server.id)
                const isSelected = selectedServerId === server.id

                return (
                  <button
                    key={server.id}
                    type="button"
                    disabled={isConnected}
                    onClick={() => !isConnected && setSelectedServerId(server.id)}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-md px-3 py-2 text-left transition-colors',
                      isConnected
                        ? 'opacity-50 cursor-not-allowed'
                        : 'hover:bg-muted/50 cursor-pointer',
                      isSelected && 'bg-secondary ring-1 ring-primary'
                    )}
                  >
                    <span className="flex-1 text-sm font-medium">{server.name}</span>
                    {isConnected ? (
                      <Check size={14} className="text-muted-foreground shrink-0" />
                    ) : (
                      <McpStatusBadge status={server.status} />
                    )}
                  </button>
                )
              })}
            </div>
          )}
        </ScrollArea>

        <DialogFooter>
          {/* Discard: DialogClose com render prop (Base UI, não asChild) */}
          <DialogClose render={<Button variant="outline" />}>Discard</DialogClose>
          <Button disabled={!selectedServerId} onClick={handleConnect}>
            Connect
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
