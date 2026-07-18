'use client'
// src/components/editor/agent-editor-client.tsx
// Root editor component — loaded browser-only via next/dynamic ssr:false in page.tsx.
//
// Architecture:
// - Reads agent from Zustand by agentId (selector form to minimise re-renders)
// - Redirects silently to /agents for unknown IDs (D-07)
// - Holds editorValue in useState — NEVER Zustand (RESEARCH Pitfall 3: store loop)
// - Debounces parse 300ms; on valid: updates lastValidParsed + clears error
//   on invalid: sets parseError but freezes lastValidParsed (D-10, EDITOR-02)
// - Lays out 60/40 split pane with PanelGroup (react-resizable-panels v3, D-01/D-02/D-03)
// Plan 03 additions:
// - YamlJsonToggle with round-trip convertContent (EDITOR-04)
// - Dirty flag header dot (EDITOR-06, D-04/D-13)
// - Publish flow with updateAgent + toast (EDITOR-05, D-11/D-12)
// - Cmd+S shortcut (UI-SPEC Pattern 7)
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import { toast } from 'sonner'
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels'
import { Button } from '@/components/ui/button'
import { useAgentStore } from '@/stores/use-agent-store'
import { agentToYaml, convertContent, parseYaml } from '@/lib/editor/yaml-parser'
import type { EditorMode } from '@/lib/editor/yaml-parser'
import { computeIsDirty } from '@/lib/editor/dirty-flag'
import { DEFAULT_AGENT_YAML } from '@/lib/mock/agent-template'
import type { Agent } from '@/types/agent'
import { CodeEditor } from './code-editor'
import { ErrorBanner } from './error-banner'
import { LivePreviewCard } from './live-preview-card'
import { YamlJsonToggle } from './yaml-json-toggle'

interface AgentEditorClientProps {
  agentId: string
}

export default function AgentEditorClient({ agentId }: AgentEditorClientProps) {
  const router = useRouter()

  // Selector pattern — subscribe only to the specific agent to minimise re-renders
  // (agentId is stable for the lifetime of this page)
  const agent = useAgentStore((s) => s.agents.find((a) => a.id === agentId))
  const updateAgent = useAgentStore((s) => s.updateAgent)
  const hasHydrated = useAgentStore((s) => s._hasHydrated)

  // D-07: silent redirect to /agents for unknown agent IDs — no toast, no 404
  // CR-01: gate on hasHydrated so we don't redirect before localStorage rehydration
  useEffect(() => {
    if (!hasHydrated) return
    if (!agent) {
      router.replace('/agents')
    }
  }, [hasHydrated, agent, router])

  // ────────────────────────────────────────────────────────────────────────────
  // Local editor state — MUST stay in useState, never in Zustand (Pitfall 3)
  // ────────────────────────────────────────────────────────────────────────────

  const [editorValue, setEditorValue] = useState<string>('')
  // Mode toggle (YAML ↔ JSON) — Plan 03
  const [editorMode, setEditorMode] = useState<EditorMode>('yaml')
  const [parseError, setParseError] = useState<string | null>(null)
  const [lastValidParsed, setLastValidParsed] = useState<Partial<Agent>>({})

  // One-time initialisation from store — runs on first mount after agent loads
  const initialized = useRef(false)
  useEffect(() => {
    if (initialized.current || !agent) return
    initialized.current = true

    // Serialize editable fields to YAML; fall back to template for brand-new drafts
    const initialYaml = agentToYaml(agent) || DEFAULT_AGENT_YAML
    setEditorValue(initialYaml)

    // Pre-populate lastValidParsed so the preview is never blank on first open
    const result = parseYaml(initialYaml)
    if (result.ok) setLastValidParsed(result.data)
  }, [agent])

  // ────────────────────────────────────────────────────────────────────────────
  // Dirty flag (Plan 03, EDITOR-06, D-13)
  // savedYaml: serialize saved agent fields to YAML for comparison
  // isDirty: compares editorValue vs savedYaml in the active mode
  // ────────────────────────────────────────────────────────────────────────────

  const savedYaml = useMemo(() => (agent ? agentToYaml(agent) : ''), [agent])
  const isDirty = useMemo(
    () => computeIsDirty(editorValue, savedYaml, editorMode),
    [editorValue, savedYaml, editorMode]
  )

  // ────────────────────────────────────────────────────────────────────────────
  // Debounced change handler — 300ms (Claude's discretion per CONTEXT.md)
  // ────────────────────────────────────────────────────────────────────────────

  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const handleEditorChange = useCallback((val: string) => {
    // Update the controlled value immediately so the editor stays responsive
    setEditorValue(val)

    // Debounce the parse so we don't hit js-yaml on every single keypress
    if (debounceTimer.current) clearTimeout(debounceTimer.current)
    debounceTimer.current = setTimeout(() => {
      const result = parseYaml(val)
      if (result.ok) {
        // Valid YAML: update preview + clear error
        setLastValidParsed(result.data)
        setParseError(null)
      } else {
        // Invalid YAML: set error banner but FREEZE lastValidParsed (D-10)
        // The preview must keep its last valid values — it must not go blank.
        setParseError(result.error)
      }
    }, 300)
  }, [])

  // Cleanup pending debounce on unmount to prevent state updates on dead component
  useEffect(() => {
    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current)
    }
  }, [])

  // ────────────────────────────────────────────────────────────────────────────
  // Mode toggle handler (Plan 03, EDITOR-04)
  // Attempts round-trip conversion via convertContent.
  // On ok:true  → update value + mode + clear error.
  // On ok:false → keep current mode + set error (UI-SPEC copy, no throw).
  // ────────────────────────────────────────────────────────────────────────────

  const handleModeChange = useCallback(
    (next: EditorMode) => {
      if (next === editorMode) return
      const result = convertContent(editorValue, editorMode, next)
      if (result.ok) {
        setEditorValue(result.value)
        setEditorMode(next)
        setParseError(null)
      } else {
        // Failed conversion — keep current mode, show error banner (EDITOR-04 failure path)
        setParseError('Cannot convert: fix errors first')
      }
    },
    [editorValue, editorMode]
  )

  // ────────────────────────────────────────────────────────────────────────────
  // Publish handler (Plan 03, EDITOR-05, D-11/D-12)
  // Guard: no-op when parseError is set — only publish valid content (T-02-04).
  // Writes lastValidParsed + status:'active' then fires success toast.
  // ────────────────────────────────────────────────────────────────────────────

  const handlePublish = useCallback(() => {
    if (parseError) return
    // WR-02: parse current editorValue synchronously instead of relying on the
    // stale 300ms debounce — avoids committing previous valid state when user
    // clicks Publish within the debounce window.
    const result = parseYaml(editorValue)
    if (!result.ok) return
    const saved = { ...result.data, status: 'active' as const }
    updateAgent(agentId, saved)
    // WR-03: normalize editorValue to what was actually saved so the dirty flag
    // (editorValue !== savedYaml) clears after publish — otherwise the '•' dot
    // and enabled Publish button persist even after a successful publish.
    const normalizedYaml = agentToYaml({ ...saved })
    setEditorValue(normalizedYaml)
    setLastValidParsed(result.data)
    toast.success('Agent published successfully')
  }, [parseError, editorValue, updateAgent, agentId])

  // Cmd+S shortcut — mirrors Publish button (UI-SPEC Pattern 7)
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 's') {
        e.preventDefault()
        if (isDirty) handlePublish()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [isDirty, handlePublish])

  // ────────────────────────────────────────────────────────────────────────────
  // Guard: return null while redirect is in-flight (agent not found)
  // ────────────────────────────────────────────────────────────────────────────

  if (!agent) return null

  // ────────────────────────────────────────────────────────────────────────────
  // Render
  // ────────────────────────────────────────────────────────────────────────────

  return (
    <div className="flex h-full flex-col min-h-0">
      {/* ── Header (Plan 03: dirty dot + Publish button) ───────────────────────
          h-14 (56px) fixed height for stable chrome.
          Back nav + agent name + dirty dot (•) + Publish button.
          UI-SPEC Pattern 2: flex justify-between h-14 px-4 border-b shrink-0.
      ──────────────────────────────────────────────────────────────────────── */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-background px-4">
        <div className="flex items-center gap-3">
          {/* Base UI Button uses render prop, not asChild (shadcn v4 migration) */}
          <Button
            variant="ghost"
            size="sm"
            render={<Link href="/agents" />}
            className="flex items-center gap-1"
          >
            <ChevronLeft size={16} aria-hidden="true" />
            Back
          </Button>
          {/* Dirty dot "•" — text-orange-500 ONLY here (UI-SPEC Color contract) */}
          <h1 className="text-lg font-semibold text-foreground">
            {agent.name}
            <span className={isDirty ? 'text-orange-500 ml-1' : 'hidden'}>•</span>
          </h1>
        </div>
        {/* Publish button: disabled when !isDirty (D-13); label always "Publish" */}
        <Button disabled={!isDirty} onClick={handlePublish}>
          Publish
        </Button>
      </header>

      {/* ── Split pane ─────────────────────────────────────────────────────────
          PanelGroup v3 API (NOT v4: Group/orientation/no autoSaveId).
          autoSaveId persists panel sizes to localStorage (D-02).
          flex-1 min-h-0: fills remaining viewport height after h-14 header;
          min-h-0 prevents flex children from overflowing (height chain fix).
      ──────────────────────────────────────────────────────────────────────── */}
      <PanelGroup
        direction="horizontal"
        autoSaveId="agent-editor"
        className="flex-1 min-h-0"
      >
        {/* Left panel — YAML/JSON toggle + ErrorBanner + CodeEditor (60% default) */}
        <Panel defaultSize={60} className="flex flex-col overflow-hidden">
          {/* YAML/JSON toggle — above the editor, pill switcher (UI-SPEC Pattern 3) */}
          <YamlJsonToggle mode={editorMode} onModeChange={handleModeChange} />

          {/* ErrorBanner sits above CodeEditor, not overlaying it (UI-SPEC Pattern 4) */}
          <ErrorBanner message={parseError} />

          {/* CodeEditor fills remaining panel height via flex-1 */}
          <div className="flex-1 overflow-hidden min-h-0">
            <CodeEditor
              value={editorValue}
              mode={editorMode}
              onChange={handleEditorChange}
            />
          </div>
        </Panel>

        {/* Drag handle — UI-SPEC Pattern 1 */}
        <PanelResizeHandle className="w-2 group flex items-center justify-center bg-border hover:bg-blue-500/30 transition-colors duration-150">
          <div className="w-0.5 h-8 rounded-full bg-muted-foreground/30 group-hover:bg-blue-500/50" />
        </PanelResizeHandle>

        {/* Right panel — live preview (40% default, min 20% — D-03) */}
        <Panel defaultSize={40} minSize={20} className="overflow-auto">
          {/* LivePreviewCard fed by lastValidParsed — stays stale on parse errors (D-10) */}
          <LivePreviewCard agent={lastValidParsed} />
        </Panel>
      </PanelGroup>
    </div>
  )
}
