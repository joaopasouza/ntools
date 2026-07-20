'use client'
// src/components/playground/chat-panel.tsx
// Painel de chat esquerdo: lista de mensagens scrollável + input fixo no fundo.
// Auto-scroll para última mensagem apenas quando count muda (Pattern 5 — não a cada char).
// Empty states: sem agente selecionado / agente selecionado sem mensagens.
import { useEffect, useRef } from 'react'
import type { PlaygroundMessage } from '@/stores/use-playground-store'
import { MessageBubble } from './message-bubble'
import { ChatInput } from './chat-input'

interface ChatPanelProps {
  messages: PlaygroundMessage[]
  onSend: (text: string) => void
  isStreaming: boolean
  hasAgent: boolean
}

export function ChatPanel({ messages, onSend, isStreaming, hasAgent }: ChatPanelProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Auto-scroll ao fundo quando nova mensagem é adicionada (Pattern 5: só no count)
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length])

  return (
    <div className="flex flex-col overflow-hidden min-h-0 h-full">
      {/* Área de mensagens scrollável */}
      <div className="flex-1 overflow-y-auto px-6 py-6 flex flex-col gap-4 min-h-0">
        {!hasAgent && (
          <div className="flex flex-col items-center justify-center flex-1 gap-2 text-center py-16">
            <h2 className="text-base font-semibold text-foreground">No agent selected</h2>
            <p className="text-sm text-muted-foreground">
              Choose an agent from the dropdown above to start a conversation.
            </p>
          </div>
        )}

        {hasAgent && messages.length === 0 && (
          <div className="flex flex-col items-center justify-center flex-1 gap-2 text-center py-16">
            <h2 className="text-base font-semibold text-foreground">Start a conversation</h2>
            <p className="text-sm text-muted-foreground">
              Send a message to test your agent.
            </p>
          </div>
        )}

        {hasAgent && messages.length > 0 && messages.map((m, i) => (
          <MessageBubble
            key={m.id}
            message={m}
            // isStreaming só é relevante para a última mensagem
            isStreaming={isStreaming && i === messages.length - 1}
          />
        ))}

        <div ref={messagesEndRef} />
      </div>

      {/* Input fixo no fundo */}
      <div className="shrink-0 border-t border-border p-4">
        <ChatInput onSend={onSend} disabled={isStreaming || !hasAgent} />
      </div>
    </div>
  )
}
