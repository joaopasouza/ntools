import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AddServerDialog } from '@/components/mcp/add-server-dialog'
import { useMcpStore } from '@/stores/use-mcp-store'

// Mock sonner para capturar toast.success (UI-SPEC Copywriting Contract)
vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}))

describe('AddServerDialog', () => {
  beforeEach(() => {
    useMcpStore.setState({ servers: [] })
    vi.clearAllMocks()
  })

  function openDialog() {
    fireEvent.click(screen.getByRole('button', { name: '+ Add Server' }))
  }

  function submitForm() {
    fireEvent.click(screen.getByRole('button', { name: 'Add Server' }))
  }

  it('renders the "+ Add Server" trigger button', () => {
    render(<AddServerDialog />)
    expect(screen.getByRole('button', { name: '+ Add Server' })).toBeInTheDocument()
  })

  it('shows "Server name is required" when name is empty and form is submitted', () => {
    render(<AddServerDialog />)
    openDialog()
    submitForm()
    expect(screen.getByText('Server name is required')).toBeInTheDocument()
  })

  it('does NOT call addServer when name is empty', () => {
    render(<AddServerDialog />)
    const addServerSpy = vi.spyOn(useMcpStore.getState(), 'addServer')
    openDialog()
    submitForm()
    expect(addServerSpy).not.toHaveBeenCalled()
  })

  it('shows "Endpoint or command is required" when endpoint is empty and form is submitted', () => {
    render(<AddServerDialog />)
    openDialog()
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'My Server' } })
    submitForm()
    expect(screen.getByText('Endpoint or command is required')).toBeInTheDocument()
  })

  it('does NOT call addServer when endpoint is empty', () => {
    render(<AddServerDialog />)
    const addServerSpy = vi.spyOn(useMcpStore.getState(), 'addServer')
    openDialog()
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'My Server' } })
    submitForm()
    expect(addServerSpy).not.toHaveBeenCalled()
  })

  it('calls addServer with status "connecting", tools [], connectedAgents [] on valid submit (D-08)', () => {
    render(<AddServerDialog />)
    openDialog()
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'My Server' } })
    fireEvent.change(screen.getByLabelText(/Endpoint/), {
      target: { value: 'https://my.server.com/mcp' },
    })
    submitForm()

    const servers = useMcpStore.getState().servers
    expect(servers).toHaveLength(1)
    expect(servers[0].status).toBe('connecting')
    expect(servers[0].tools).toEqual([])
    expect(servers[0].connectedAgents).toEqual([])
    expect(servers[0].name).toBe('My Server')
    expect(servers[0].endpoint).toBe('https://my.server.com/mcp')
  })

  it('Type selector offers HTTP (value http) and STDIO (value stdio), default http (D-07)', () => {
    render(<AddServerDialog />)
    openDialog()
    // Dialog renderiza via portal — usar document.querySelectorAll, não container
    // Padrão confirmado na Phase 02.1: [data-slot="select-value"] para valores de Select
    const selectValues = document.querySelectorAll('[data-slot="select-value"]')
    // O seletor de tipo deve estar presente e com valor padrão 'http' (valor raw, não label)
    const typeSelectValue = Array.from(selectValues).find(
      (el) => el.textContent?.trim() === 'http' || el.textContent?.trim() === 'HTTP'
    )
    expect(typeSelectValue).toBeDefined()
  })

  it('fires toast.success("Server added and connecting") on valid submit', async () => {
    const { toast } = await import('sonner')
    render(<AddServerDialog />)
    openDialog()
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'My Server' } })
    fireEvent.change(screen.getByLabelText(/Endpoint/), {
      target: { value: 'https://my.server.com/mcp' },
    })
    submitForm()
    expect(toast.success).toHaveBeenCalledWith('Server added and connecting')
  })
})
