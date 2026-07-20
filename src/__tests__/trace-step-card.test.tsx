import { describe, it } from 'vitest'

// Scaffold para Plan 03 — componente TraceStepCard ainda não criado.
// Estes it.todo markers preservam o suite verde enquanto Plan 01 estabelece a fundação.

describe('TraceStepCard', () => {
  it.todo('renders Wrench icon and blue-400 color for tool_call step type')
  it.todo('renders Brain icon and purple-400 color for llm_thinking step type')
  it.todo('renders CheckCircle icon and green-400 color for tool_result step type')
  it.todo('renders step name and latencyMs in the header')
  it.todo('body is collapsed by default (body content not visible on initial render)')
  it.todo('clicking the header button toggles body open')
  it.todo('clicking the header button again collapses the body')
  it.todo('renders JSON body in <pre> for tool_call type')
  it.todo('renders plain text body in italic <p> for llm_thinking type')
})
