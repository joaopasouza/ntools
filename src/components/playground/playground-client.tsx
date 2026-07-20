'use client'
// src/components/playground/playground-client.tsx
// Root client do playground: resolve o agente (URL param ou store), implementa
// handleSend que conecta o hook de streaming ao store, e monta o split-pane.
//
// Architecture:
// - agentId via useSearchParams (Suspense boundary no RSC pai é obrigatório)
// - Agent resolvido do useAgentStore (persist via localStorage)
// - handleSend: addMessage(user) → addMessage(agent vazio) → start(response, callbacks)
// - Painel esquerdo (60%): ChatPanel (placeholder em Task 1, wired em Task 2)
// - Painel direito (40%): placeholder de Trace/Metrics (Plan 03 adiciona TracePanel)
import { useRef, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels'
import type { ImperativePanelHandle } from 'react-resizable-panels'
import { useAgentStore } from '@/stores/use-agent-store'
import { usePlaygroundStore } from '@/stores/use-playground-store'
import { useStreamingSimulation } from '@/hooks/use-streaming-simulation'
import { mockPlaygroundResponses } from '@/lib/mock/playground-responses'
import { PlaygroundHeader } from './playground-header'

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
  const { start } = useStreamingSimulation()

  // Refs para o painel de trace (Plan 03 wira o toggle)
  const tracePanelRef = useRef<ImperativePanelHandle>(null)
  const [isTraceCollapsed, setIsTraceCollapsed] = useState(false)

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
      {/* Header fixo: nome do agente + badge de modelo */}
      <PlaygroundHeader agent={agent} />

      {/* Barra de seleção de agente quando não há agentId na URL — Task 3 cria AgentSelector */}
      {/* AgentSelector renderizado em Task 3 */}

      {/* Split pane horizontal */}
      <PanelGroup
        direction="horizontal"
        autoSaveId="playground"
        className="flex-1 min-h-0"
      >
        {/* Painel esquerdo: ChatPanel (placeholder — Task 2 substitui) */}
        <Panel defaultSize={60} className="flex flex-col overflow-hidden min-h-0">
          {/* Task 2: substitui este placeholder por <ChatPanel /> */}
          <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm">
            Chat UI (Task 2)
          </div>
        </Panel>

        {/* Handle de redimensionamento */}
        <PanelResizeHandle className="w-2 group flex items-center justify-center bg-border hover:bg-blue-500/30 transition-colors duration-150">
          <div className="w-0.5 h-8 rounded-full bg-muted-foreground/30 group-hover:bg-blue-500/50" />
        </PanelResizeHandle>

        {/* Painel direito: placeholder de Trace/Metrics — Plan 03 adiciona TracePanel */}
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
          <div className="flex-1 flex items-center justify-center p-4">
            <p className="text-sm text-muted-foreground text-center">
              Trace &amp; Metrics (coming in this phase)
            </p>
          </div>
        </Panel>
      </PanelGroup>
    </div>
  )
}

// Expõe o estado de colapso do trace para Plan 03 via ref/callbacks já wired acima.
// Plan 03 deve:
//   1. Importar AgentSelector e renderizá-lo quando !agentId (slot marcado acima)
//   2. Substituir o placeholder do painel esquerdo por <ChatPanel />
//   3. Substituir o placeholder do painel direito por <TracePanel />
//   4. Adicionar Clear + Back-to-editor ao PlaygroundHeader via props
