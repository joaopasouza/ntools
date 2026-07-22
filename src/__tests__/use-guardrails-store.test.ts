import { beforeEach, describe, expect, it } from 'vitest'
import { useGuardrailsStore } from '@/stores/use-guardrails-store'
import { MOCK_GUARDRAIL_IDS } from '@/lib/mock/guardrails'

describe('useGuardrailsStore', () => {
  beforeEach(() => {
    useGuardrailsStore.setState({
      guardrails: [
        {
          id: MOCK_GUARDRAIL_IDS.NO_HARMFUL_CONTENT,
          name: 'No Harmful Content',
          description: 'Test',
          category: 'content',
          severity: 'high',
          rule: 'Never generate harmful content.',
          connectedAgents: [],
        },
      ],
      _hasHydrated: true,
    })
  })

  it('connectAgentToGuardrail adiciona agentId ao guardrail', () => {
    useGuardrailsStore.getState().connectAgentToGuardrail(MOCK_GUARDRAIL_IDS.NO_HARMFUL_CONTENT, 'agent-001')
    const gr = useGuardrailsStore.getState().guardrails.find((g) => g.id === MOCK_GUARDRAIL_IDS.NO_HARMFUL_CONTENT)
    expect(gr?.connectedAgents).toContain('agent-001')
  })

  it('disconnectAgentFromGuardrail remove agentId do guardrail', () => {
    useGuardrailsStore.setState({
      guardrails: [
        {
          id: MOCK_GUARDRAIL_IDS.NO_HARMFUL_CONTENT,
          name: 'No Harmful Content',
          description: 'Test',
          category: 'content',
          severity: 'high',
          rule: 'Never generate harmful content.',
          connectedAgents: ['agent-001'],
        },
      ],
      _hasHydrated: true,
    })
    useGuardrailsStore.getState().disconnectAgentFromGuardrail(MOCK_GUARDRAIL_IDS.NO_HARMFUL_CONTENT, 'agent-001')
    const gr = useGuardrailsStore.getState().guardrails.find((g) => g.id === MOCK_GUARDRAIL_IDS.NO_HARMFUL_CONTENT)
    expect(gr?.connectedAgents).not.toContain('agent-001')
  })
})
