'use client'
// src/components/guardrails/connect-guardrail-dialog.tsx
// Dialog "Add Guardrail": lista guardrails do useGuardrailsStore e chama onConnect ao confirmar.
// Espelha o padrão de connect-server-dialog.tsx, adaptado para guardrails.
// Estado local do form em useState — NUNCA Zustand (Anti-Pattern/Pitfall 3).
// Guardrails já conectados ao agente: opacity-50 cursor-not-allowed, disabled (Pitfall 5).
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
import { useGuardrailsStore } from '@/stores/use-guardrails-store'
import { GuardrailCategoryBadge } from '@/components/guardrails/guardrail-category-badge'
import { GuardrailSeverityBadge } from '@/components/guardrails/guardrail-severity-badge'

interface ConnectGuardrailDialogProps {
  connectedGuardrailIds: string[]
  onConnect: (guardrailId: string) => void
}

export function ConnectGuardrailDialog({ connectedGuardrailIds, onConnect }: ConnectGuardrailDialogProps) {
  const guardrails = useGuardrailsStore((s) => s.guardrails)

  const [open, setOpen] = useState(false)
  const [selectedGuardrailId, setSelectedGuardrailId] = useState<string | null>(null)

  function handleConnect() {
    if (!selectedGuardrailId) return
    const guardrail = guardrails.find((g) => g.id === selectedGuardrailId)
    if (!guardrail) return

    onConnect(selectedGuardrailId)
    setOpen(false)
    setSelectedGuardrailId(null)
    toast.success(`Guardrail "${guardrail.name}" applied`)
  }

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen)
    if (!nextOpen) {
      setSelectedGuardrailId(null)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={<Button />}>Add Guardrail</DialogTrigger>

      <DialogContent className="max-w-sm" showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>Add Guardrail</DialogTitle>
          <DialogDescription>Select a guardrail to apply to this agent.</DialogDescription>
        </DialogHeader>

        {/* Lista de guardrails com scroll — já conectados ficam dimmed e disabled */}
        <ScrollArea className="max-h-64">
          {guardrails.length === 0 ? (
            <p className="px-3 py-4 text-sm text-muted-foreground text-center">
              No guardrails available.
            </p>
          ) : (
            <div className="flex flex-col gap-1 py-1">
              {guardrails.map((guardrail) => {
                const isConnected = connectedGuardrailIds.includes(guardrail.id)
                const isSelected = selectedGuardrailId === guardrail.id

                return (
                  <button
                    key={guardrail.id}
                    type="button"
                    disabled={isConnected}
                    onClick={() => !isConnected && setSelectedGuardrailId(guardrail.id)}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-md px-3 py-2 text-left transition-colors',
                      isConnected
                        ? 'opacity-50 cursor-not-allowed'
                        : 'hover:bg-muted/50 cursor-pointer',
                      isSelected && 'bg-secondary ring-1 ring-primary'
                    )}
                  >
                    <span className="flex-1 text-sm font-medium">{guardrail.name}</span>
                    {isConnected ? (
                      <Check size={14} className="text-muted-foreground shrink-0" />
                    ) : (
                      <>
                        <GuardrailCategoryBadge category={guardrail.category} />
                        <GuardrailSeverityBadge severity={guardrail.severity} />
                      </>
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
          <Button disabled={!selectedGuardrailId} onClick={handleConnect}>
            Connect
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
