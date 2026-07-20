'use client'
// src/components/playground/playground-header.tsx
// Header fixo do playground: nome do agente + badge de modelo.
// Slot direito: Clear (AlertDialog confirm → clearConversation) + Back to editor.
import Link from 'next/link'
import type { Agent } from '@/types/agent'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { usePlaygroundStore } from '@/stores/use-playground-store'
import { cn } from '@/lib/utils'

interface PlaygroundHeaderProps {
  agent: Agent | undefined | null
}

export function PlaygroundHeader({ agent }: PlaygroundHeaderProps) {
  function handleClear() {
    usePlaygroundStore.getState().clearConversation()
  }

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-card px-4">
      <div className="flex items-center gap-3">
        {agent ? (
          <>
            <h1 className="text-base font-semibold text-foreground">
              {agent.name}
            </h1>
            <Badge variant="secondary">{agent.model}</Badge>
          </>
        ) : (
          <h1 className="text-base font-semibold text-muted-foreground">
            Playground
          </h1>
        )}
      </div>

      {/* Slot direito: Clear + Back to editor — apenas quando agente selecionado */}
      {agent && (
        <div className="flex items-center gap-2">
          {/* Back to editor */}
          <Link
            href={`/agents/${agent.id}/edit`}
            className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }))}
          >
            Back to editor
          </Link>

          {/* Clear conversation — guarded by AlertDialog (T-03-05: PLAY-06) */}
          <AlertDialog>
            <AlertDialogTrigger
              className={cn(
                buttonVariants({ variant: 'ghost', size: 'sm' }),
                'hover:text-destructive hover:bg-destructive/10'
              )}
            >
              Clear
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Clear conversation?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will erase all messages, trace steps, and metrics. This cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction variant="destructive" onClick={handleClear}>
                  Clear conversation
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      )}
    </header>
  )
}
