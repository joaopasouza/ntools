import { fireEvent, render, screen, act } from '@testing-library/react'
import React from 'react'
import { beforeEach, describe, expect, it, vi, afterEach } from 'vitest'
import { useAgentStore } from '@/stores/use-agent-store'
import { useMcpStore } from '@/stores/use-mcp-store'
import AgentEditorClient from '@/components/editor/agent-editor-client'

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}))

vi.mock('sonner', () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}))

vi.mock('@/components/mcp/connect-server-dialog', () => ({
  ConnectServerDialog: () => <button type="button">Connect Server</button>,
}))

vi.mock('@/components/guardrails/connect-guardrail-dialog', () => ({
  ConnectGuardrailDialog: () => <button type="button">Add Guardrail</button>,
}))

vi.mock('@/components/editor/markdown-editor', () => ({
  MarkdownEditor: ({ id, value, onChange, placeholder }: {
    id?: string; value: string; onChange: (v: string) => void; placeholder?: string
  }) => (
    <textarea id={id} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
  ),
}))

describe('AgentEditorClient — Melhorar prompt', () => {
  beforeEach(() => {
    useAgentStore.setState({ agents: [], _hasHydrated: true })
    useMcpStore.setState({ servers: [], _hasHydrated: true })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('(1) botão "Melhorar prompt" é visível quando systemPrompt não está vazio', () => {
    render(<AgentEditorClient />)
    const textarea = document.querySelector('#agent-system-prompt') as HTMLTextAreaElement
    fireEvent.change(textarea, { target: { value: 'You are a helpful assistant' } })
    expect(screen.getByRole('button', { name: /melhorar prompt/i })).toBeInTheDocument()
  })

  it('(2) botão "Melhorar prompt" NÃO é visível quando systemPrompt está vazio', () => {
    render(<AgentEditorClient />)
    expect(screen.queryByRole('button', { name: /melhorar prompt/i })).not.toBeInTheDocument()
  })

  it('(3) clicar "Usar sugestão" aplica o texto sugerido ao campo system prompt', async () => {
    vi.useFakeTimers()
    render(<AgentEditorClient />)
    const textarea = document.querySelector('#agent-system-prompt') as HTMLTextAreaElement
    fireEvent.change(textarea, { target: { value: 'You are a helpful assistant' } })
    fireEvent.click(screen.getByRole('button', { name: /melhorar prompt/i }))
    await act(async () => {
      await vi.runAllTimersAsync()
    })
    fireEvent.click(screen.getByRole('button', { name: /usar sugestão/i }))
    const updatedTextarea = document.querySelector('#agent-system-prompt') as HTMLTextAreaElement
    expect(updatedTextarea.value).toContain('# Role')
  })

  it('(4) após clicar "Melhorar prompt" e avançar 1500ms, área "Sugestão da IA" aparece', async () => {
    vi.useFakeTimers()
    render(<AgentEditorClient />)
    const textarea = document.querySelector('#agent-system-prompt') as HTMLTextAreaElement
    fireEvent.change(textarea, { target: { value: 'You are a code reviewer' } })
    fireEvent.click(screen.getByRole('button', { name: /melhorar prompt/i }))
    await act(async () => {
      await vi.runAllTimersAsync()
    })
    expect(screen.getByText('Sugestão da IA')).toBeInTheDocument()
  })
})
