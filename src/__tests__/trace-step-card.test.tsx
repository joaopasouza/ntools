import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { TraceStepCard } from '@/components/playground/trace-step-card'
import type { PlaygroundTraceStep } from '@/stores/use-playground-store'

const toolCallStep: PlaygroundTraceStep = {
  id: '1',
  type: 'tool_call',
  name: 'search_kb',
  latencyMs: 234,
  body: '{"query": "How to reset password"}',
  revealAt: 0.3,
}

const llmThinkingStep: PlaygroundTraceStep = {
  id: '2',
  type: 'llm_thinking',
  name: 'Planning response',
  latencyMs: 150,
  body: 'I need to check the knowledge base first.',
  revealAt: 0.1,
}

const toolResultStep: PlaygroundTraceStep = {
  id: '3',
  type: 'tool_result',
  name: 'search_kb result',
  latencyMs: 89,
  body: '{"results": ["Article 1", "Article 2"]}',
  revealAt: 0.6,
}

describe('TraceStepCard', () => {
  it('renders Wrench icon (svg) and text-blue-400 color for tool_call step type', () => {
    const { container } = render(<TraceStepCard step={toolCallStep} />)
    const svg = container.querySelector('svg')
    expect(svg).toBeInTheDocument()
    expect(svg?.getAttribute('class')).toContain('text-blue-400')
  })

  it('renders Brain icon (svg) and text-purple-400 color for llm_thinking step type', () => {
    const { container } = render(<TraceStepCard step={llmThinkingStep} />)
    const svg = container.querySelector('svg')
    expect(svg).toBeInTheDocument()
    expect(svg?.getAttribute('class')).toContain('text-purple-400')
  })

  it('renders CheckCircle icon (svg) and text-green-400 color for tool_result step type', () => {
    const { container } = render(<TraceStepCard step={toolResultStep} />)
    const svg = container.querySelector('svg')
    expect(svg).toBeInTheDocument()
    expect(svg?.getAttribute('class')).toContain('text-green-400')
  })

  it('renders step name and latencyMs in the header', () => {
    render(<TraceStepCard step={toolCallStep} />)
    expect(screen.getByText('search_kb')).toBeInTheDocument()
    expect(screen.getByText('234ms')).toBeInTheDocument()
  })

  it('body is collapsed by default (body content not visible on initial render)', () => {
    render(<TraceStepCard step={toolCallStep} />)
    expect(screen.queryByText('{"query": "How to reset password"}')).not.toBeInTheDocument()
  })

  it('clicking the header button toggles body open', () => {
    render(<TraceStepCard step={toolCallStep} />)
    const button = screen.getByRole('button')
    fireEvent.click(button)
    expect(screen.getByText('{"query": "How to reset password"}')).toBeInTheDocument()
  })

  it('clicking the header button again collapses the body', () => {
    render(<TraceStepCard step={toolCallStep} />)
    const button = screen.getByRole('button')
    fireEvent.click(button)
    fireEvent.click(button)
    expect(screen.queryByText('{"query": "How to reset password"}')).not.toBeInTheDocument()
  })

  it('renders JSON body in <pre> for tool_call type', () => {
    const { container } = render(<TraceStepCard step={toolCallStep} />)
    fireEvent.click(screen.getByRole('button'))
    const pre = container.querySelector('pre')
    expect(pre).toBeInTheDocument()
    expect(pre?.textContent).toBe('{"query": "How to reset password"}')
  })

  it('renders plain text body in italic <p> for llm_thinking type', () => {
    const { container } = render(<TraceStepCard step={llmThinkingStep} />)
    fireEvent.click(screen.getByRole('button'))
    const p = container.querySelector('p.italic')
    expect(p).toBeInTheDocument()
    expect(p?.textContent).toBe('I need to check the knowledge base first.')
  })
})
