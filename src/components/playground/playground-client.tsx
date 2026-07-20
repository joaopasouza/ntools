'use client'
// src/components/playground/playground-client.tsx
// Root client do playground: resolve o agente (URL param ou store), implementa
// handleSend que conecta o hook de streaming ao store, e monta o split-pane.
//
// Architecture:
// - agentId via useSearchParams (Suspense boundary no RSC pai é obrigatório)
// - Agent resolvido do useAgentStore (persist via localStorage)
// - handleSend: addMessage(user) → addMessage(agent vazio) → start(response, callbacks)
// - Painel esquerdo (60%): ChatPanel
// - Painel direito (40%): TracePanel — TraceStepCard + MetricsPanel (Plan 03)
import { useRef, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels'
import type { ImperativePanelHandle } from 'react-resizable-panels'
import { ChevronLeft } from 'lucide-react'
import { useAgentStore } from '@/stores/use-agent-store'
import { usePlaygroundStore } from '@/stores/use-playground-store'
import { useStreamingSimulation } from '@/hooks/use-streaming-simulation'
import { mockPlaygroundResponses } from '@/lib/mock/playground-responses'
import { Button } from '@/components/ui/button'
import { PlaygroundHeader } from './playground-header'
import { ChatPanel } from './chat-panel'
import { AgentSelector } from './agent-selector'
import { TracePanel } from './trace-panel'

export default function PlaygroundClient() {
  const searchParams = useSearchParams()
  const agentId = searchParams.get('agentId')

  // Resolve o agente do store (persist)
  const agents = useAgentStore((s) => s.agents)
  const _hasHydrated = useAgentStore((s) => s._hasHydrated)
  const agent = _hasHydrated && agentId
    ? agents.find((a) => a.id === agentId) ?? null
    : null

  // Store selectors — um por ação para evitar re-renders desnecessários
  const messages = usePlaygroundStore((s) => s.messages)
  const addMessage = usePlaygroundStore((s) => s.addMessage)
  const updateLastAgentMessage = usePlaygroundStore((s) => s.updateLastAgentMessage)
  const revealStep = usePlaygroundStore((s) => s.revealStep)
  const addMetrics = usePlaygroundStore((s) => s.addMetrics)
  const incrementMockIndex = usePlaygroundStore((s) => s.incrementMockIndex)
  const mockIndex = usePlaygroundStore((s) => s.mockIndex)

  // Estado local de streaming — não vai ao store
  const [isStreaming, setIsStreaming] = useState(false)
  const { start, stop } = useStreamingSimulation()

  // Cancela streaming ativo antes de limpar (WR-01: evita phantom metrics)
  function handleClearRequest() {
    stop()
    setIsStreaming(false)
    usePlaygroundStore.getState().clearConversation()
  }

  // Refs e estado para o painel de trace (Pattern 4: ImperativePanelHandle)
  const tracePanelRef = useRef<ImperativePanelHandle>(null)
  const [isTraceCollapsed, setIsTraceCollapsed] = useState(false)

  // Toggle do trace panel via ImperativePanelHandle (RESEARCH Pattern 4)
  function toggleTrace() {
    if (isTraceCollapsed) {
      tracePanelRef.current?.expand()
    } else {
      tracePanelRef.current?.collapse()
    }
  }

  // handleSend: adiciona msg do usuário, msg de agente vazia e inicia streaming
  function handleSend(text: string) {
    if (isStreaming || !text.trim()) return

    const userMsgId = crypto.randomUUID()
    const agentMsgId = crypto.randomUUID()
    const timestamp = new Date().toISOString()

    addMessage({ id: userMsgId, role: 'user', content: text.trim(), timestamp })
    addMessage({ id: agentMsgId, role: 'agent', content: '', timestamp })
    setIsStreaming(true)

    const response = mockPlaygroundResponses[mockIndex % mockPlaygroundResponses.length]
    incrementMockIndex()

    start(response, {
      onChar: (content) => updateLastAgentMessage(content),
      onStepReveal: (step) => revealStep({ ...step, id: crypto.randomUUID() }),
      onComplete: () => {
        setIsStreaming(false)
        addMetrics({
          exchangeIndex: usePlaygroundStore.getState().metrics.length + 1,
          ...response.metrics,
        })
      },
    })
  }

  return (
    <div className="flex h-full flex-col min-h-0">
      {/* Header fixo: nome do agente + badge de modelo + Clear + Back to editor */}
      <PlaygroundHeader agent={agent} onClear={handleClearRequest} />

      {/* Barra de seleção de agente quando não há agentId na URL */}
      {!agentId && <AgentSelector />}

      {/* Split pane horizontal */}
      <PanelGroup
        direction="horizontal"
        autoSaveId="playground"
        className="flex-1 min-h-0"
      >
        {/* Painel esquerdo: ChatPanel */}
        <Panel defaultSize={60} className="relative flex flex-col overflow-hidden min-h-0">
          <ChatPanel
            messages={messages}
            onSend={handleSend}
            isStreaming={isStreaming}
            hasAgent={!!agent}
          />
          {/* Botão flutuante para expandir o trace quando colapsado */}
          {isTraceCollapsed && (
            <Button
              variant="ghost"
              size="icon-sm"
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-card border border-border shadow-sm z-10"
              onClick={toggleTrace}
              title="Expand trace panel"
              aria-label="Expand trace panel"
            >
              <ChevronLeft className="size-4" />
            </Button>
          )}
        </Panel>

        {/* Handle de redimensionamento */}
        <PanelResizeHandle className="w-2 group flex items-center justify-center bg-border hover:bg-blue-500/30 transition-colors duration-150">
          <div className="w-0.5 h-8 rounded-full bg-muted-foreground/30 group-hover:bg-blue-500/50" />
        </PanelResizeHandle>

        {/* Painel direito: TracePanel (Trace + Metrics tabs) */}
        <Panel
          ref={tracePanelRef}
          defaultSize={40}
          minSize={15}
          collapsible
          collapsedSize={0}
          onCollapse={() => setIsTraceCollapsed(true)}
          onExpand={() => setIsTraceCollapsed(false)}
          className="flex flex-col overflow-hidden min-h-0"
        >
          <TracePanel
            isCollapsed={isTraceCollapsed}
            onToggleCollapse={toggleTrace}
          />
        </Panel>
      </PanelGroup>
    </div>
  )
}
