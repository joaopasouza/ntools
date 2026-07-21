'use client'
// src/components/editor/agent-editor-client.tsx
// Formulário estruturado de criação/edição de agentes com visualizador YAML/JSON somente leitura.
//
// Architecture:
// - Props: { agentId?: string } — undefined = modo criação, string = modo edição
// - Estado local do formulário em useState (NUNCA Zustand — Anti-Pattern/Pitfall 3)
// - Painel esquerdo (60%): campos Name, Model, System Prompt, Tools, Status
// - Painel direito (40%): CodeEditor readOnly com YAML/JSON gerado do formulário em tempo real
// - Dirty flag via computeFormIsDirty (comparação de campos, não diff de string)
// - Publish: modo edição → updateAgent; modo criação → addAgent + redirect
// - Cmd+S / Ctrl+S: mesmo comportamento do botão Publish (UI-SPEC Pattern 7)
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Check, ChevronLeft, Copy, Download, Loader2, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels'
import { Button, buttonVariants } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'
import { useAgentStore } from '@/stores/use-agent-store'
import { useMcpStore } from '@/stores/use-mcp-store'
import { useGuardrailsStore } from '@/stores/use-guardrails-store'
import { agentToYaml, convertContent } from '@/lib/editor/yaml-parser'
import type { EditorMode } from '@/lib/editor/yaml-parser'
import {
  formToAgentFields,
  computeFormIsDirty,
} from '@/lib/editor/agent-form'
import type { AgentFormValues } from '@/lib/editor/agent-form'
import type { AgentStatus } from '@/types/agent'
import { TagInput } from '@/components/ui/tag-input'
import { Separator } from '@/components/ui/separator'
import { McpStatusBadge } from '@/components/mcp/mcp-status-badge'
import { ConnectServerDialog } from '@/components/mcp/connect-server-dialog'
import { ConnectGuardrailDialog } from '@/components/guardrails/connect-guardrail-dialog'
import { GuardrailCategoryBadge } from '@/components/guardrails/guardrail-category-badge'
import { CodeEditor } from './code-editor'
import { YamlJsonToggle } from './yaml-json-toggle'

async function mockImprovePrompt(text: string): Promise<string> {
  await new Promise((resolve) => setTimeout(resolve, 1500))
  const role =
    text
      .split('\n')[0]
      .replace(/^(you are|act as|you're)\s+/i, '')
      .trim() || 'an AI assistant'
  return `# Role\nYou are ${role}.\n\n## Core Responsibilities\n- ${text.slice(0, 80).replace(/\n/g, ' ')}...\n- Provide accurate, helpful, and contextually appropriate responses\n- Maintain consistency and professionalism in all interactions\n\n## Guidelines\n- Always verify information before providing answers\n- Ask clarifying questions when the request is ambiguous\n- Adapt communication style to the user's level of expertise\n\n## Constraints\n- Do not make up information or hallucinate facts\n- Stay within your defined scope and capabilities\n- Maintain user privacy and data confidentiality`
}

export default function AgentEditorClient({ agentId }: { agentId?: string }) {
  const router = useRouter()
  const isCreateMode = agentId === undefined

  // ────────────────────────────────────────────────────────────────────────────
  // Store selectors (Pitfall 3: estado do formulário NUNCA vai para o Zustand)
  // ────────────────────────────────────────────────────────────────────────────
  const agent = useAgentStore((s) =>
    isCreateMode ? undefined : s.agents.find((a) => a.id === agentId)
  )
  const updateAgent = useAgentStore((s) => s.updateAgent)
  const addAgent = useAgentStore((s) => s.addAgent)
  const hasHydrated = useAgentStore((s) => s._hasHydrated)

  // Cross-store read (MCP-05, D-11): servidores MCP conectados ao agente sendo editado.
  // Seletor retorna referência estável (o próprio array do store); filtragem em useMemo
  // para evitar re-render infinito (Zustand v5 usa Object.is — filter sempre cria novo array).
  const mcpServers = useMcpStore((s) => s.servers)
  const connectAgentToServer = useMcpStore((s) => s.connectAgentToServer)
  const disconnectAgentFromServer = useMcpStore((s) => s.disconnectAgentFromServer)

  // Servidores pendentes em create mode — conectados ao agente após addAgent
  const [pendingServerIds, setPendingServerIds] = useState<string[]>([])

  // Guardrails store selectors
  const guardrailsFromStore = useGuardrailsStore((s) => s.guardrails)
  const connectAgentToGuardrail = useGuardrailsStore((s) => s.connectAgentToGuardrail)
  const disconnectAgentFromGuardrail = useGuardrailsStore((s) => s.disconnectAgentFromGuardrail)
  const [pendingGuardrailIds, setPendingGuardrailIds] = useState<string[]>([])

  const connectedServers = useMemo(
    () =>
      isCreateMode
        ? mcpServers.filter((s) => pendingServerIds.includes(s.id))
        : mcpServers.filter((server) => server.connectedAgents.includes(agentId!)),
    [isCreateMode, mcpServers, agentId, pendingServerIds]
  )
  const connectedServerIds = useMemo(
    () => connectedServers.map((s) => s.id),
    [connectedServers]
  )

  const connectedGuardrails = useMemo(
    () =>
      isCreateMode
        ? guardrailsFromStore.filter((g) => pendingGuardrailIds.includes(g.id))
        : guardrailsFromStore.filter((g) => g.connectedAgents.includes(agentId!)),
    [isCreateMode, guardrailsFromStore, agentId, pendingGuardrailIds]
  )
  const connectedGuardrailIds = useMemo(
    () => connectedGuardrails.map((g) => g.id),
    [connectedGuardrails]
  )

  // D-07: redirect silencioso para /agents quando agente não encontrado (apenas modo edição)
  useEffect(() => {
    if (isCreateMode) return
    if (!hasHydrated) return
    if (!agent) router.replace('/agents')
  }, [isCreateMode, hasHydrated, agent, router])

  // ────────────────────────────────────────────────────────────────────────────
  // Estado local do formulário — MUST stay in useState, never in Zustand
  // Inicializado com defaults de criação; sobrescrito pelo useEffect de edição
  // ────────────────────────────────────────────────────────────────────────────
  const [name, setName] = useState('')
  const [model, setModel] = useState('gpt-4o')
  const [systemPrompt, setSystemPrompt] = useState('')
  const [toolsInput, setToolsInput] = useState<string[]>([])
  const [status, setStatus] = useState<AgentStatus>('draft')
  const [editorMode, setEditorMode] = useState<EditorMode>('yaml')
  const [copied, setCopied] = useState(false)
  const [isImproving, setIsImproving] = useState(false)
  const [promptSuggestion, setPromptSuggestion] = useState<string | null>(null)

  // Inicialização única: em edição, preenche do agente salvo; em criação, mantém defaults
  const initialized = useRef(false)
  useEffect(() => {
    if (initialized.current) return
    if (isCreateMode) {
      initialized.current = true
      return
    }
    if (!agent) return // aguarda o agente carregar do store
    initialized.current = true
    setName(agent.name)
    setModel(agent.model)
    setSystemPrompt(agent.systemPrompt)
    setToolsInput(agent.tools)
    setStatus(agent.status)
  }, [isCreateMode, agent])

  // ────────────────────────────────────────────────────────────────────────────
  // Dirty flag — comparação de campos (não diff de string) — Pattern 2
  // Modo criação: isDirty = name.trim().length > 0
  // Modo edição: isDirty = qualquer campo difere do agente salvo
  // ────────────────────────────────────────────────────────────────────────────
  const isDirty = useMemo(() => {
    const values: AgentFormValues = {
      name,
      model,
      systemPrompt,
      toolsInput: toolsInput.join(', '),
      status,
    }
    return computeFormIsDirty(values, agent ?? null)
  }, [name, model, systemPrompt, toolsInput, status, agent])

  // ────────────────────────────────────────────────────────────────────────────
  // Conteúdo do painel direito — YAML/JSON gerado em tempo real (sem debounce)
  // Formulário garante validade, portanto a geração nunca falha (Pattern 2)
  // ────────────────────────────────────────────────────────────────────────────
  const displayContent = useMemo(() => {
    const values: AgentFormValues = {
      name,
      model,
      systemPrompt,
      toolsInput: toolsInput.join(', '),
      status,
    }
    const fields = formToAgentFields(values)
    const extended: Record<string, unknown> = { ...fields }
    if (connectedGuardrails.length > 0) {
      extended.guardrails = connectedGuardrails.map((g) => g.rule)
    }
    if (connectedServers.length > 0) {
      extended.mcp = connectedServers.map((s) => s.endpoint)
    }
    const generatedYaml = agentToYaml(extended)
    if (editorMode === 'yaml') return generatedYaml
    const jsonResult = convertContent(generatedYaml, 'yaml', 'json')
    return jsonResult.ok ? jsonResult.value : generatedYaml
  }, [name, model, systemPrompt, toolsInput, status, editorMode, connectedServers, connectedGuardrails])

  // ────────────────────────────────────────────────────────────────────────────
  // Publish handler
  // Edição: updateAgent(id, fields) + toast
  // Criação: addAgent({...fields, id, createdAt}) + toast + router.replace
  // NÃO força status 'active' — preserva o status do formulário (D-02.1-02)
  // ────────────────────────────────────────────────────────────────────────────
  const handlePublish = useCallback(() => {
    const values: AgentFormValues = {
      name,
      model,
      systemPrompt,
      toolsInput: toolsInput.join(', '),
      status,
    }
    const fields = formToAgentFields(values)

    if (!isCreateMode) {
      updateAgent(agentId!, fields)
      toast.success('Agent published successfully')
    } else {
      const newId = crypto.randomUUID()
      addAgent({ id: newId, ...fields, createdAt: new Date().toISOString() })
      pendingServerIds.forEach((sId) => connectAgentToServer(sId, newId))
      pendingGuardrailIds.forEach((gId) => connectAgentToGuardrail(gId, newId))
      toast.success('Agent created successfully')
      router.replace(`/agents/edit?id=${newId}`)
    }
  }, [
    name,
    model,
    systemPrompt,
    toolsInput,
    status,
    isCreateMode,
    agentId,
    updateAgent,
    addAgent,
    router,
    pendingServerIds,
    connectAgentToServer,
    pendingGuardrailIds,
    connectAgentToGuardrail,
  ])

  const handleCopy = useCallback(() => {
    if (!navigator.clipboard) {
      toast.error('Clipboard not available in this context')
      return
    }
    navigator.clipboard.writeText(displayContent).then(() => {
      toast.success('Copied to clipboard')
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    }).catch(() => {
      toast.error('Failed to copy to clipboard')
    })
  }, [displayContent])

  const handleDownload = useCallback(() => {
    const ext = editorMode === 'yaml' ? '.yaml' : '.json'
    const slug = (name.trim() || 'agent').toLowerCase().replace(/\s+/g, '-')
    const filename = `${slug}${ext}`
    const blob = new Blob([displayContent], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }, [displayContent, editorMode, name])

  const handleImprovePrompt = useCallback(async () => {
    setIsImproving(true)
    const result = await mockImprovePrompt(systemPrompt)
    setPromptSuggestion(result)
    setIsImproving(false)
  }, [systemPrompt])

  // Cmd+S / Ctrl+S — mesmo comportamento do botão Publish (UI-SPEC Pattern 7)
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

  // Guard: não renderiza em modo edição enquanto redirect está em andamento
  if (!isCreateMode && !agent) return null

  // ────────────────────────────────────────────────────────────────────────────
  // Render
  // ────────────────────────────────────────────────────────────────────────────

  return (
    <div className="flex h-full flex-col min-h-0">
      {/* ── Header ──────────────────────────────────────────────────────────────
          h-14 (56px) fixo; Back nav + título + dirty dot (•) + Publish button.
          UI-SPEC Pattern 2: flex justify-between h-14 px-4 border-b shrink-0.
      ──────────────────────────────────────────────────────────────────────── */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-background px-4">
        <div className="flex items-center gap-3">
          <Link
            href="/agents"
            className={cn(
              buttonVariants({ variant: 'ghost', size: 'sm' }),
              'flex items-center gap-1'
            )}
          >
            <ChevronLeft size={16} aria-hidden="true" />
            Back
          </Link>
          <h1 className="text-lg font-semibold text-foreground">
            {isCreateMode ? 'New Agent' : agent?.name}
            {/* Dirty dot "•" — text-orange-500 ONLY here (UI-SPEC Color contract) */}
            <span className={isDirty ? 'text-orange-500 ml-1' : 'hidden'}>•</span>
          </h1>
        </div>
        <div className="flex items-center gap-2">
          {/* Botão Playground: disponível apenas em modo edição (agente já salvo) */}
          {!isCreateMode && (
            <Link
              href={`/playground?agentId=${agentId}`}
              className={cn(
                buttonVariants({ variant: 'outline', size: 'sm' }),
                'flex items-center gap-1'
              )}
            >
              Playground
            </Link>
          )}
          {/* Publish button: disabled quando !isDirty */}
          <Button disabled={!isDirty} onClick={handlePublish}>
            Publish
          </Button>
        </div>
      </header>

      {/* ── Split pane ──────────────────────────────────────────────────────────
          PanelGroup v3 API; autoSaveId persiste tamanhos no localStorage.
          flex-1 min-h-0: preenche altura restante após o header h-14.
      ──────────────────────────────────────────────────────────────────────── */}
      <PanelGroup
        direction="horizontal"
        autoSaveId="agent-editor"
        className="flex-1 min-h-0"
      >
        {/* ── Painel esquerdo — formulário estruturado (60%) ──────────────────
            overflow-y-auto no container interno para scroll quando ultrapassar altura.
            Campos na ordem obrigatória: Name, Model, System Prompt, Tools, Status.
        ─────────────────────────────────────────────────────────────────────── */}
        <Panel defaultSize={60} className="flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto p-4">
            <div className="space-y-4">
              {/* Name */}
              <div className="flex flex-col gap-1">
                <Label
                  htmlFor="agent-name"
                  className="text-sm font-medium text-foreground"
                >
                  Name
                </Label>
                <Input
                  id="agent-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Support Bot"
                />
              </div>

              {/* Model */}
              <div className="flex flex-col gap-1">
                <Label className="text-sm font-medium text-foreground">
                  Model
                </Label>
                <Select
                  value={model}
                  onValueChange={(val) => setModel(val as string)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="gpt-4o">gpt-4o</SelectItem>
                    <SelectItem value="claude-3-5-sonnet">
                      claude-3-5-sonnet
                    </SelectItem>
                    <SelectItem value="gemini-2.0-flash">
                      gemini-2.0-flash
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* System Prompt */}
              <div className="flex flex-col gap-1">
                <Label
                  htmlFor="agent-system-prompt"
                  className="text-sm font-medium text-foreground"
                >
                  System Prompt
                </Label>
                <Textarea
                  id="agent-system-prompt"
                  value={systemPrompt}
                  onChange={(e) => setSystemPrompt(e.target.value)}
                  placeholder="You are a helpful assistant..."
                  rows={4}
                />
                {systemPrompt.trim() !== '' && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="mt-1 gap-1.5"
                    disabled={isImproving}
                    onClick={handleImprovePrompt}
                  >
                    {isImproving ? (
                      <>
                        <Loader2 size={13} className="animate-spin" aria-hidden />
                        Melhorando...
                      </>
                    ) : (
                      'Melhorar prompt'
                    )}
                  </Button>
                )}
                {promptSuggestion !== null && (
                  <div className="mt-2 rounded-lg border bg-muted/30 p-3 space-y-2">
                    <p className="text-xs font-semibold text-foreground">Sugestão da IA</p>
                    <pre className="text-xs text-muted-foreground whitespace-pre-wrap break-words">
                      {promptSuggestion}
                    </pre>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          navigator.clipboard
                            .writeText(promptSuggestion)
                            .then(() => toast.success('Copiado'))
                            .catch(() => toast.error('Falha ao copiar'))
                        }
                      >
                        Copiar sugestão
                      </Button>
                      <Button
                        type="button"
                        variant="default"
                        size="sm"
                        onClick={() => {
                          setSystemPrompt(promptSuggestion)
                          setPromptSuggestion(null)
                        }}
                      >
                        Usar sugestão
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              {/* Tools */}
              <div className="flex flex-col gap-1">
                <Label
                  htmlFor="agent-tools"
                  className="text-sm font-medium text-foreground"
                >
                  Tools
                </Label>
                <TagInput
                  inputId="agent-tools"
                  value={toolsInput}
                  onChange={setToolsInput}
                  placeholder="search_kb, escalate..."
                />
              </div>

              {/* Status */}
              <div className="flex flex-col gap-1">
                <Label className="text-sm font-medium text-foreground">
                  Status
                </Label>
                <Select
                  value={status}
                  onValueChange={(val) => setStatus(val as AgentStatus)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">draft</SelectItem>
                    <SelectItem value="active">active</SelectItem>
                    <SelectItem value="inactive">inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Connected MCP Servers (MCP-05, D-gl1) */}
              <Separator className="my-4" />
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-sm font-semibold text-foreground">
                    Connected MCP Servers
                  </h2>
                  <ConnectServerDialog
                    connectedServerIds={connectedServerIds}
                    onConnect={(serverId) => {
                      if (isCreateMode) {
                        setPendingServerIds((prev) => [...prev, serverId])
                      } else {
                        connectAgentToServer(serverId, agentId!)
                      }
                    }}
                  />
                </div>
                {connectedServers.length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    No MCP servers connected.
                  </p>
                ) : (
                  <ul>
                    {connectedServers.map((server) => (
                      <li
                        key={server.id}
                        className="flex items-center gap-2 py-2"
                      >
                        <span className="text-sm">{server.name}</span>
                        <McpStatusBadge status={server.status} />
                        <Link
                          href={`/mcp/${server.id}`}
                          className="text-xs text-primary hover:underline ml-auto"
                        >
                          View details
                        </Link>
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label={`Disconnect ${server.name}`}
                          onClick={() => {
                            if (isCreateMode) {
                              setPendingServerIds((prev) => prev.filter((id) => id !== server.id))
                            } else {
                              disconnectAgentFromServer(server.id, agentId!)
                            }
                          }}
                        >
                          <Trash2 size={14} aria-hidden />
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Guardrails */}
              <Separator className="my-4" />
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-sm font-semibold text-foreground">
                    Guardrails
                  </h2>
                  <ConnectGuardrailDialog
                    connectedGuardrailIds={connectedGuardrailIds}
                    onConnect={(guardrailId) => {
                      if (isCreateMode) {
                        setPendingGuardrailIds((prev) => [...prev, guardrailId])
                      } else {
                        connectAgentToGuardrail(guardrailId, agentId!)
                      }
                    }}
                  />
                </div>
                {connectedGuardrails.length === 0 ? (
                  <p className="text-xs text-muted-foreground">No guardrails applied.</p>
                ) : (
                  <ul>
                    {connectedGuardrails.map((guardrail) => (
                      <li key={guardrail.id} className="flex items-center gap-2 py-2">
                        <span className="text-sm">{guardrail.name}</span>
                        <GuardrailCategoryBadge category={guardrail.category} />
                        <Button
                          variant="ghost"
                          size="sm"
                          className="ml-auto"
                          aria-label={`Remove ${guardrail.name}`}
                          onClick={() => {
                            if (isCreateMode) {
                              setPendingGuardrailIds((prev) =>
                                prev.filter((id) => id !== guardrail.id)
                              )
                            } else {
                              disconnectAgentFromGuardrail(guardrail.id, agentId!)
                            }
                          }}
                        >
                          <Trash2 size={14} aria-hidden />
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </Panel>

        {/* Drag handle — UI-SPEC Pattern 1 */}
        <PanelResizeHandle className="w-2 group flex items-center justify-center bg-border hover:bg-blue-500/30 transition-colors duration-150">
          <div className="w-0.5 h-8 rounded-full bg-muted-foreground/30 group-hover:bg-blue-500/50" />
        </PanelResizeHandle>

        {/* ── Painel direito — visualizador YAML/JSON somente leitura (40%) ────
            YamlJsonToggle no topo; CodeEditor readOnly abaixo (EDITOR-FORM-03).
            Geração derivada do formulário — sempre válida, sem banner de erro.
        ─────────────────────────────────────────────────────────────────────── */}
        <Panel defaultSize={40} minSize={20} className="flex flex-col overflow-hidden">
          <YamlJsonToggle
            mode={editorMode}
            onModeChange={setEditorMode}
            actions={
              <>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={handleCopy}
                  title="Copy"
                  aria-label="Copy to clipboard"
                  disabled={isCreateMode || isDirty}
                >
                  {copied ? <Check size={13} aria-hidden /> : <Copy size={13} aria-hidden />}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={handleDownload}
                  title="Download"
                  aria-label="Download file"
                  disabled={isCreateMode || isDirty}
                >
                  <Download size={13} aria-hidden />
                </Button>
              </>
            }
          />
          <div className="flex-1 overflow-hidden min-h-0">
            <CodeEditor
              value={displayContent}
              mode={editorMode}
              onChange={() => {}}
              readOnly
              lineWrapping
            />
          </div>
        </Panel>
      </PanelGroup>
    </div>
  )
}
