import { render, screen, fireEvent } from '@testing-library/react'
import React from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useAgentStore } from '@/stores/use-agent-store'
import AgentEditorClient from '@/components/editor/agent-editor-client'
import type { Agent } from '@/types/agent'

// Mock next/navigation — AgentEditorClient usa useRouter para redirect e navegação pós-publish.
const mockReplace = vi.fn()
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: mockReplace }),
}))

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))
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

const testAgent: Agent = {
  id: 'a1',
  name: 'Support Bot',
  model: 'gpt-4o',
  systemPrompt: 'You help.',

  tools: ['search_kb', 'escalate'],
  status: 'active',
  createdAt: '2026-07-01T10:00:00Z',
}

// Cast para aceitar agentId opcional — nova implementação usa `{ agentId?: string }`.
// A implementação antiga exigia agentId; o cast permite compilar contra ambas as assinaturas.
const EditorClient = AgentEditorClient as React.ComponentType<{ agentId?: string }>

describe('AgentEditorForm', () => {
  beforeEach(() => {
    // Resetar store entre testes; _hasHydrated=true evita loop de redirect em modo edição
    useAgentStore.setState({ agents: [], _hasHydrated: true })
    mockReplace.mockClear()
  })

  it('(1) modo edição pré-preenche campos a partir do agente salvo (EDITOR-FORM-01, EDITOR-FORM-05)', () => {
    useAgentStore.setState({ agents: [testAgent], _hasHydrated: true })
    const { container } = render(<EditorClient agentId="a1" />)

    // Campos de texto — associados via Label htmlFor + Input/Textarea id
    expect(screen.getByLabelText('Name')).toHaveValue('Support Bot')
    expect(screen.getByLabelText('System Prompt')).toHaveValue('You help.')
    expect(screen.getByRole('button', { name: 'Remove search_kb' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Remove escalate' })).toBeInTheDocument()

    // Valores de Select via [data-slot="select-value"] — query específica para evitar
    // ambiguidade com o YAML gerado no painel direito que também contém os mesmos valores
    const selectValues = container.querySelectorAll('[data-slot="select-value"]')
    expect(selectValues[0]?.textContent?.trim()).toBe('gpt-4o')  // Model select
    expect(selectValues[1]?.textContent?.trim()).toBe('active')  // Status select
  })

  it('(2) modo criação usa defaults (name vazio, model gpt-4o, status draft) (EDITOR-FORM-05)', () => {
    const { container } = render(<EditorClient />)

    expect(screen.getByLabelText('Name')).toHaveValue('')
    // Defaults de model e status via [data-slot="select-value"] — query específica
    // para evitar ambiguidade com o YAML do painel direito
    const selectValues = container.querySelectorAll('[data-slot="select-value"]')
    expect(selectValues[0]?.textContent?.trim()).toBe('gpt-4o')  // Model select default
    expect(selectValues[1]?.textContent?.trim()).toBe('draft')   // Status select default
  })

  it('(3) painel direito somente leitura — cm-content tem contenteditable=false (EDITOR-FORM-03)', () => {
    useAgentStore.setState({ agents: [testAgent], _hasHydrated: true })
    const { container } = render(<EditorClient agentId="a1" />)

    const cmContent = container.querySelector('.cm-content')
    expect(cmContent?.getAttribute('contenteditable')).toBe('false')
  })

  it('(4) dirty flag: Publish inicia disabled; após alterar Name fica habilitado', () => {
    render(<EditorClient />)

    const publishBtn = screen.getByRole('button', { name: 'Publish' })
    expect(publishBtn).toBeDisabled()

    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Novo' } })
    expect(publishBtn).not.toBeDisabled()
  })

  it('(5) Publish em criação chama addAgent e redireciona para /agents/edit?id=', () => {
    render(<EditorClient />)

    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Novo' } })
    fireEvent.click(screen.getByRole('button', { name: 'Publish' }))

    const agents = useAgentStore.getState().agents
    expect(agents).toHaveLength(1)
    expect(agents[0].name).toBe('Novo')
    expect(mockReplace).toHaveBeenCalledWith(expect.stringMatching(/\/agents\/edit\?id=.+/))
  })
})
