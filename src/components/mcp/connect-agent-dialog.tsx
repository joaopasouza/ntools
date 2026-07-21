'use client'
// src/components/mcp/connect-agent-dialog.tsx
// Dialog "Connect to Agent" (D-10): lista agentes do useAgentStore (leitura cross-store, unidirecional)
// e chama connectAgentToServer no useMcpStore ao confirmar.
// Estado local do form em useState — NUNCA Zustand (Anti-Pattern/Pitfall 3).
// Agentes já conectados: opacity-50 cursor-not-allowed, disabled (Pitfall 5).
import { useState } from 'react'
import { Check } from 'lucide-react'
import { toast } from 'sonner'
import { AvatarSquare } from '@/components/ui/avatar-square'
import { Badge } from '@/components/ui/badge'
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
import { useAgentStore } from '@/stores/use-agent-store'
import { useMcpStore } from '@/stores/use-mcp-store'

const agentStatusConfig: Record<string, { label: string; className: string }> = {
  active: { label: 'Active', className: 'bg-green-500/15 text-green-500 hover:bg-green-500/15' },
  draft: { label: 'Draft', className: 'bg-slate-400/15 text-slate-400 hover:bg-slate-400/15' },
  inactive: { label: 'Inactive', className: 'bg-amber-500/15 text-amber-500 hover:bg-amber-500/15' },
}

interface ConnectAgentDialogProps {
  serverId: string
  connectedAgents: string[]
}

export function ConnectAgentDialog({ serverId, connectedAgents }: ConnectAgentDialogProps) {
  const agents = useAgentStore((s) => s.agents)
  const connectAgentToServer = useMcpStore((s) => s.connectAgentToServer)

  const [open, setOpen] = useState(false)
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null)

  function handleConnect() {
    if (!selectedAgentId) return
    const agent = agents.find((a) => a.id === selectedAgentId)
    if (!agent) return

    connectAgentToServer(serverId, selectedAgentId)
    setOpen(false)
    setSelectedAgentId(null)
    toast.success(`Server connected to ${agent.name}`)
  }

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen)
    if (!nextOpen) {
      setSelectedAgentId(null)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={<Button />}>Connect to Agent</DialogTrigger>

      <DialogContent className="max-w-sm" showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>Connect to Agent</DialogTitle>
          <DialogDescription>Select an agent to connect this server to.</DialogDescription>
        </DialogHeader>

        {/* Lista de agentes com scroll — conectados ficam dimmed e disabled */}
        <ScrollArea className="max-h-64">
          {agents.length === 0 ? (
            <p className="px-3 py-4 text-sm text-muted-foreground text-center">
              No agents available. Create an agent first.
            </p>
          ) : (
          <div className="flex flex-col gap-1 py-1">
            {agents.map((agent) => {
              const isConnected = connectedAgents.includes(agent.id)
              const isSelected = selectedAgentId === agent.id
              const statusCfg = agentStatusConfig[agent.status] ?? {
                label: agent.status,
                className: 'bg-slate-400/15 text-slate-400 hover:bg-slate-400/15',
              }

              return (
                <button
                  key={agent.id}
                  type="button"
                  disabled={isConnected}
                  onClick={() => !isConnected && setSelectedAgentId(agent.id)}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-md px-3 py-2 text-left transition-colors',
                    isConnected
                      ? 'opacity-50 cursor-not-allowed'
                      : 'hover:bg-muted/50 cursor-pointer',
                    isSelected && 'bg-secondary ring-1 ring-primary'
                  )}
                >
                  <AvatarSquare name={agent.name} id={agent.id} className="size-7" />
                  <span className="flex-1 text-sm font-medium">{agent.name}</span>
                  {isConnected ? (
                    <Check size={14} className="text-muted-foreground shrink-0" />
                  ) : (
                    <Badge variant="secondary" className={cn('text-xs', statusCfg.className)}>
                      {statusCfg.label}
                    </Badge>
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
          <Button disabled={!selectedAgentId} onClick={handleConnect}>
            Connect
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
