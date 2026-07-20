'use client'
// src/components/playground/message-bubble.tsx
// Bolha de mensagem para usuário (self-end, bg-secondary) e agente (self-start, sem fundo).
// Cursor piscante "|" apenas na última mensagem do agente durante streaming.
// XSS mitigation (ASVS V5): conteúdo renderizado como text node React — sem raw HTML injection.
import type { PlaygroundMessage } from '@/stores/use-playground-store'

interface MessageBubbleProps {
  message: PlaygroundMessage
  isStreaming: boolean
}

export function MessageBubble({ message, isStreaming }: MessageBubbleProps) {
  // Cursor piscante apenas para mensagem de agente enquanto streaming está ativo
  const isLastAgent = message.role === 'agent' && isStreaming

  if (message.role === 'user') {
    return (
      <div className="self-end bg-secondary rounded-lg px-4 py-3 max-w-[70%]">
        <p className="text-sm text-foreground leading-relaxed">{message.content}</p>
        {message.timestamp && (
          <span className="text-xs text-muted-foreground block mt-1">
            {new Date(message.timestamp).toLocaleTimeString()}
          </span>
        )}
      </div>
    )
  }

  return (
    <div className="self-start px-4 max-w-[85%]">
      <p className="text-sm text-foreground leading-relaxed">
        {message.content}
        {isLastAgent && (
          <span className="animate-pulse text-primary">|</span>
        )}
      </p>
      {message.timestamp && !isLastAgent && (
        <span className="text-xs text-muted-foreground block mt-1">
          {new Date(message.timestamp).toLocaleTimeString()}
        </span>
      )}
    </div>
  )
}
