'use client'
// src/components/editor/live-preview-card.tsx
// Dedicated preview component for the agent editor (D-08).
// NOT a reuse of AgentCard — this is a read-only display fed by lastValidParsed
// and must update on every valid keystroke.
//
// Security: systemPrompt is rendered as escaped JSX text only — no
// dangerouslySetInnerHTML (T-02-02: XSS prevention).
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import type { Agent } from '@/types/agent'

const MAX_PROMPT_LENGTH = 120

interface LivePreviewCardProps {
  // Accepts Partial<Agent> — lastValidParsed is updated only on valid parses
  // so some fields may be undefined during initial editor load (D-10).
  agent: Partial<Agent>
}

export function LivePreviewCard({ agent }: LivePreviewCardProps) {
  const name = agent.name ?? 'Unnamed Agent'
  const model = agent.model ?? '—'
  const systemPrompt = agent.systemPrompt ?? ''
  const tools = agent.tools

  // UI-SPEC Pattern 6: truncate at 120 chars with trailing ellipsis
  const promptExcerpt =
    systemPrompt.length > MAX_PROMPT_LENGTH
      ? `${systemPrompt.slice(0, MAX_PROMPT_LENGTH)}…`
      : systemPrompt

  // D-09 copy: "N tools configured" / "No tools configured"
  const toolCount = tools?.length ?? 0
  const toolsText =
    toolCount > 0 ? `${toolCount} tools configured` : 'No tools configured'

  return (
    <Card className="bg-card border border-border rounded-lg p-6 h-full">
      <CardHeader className="p-0 mb-3">
        {/* UI-SPEC Typography: card heading text-base font-semibold */}
        <h2 className="text-base font-semibold text-foreground">{name}</h2>
        {/* Model badge — secondary variant, fallback "—" */}
        <Badge variant="secondary" className="text-xs font-semibold mt-1 self-start">
          {model}
        </Badge>
      </CardHeader>
      <CardContent className="p-0 space-y-2">
        {/* System prompt section */}
        <div>
          <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide mb-1">
            System prompt
          </p>
          {/* JSX text rendering — React escapes all content automatically (T-02-02) */}
          <p className="text-sm text-muted-foreground">{promptExcerpt}</p>
        </div>
        {/* Tool count — exact copy per D-09 / UI-SPEC Copywriting Contract */}
        <p className="text-xs text-muted-foreground">{toolsText}</p>
      </CardContent>
    </Card>
  )
}
