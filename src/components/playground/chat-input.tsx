'use client'
// src/components/playground/chat-input.tsx
// Input de chat: textarea auto-redimensionável + botão Send.
// Enter envia; Shift+Enter insere newline.
// Desabilitado durante streaming ou quando não há agente selecionado.
import { useRef, useState } from 'react'
import { Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'

interface ChatInputProps {
  onSend: (text: string) => void
  disabled: boolean
}

export function ChatInput({ onSend, disabled }: ChatInputProps) {
  const [value, setValue] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  function handleChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    setValue(e.target.value)
    // Auto-resize: expande até 120px máximo
    const el = e.target
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`
  }

  function submit() {
    const trimmed = value.trim()
    if (!trimmed || disabled) return
    onSend(trimmed)
    setValue('')
    // Reset altura após envio
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      submit()
    }
    // Shift+Enter insere newline normalmente (comportamento padrão do textarea)
  }

  return (
    <div className="flex gap-2">
      <Textarea
        ref={textareaRef}
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder="Message your agent…"
        rows={1}
        disabled={disabled}
        className="flex-1 resize-none min-h-[40px]"
      />
      <Button
        variant="default"
        className="h-10 shrink-0"
        disabled={disabled || !value.trim()}
        onClick={submit}
        aria-label="Send"
      >
        <Send size={16} aria-hidden="true" />
      </Button>
    </div>
  )
}
