'use client'
// src/components/playground/trace-panel.tsx
// Painel direito com tabs Trace/Metrics/Agent + header com toggle de colapso.
// isCollapsed e onToggleCollapse são controlados pelo playground-client via
// ImperativePanelHandle (react-resizable-panels Pattern 4).
import { useRef, useEffect } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { usePlaygroundStore } from '@/stores/use-playground-store'
import type { Agent } from '@/types/agent'
import { TraceStepCard } from './trace-step-card'
import { MetricsPanel } from './metrics-panel'

interface TracePanelProps {
  isCollapsed: boolean
  onToggleCollapse: () => void
  agent?: Agent | null
}

const statusStyles: Record<Agent['status'], string> = {
  active: 'bg-green-500/15 text-green-500',
  draft: 'bg-slate-400/15 text-slate-400',
  inactive: 'bg-amber-500/15 text-amber-500',
}

export function TracePanel({ isCollapsed, onToggleCollapse, agent }: TracePanelProps) {
  const revealedSteps = usePlaygroundStore((s) => s.revealedSteps)
  const bottomRef = useRef<HTMLDivElement>(null)

  // Auto-scroll ao bottom quando novos steps são revelados (RESEARCH Open Question 3)
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [revealedSteps.length])

  return (
    <div className="flex flex-col overflow-hidden h-full">
      {/* Cabeçalho do painel */}
      <div className="bg-card border-b border-border h-10 flex items-center justify-between px-4 shrink-0">
        <span className="text-xs text-muted-foreground font-medium">Analysis</span>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onToggleCollapse}
          title={isCollapsed ? 'Expand trace panel' : 'Collapse trace panel'}
          aria-label={isCollapsed ? 'Expand trace panel' : 'Collapse trace panel'}
        >
          {isCollapsed ? (
            <ChevronLeft className="size-4" />
          ) : (
            <ChevronRight className="size-4" />
          )}
        </Button>
      </div>

      {/* Tabs: Trace / Metrics */}
      <Tabs
        defaultValue="trace"
        className="flex flex-col flex-1 min-h-0"
      >
        <TabsList
          variant="line"
          className="w-full justify-start rounded-none border-b border-border px-4 h-9 shrink-0"
        >
          <TabsTrigger value="trace">Trace</TabsTrigger>
          <TabsTrigger value="metrics">Metrics</TabsTrigger>
          <TabsTrigger value="agent">Agent</TabsTrigger>
        </TabsList>

        {/* Aba Trace: lista de steps revelados progressivamente */}
        <TabsContent value="trace" className="flex-1 overflow-y-auto m-0">
          <div className="flex flex-col gap-2 p-3">
            {revealedSteps.length === 0 ? (
              <div className="flex items-center justify-center py-8">
                <p className="text-sm text-muted-foreground text-center">
                  No trace steps yet. Send a message to see execution.
                </p>
              </div>
            ) : (
              revealedSteps.map((step) => (
                <TraceStepCard key={step.id} step={step} />
              ))
            )}
            {/* Âncora para auto-scroll ao último step */}
            <div ref={bottomRef} />
          </div>
        </TabsContent>

        {/* Aba Metrics: tokens por exchange + total de sessão */}
        <TabsContent value="metrics" className="flex-1 overflow-y-auto m-0">
          <MetricsPanel />
        </TabsContent>

        {/* Aba Agent: informações do agente selecionado */}
        <TabsContent value="agent" className="flex-1 overflow-y-auto m-0">
          {!agent ? (
            <div className="flex items-center justify-center py-8 px-4">
              <p className="text-sm text-muted-foreground text-center">
                No agent selected. Choose an agent to see its details.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-5 p-4">
              <Field label="Name" value={agent.name} />
              <Field label="Model" value={agent.model} mono />
              <div>
                <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Status</span>
                <div className="mt-1">
                  <Badge
                    variant="secondary"
                    className={statusStyles[agent.status]}
                  >
                    {agent.status}
                  </Badge>
                </div>
              </div>
              <Field
                label="Created"
                value={new Date(agent.createdAt).toLocaleDateString(undefined, {
                  year: 'numeric', month: 'short', day: 'numeric',
                })}
              />
              {agent.tools.length > 0 && (
                <Field label="Tools" value={agent.tools.join(', ')} mono />
              )}
              <Field label="System Prompt" value={agent.systemPrompt} multiline />
              {agent.userPrompt && (
                <Field label="User Prompt" value={agent.userPrompt} multiline />
              )}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}

function Field({
  label,
  value,
  mono = false,
  multiline = false,
}: {
  label: string
  value: string
  mono?: boolean
  multiline?: boolean
}) {
  return (
    <div>
      <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </span>
      <p
        className={[
          'mt-1 text-sm text-foreground',
          mono ? 'font-mono' : '',
          multiline ? 'whitespace-pre-wrap break-words' : 'truncate',
        ].join(' ')}
      >
        {value}
      </p>
    </div>
  )
}
