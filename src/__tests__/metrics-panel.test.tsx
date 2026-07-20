import { render, screen } from '@testing-library/react'
import { describe, it, expect, beforeEach } from 'vitest'
import { MetricsPanel } from '@/components/playground/metrics-panel'
import { usePlaygroundStore } from '@/stores/use-playground-store'
import type { PlaygroundMetrics } from '@/stores/use-playground-store'

const exchange1: PlaygroundMetrics = {
  exchangeIndex: 1,
  inputTokens: 120,
  outputTokens: 85,
  cost: '$0.0015',
}

const exchange2: PlaygroundMetrics = {
  exchangeIndex: 2,
  inputTokens: 200,
  outputTokens: 150,
  cost: '$0.0028',
}

function resetMetrics() {
  usePlaygroundStore.setState({ metrics: [] })
}

describe('MetricsPanel', () => {
  beforeEach(() => {
    resetMetrics()
  })

  it('renders empty state message when no metrics entries exist', () => {
    render(<MetricsPanel />)
    expect(
      screen.getByText('No metrics yet. Send a message to see token usage.')
    ).toBeInTheDocument()
  })

  it('renders "Input tokens" label with correct value per exchange', () => {
    usePlaygroundStore.setState({ metrics: [exchange1] })
    render(<MetricsPanel />)
    expect(screen.getByText('Input tokens')).toBeInTheDocument()
    // valor aparece tanto no bloco de exchange quanto no total de sessão
    expect(screen.getAllByText('120').length).toBeGreaterThanOrEqual(1)
  })

  it('renders "Output tokens" label with correct value per exchange', () => {
    usePlaygroundStore.setState({ metrics: [exchange1] })
    render(<MetricsPanel />)
    expect(screen.getByText('Output tokens')).toBeInTheDocument()
    // valor aparece tanto no bloco de exchange quanto no total de sessão
    expect(screen.getAllByText('85').length).toBeGreaterThanOrEqual(1)
  })

  it('renders "Estimated cost" label with correct cost string per exchange', () => {
    usePlaygroundStore.setState({ metrics: [exchange1] })
    render(<MetricsPanel />)
    expect(screen.getByText('Estimated cost')).toBeInTheDocument()
    expect(screen.getByText('$0.0015')).toBeInTheDocument()
  })

  it('renders Exchange 1 and Exchange 2 blocks when two entries exist', () => {
    usePlaygroundStore.setState({ metrics: [exchange1, exchange2] })
    render(<MetricsPanel />)
    expect(screen.getByText('Exchange 1')).toBeInTheDocument()
    expect(screen.getByText('Exchange 2')).toBeInTheDocument()
  })

  it('renders Session total footer with accumulated inputTokens across all exchanges', () => {
    usePlaygroundStore.setState({ metrics: [exchange1, exchange2] })
    render(<MetricsPanel />)
    // totalInputTokens = 120 + 200 = 320
    expect(screen.getByText('Session total')).toBeInTheDocument()
    expect(screen.getByText('320')).toBeInTheDocument()
  })

  it('renders Session total footer with accumulated outputTokens across all exchanges', () => {
    usePlaygroundStore.setState({ metrics: [exchange1, exchange2] })
    render(<MetricsPanel />)
    // totalOutputTokens = 85 + 150 = 235
    expect(screen.getByText('235')).toBeInTheDocument()
  })
})
