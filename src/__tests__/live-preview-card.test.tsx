import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { Agent } from '@/types/agent'

// RED phase: these imports will fail until the components are created
import { LivePreviewCard } from '@/components/editor/live-preview-card'
import { ErrorBanner } from '@/components/editor/error-banner'

// ──────────────────────────────────────────────────────────────────────────────
// Fixtures
// ──────────────────────────────────────────────────────────────────────────────

const baseAgent: Partial<Agent> = {
  name: 'Test Agent',
  model: 'gpt-4o',
  systemPrompt: 'A short prompt.',
  tools: ['tool-a', 'tool-b'],
}

const longPrompt = 'A'.repeat(130) // 130 chars — exceeds MAX_PROMPT_LENGTH (120)

// ──────────────────────────────────────────────────────────────────────────────
// LivePreviewCard
// ──────────────────────────────────────────────────────────────────────────────

describe('LivePreviewCard', () => {
  it('renders agent name as the card heading', () => {
    render(<LivePreviewCard agent={baseAgent} />)
    expect(screen.getByText('Test Agent')).toBeDefined()
  })

  it('falls back to "Unnamed Agent" when name is missing', () => {
    render(<LivePreviewCard agent={{ ...baseAgent, name: undefined }} />)
    expect(screen.getByText('Unnamed Agent')).toBeDefined()
  })

  it('renders the model in a Badge', () => {
    render(<LivePreviewCard agent={baseAgent} />)
    expect(screen.getByText('gpt-4o')).toBeDefined()
  })

  it('falls back to "—" when model is missing', () => {
    render(<LivePreviewCard agent={{ ...baseAgent, model: undefined }} />)
    expect(screen.getByText('—')).toBeDefined()
  })

  it('truncates systemPrompt to 120 chars with a trailing "…" when longer', () => {
    render(<LivePreviewCard agent={{ ...baseAgent, systemPrompt: longPrompt }} />)
    // Should show first 120 chars + ellipsis, not the full 130-char string
    const truncated = 'A'.repeat(120) + '…'
    expect(screen.getByText(truncated)).toBeDefined()
    // Full text must NOT appear
    expect(screen.queryByText(longPrompt)).toBeNull()
  })

  it('shows full systemPrompt when it is 120 chars or shorter', () => {
    const shortPrompt = 'A short prompt.'
    render(<LivePreviewCard agent={{ ...baseAgent, systemPrompt: shortPrompt }} />)
    expect(screen.getByText(shortPrompt)).toBeDefined()
  })

  it('renders "N tools configured" for N > 0 tools (D-09)', () => {
    render(<LivePreviewCard agent={{ ...baseAgent, tools: ['a', 'b', 'c'] }} />)
    expect(screen.getByText('3 tools configured')).toBeDefined()
  })

  it('renders "No tools configured" when tools is empty (D-09)', () => {
    render(<LivePreviewCard agent={{ ...baseAgent, tools: [] }} />)
    expect(screen.getByText('No tools configured')).toBeDefined()
  })

  it('renders "No tools configured" when tools is undefined', () => {
    render(<LivePreviewCard agent={{ ...baseAgent, tools: undefined }} />)
    expect(screen.getByText('No tools configured')).toBeDefined()
  })

  it('contains no dangerouslySetInnerHTML (T-02-02 security assertion)', () => {
    // This test enforces the security contract: systemPrompt is rendered as
    // escaped JSX text, never injected as raw HTML (XSS prevention).
    // We verify by checking that angle brackets are NOT rendered as HTML
    const xssAttempt = '<script>alert("xss")</script>'
    render(<LivePreviewCard agent={{ ...baseAgent, systemPrompt: xssAttempt }} />)
    // The angle brackets must be visible as literal text (escaped by React)
    // If dangerouslySetInnerHTML were used, the script tag would be parsed as DOM
    expect(screen.getByText(xssAttempt)).toBeDefined()
  })
})

// ──────────────────────────────────────────────────────────────────────────────
// ErrorBanner
// ──────────────────────────────────────────────────────────────────────────────

describe('ErrorBanner', () => {
  it('renders nothing (null) when message is null', () => {
    const { container } = render(<ErrorBanner message={null} />)
    expect(container.firstChild).toBeNull()
  })

  it('renders the message text with role="alert" when message is set', () => {
    render(<ErrorBanner message="YAML error: unexpected token" />)
    const alert = screen.getByRole('alert')
    expect(alert).toBeDefined()
    expect(alert.textContent).toContain('YAML error: unexpected token')
  })

  it('renders nothing when message is an empty string', () => {
    const { container } = render(<ErrorBanner message={''} />)
    expect(container.firstChild).toBeNull()
  })
})
