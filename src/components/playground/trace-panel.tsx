'use client'
// src/components/playground/trace-panel.tsx
// Painel direito com tabs Trace/Metrics + header com toggle de colapso.
// isCollapsed e onToggleCollapse são controlados pelo playground-client via
// ImperativePanelHandle (react-resizable-panels Pattern 4).
import { useRef, useEffect } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { usePlaygroundStore } from '@/stores/use-playground-store'
import { TraceStepCard } from './trace-step-card'
import { MetricsPanel } from './metrics-panel'

interface TracePanelProps {
  isCollapsed: boolean
  onToggleCollapse: () => void
}

export function TracePanel({ isCollapsed, onToggleCollapse }: TracePanelProps) {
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
      </Tabs>
    </div>
  )
}
