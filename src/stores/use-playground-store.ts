// src/stores/use-playground-store.ts — NO "use client" (módulo, não componente)
// Playground state não persiste — reseta ao recarregar a página por design.
import { create } from 'zustand'

export type MessageRole = 'user' | 'agent'

export interface PlaygroundMessage {
  id: string
  role: MessageRole
  content: string
  timestamp: string
}

export interface PlaygroundTraceStep {
  id: string
  type: 'tool_call' | 'llm_thinking' | 'tool_result'
  name: string
  latencyMs: number
  body: string
  revealAt: number
}

export interface PlaygroundMetrics {
  exchangeIndex: number // 1-indexed
  inputTokens: number
  outputTokens: number
  cost: string // ex: "$0.0012"
}

interface PlaygroundState {
  agentId: string | null
  messages: PlaygroundMessage[]
  revealedSteps: PlaygroundTraceStep[]
  metrics: PlaygroundMetrics[]
  mockIndex: number // contador round-robin

  setAgentId: (id: string | null) => void
  addMessage: (msg: PlaygroundMessage) => void
  updateLastAgentMessage: (content: string) => void
  revealStep: (step: PlaygroundTraceStep) => void
  addMetrics: (entry: PlaygroundMetrics) => void
  clearConversation: () => void
  incrementMockIndex: () => void
}

export const usePlaygroundStore = create<PlaygroundState>()((set) => ({
  agentId: null,
  messages: [],
  revealedSteps: [],
  metrics: [],
  mockIndex: 0,

  setAgentId: (id) => set({ agentId: id }),

  addMessage: (msg) =>
    set((s) => ({ messages: [...s.messages, msg] })),

  updateLastAgentMessage: (content) =>
    set((s) => {
      const msgs = [...s.messages]
      const last = msgs[msgs.length - 1]
      if (last?.role === 'agent') {
        msgs[msgs.length - 1] = { ...last, content }
      }
      return { messages: msgs }
    }),

  revealStep: (step) =>
    set((s) => ({ revealedSteps: [...s.revealedSteps, step] })),

  addMetrics: (entry) =>
    set((s) => ({ metrics: [...s.metrics, entry] })),

  clearConversation: () =>
    set({ messages: [], revealedSteps: [], metrics: [] }),

  incrementMockIndex: () =>
    set((s) => ({ mockIndex: s.mockIndex + 1 })),
}))
