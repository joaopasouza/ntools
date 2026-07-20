---
phase: 03-playground
plan: 02
subsystem: ui

# Dependency graph
requires:
  - phase: 03-playground
    plan: 01
    provides: usePlaygroundStore, useStreamingSimulation, mockPlaygroundResponses, shadcn Tabs/AlertDialog APIs
  - phase: 01-foundation
    provides: useAgentStore (persist), platform layout height chain, mock data bootstrap
  - phase: 02-agent-editor
    provides: agent-editor-client.tsx (estrutura do split-pane, header pattern, Select/Button/Link patterns)
provides:
  - PlaygroundClient (src/components/playground/playground-client.tsx): root com handleSend, split-pane, tracePanelRef/isTraceCollapsed para Plan 03
  - PlaygroundHeader (src/components/playground/playground-header.tsx): h-14, Badge modelo, slot direito vazio para Plan 03
  - AgentSelector (src/components/playground/agent-selector.tsx): dropdown Base UI, router.replace ao selecionar
  - ChatPanel (src/components/playground/chat-panel.tsx): auto-scroll, empty states, input fixo
  - MessageBubble (src/components/playground/message-bubble.tsx): user/agent bolhas, cursor piscante
  - ChatInput (src/components/playground/chat-input.tsx): textarea auto-resize, Enter-to-send
  - Editor entry button (src/components/editor/agent-editor-client.tsx): link Playground no header
affects: [03-03]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - RSC Suspense wrapper para useSearchParams (Next.js 15 Pitfall 2)
    - isStreaming passado apenas para o último índice de mensagem (evita cursor em msgs antigas)
    - Auto-scroll em messages.length (não em content — Pattern 5)
    - Textarea auto-resize via scrollHeight (max 120px) — Pattern 6

key-files:
  created:
    - src/app/(platform)/playground/page.tsx
    - src/components/playground/playground-client.tsx
    - src/components/playground/playground-header.tsx
    - src/components/playground/agent-selector.tsx
    - src/components/playground/chat-panel.tsx
    - src/components/playground/message-bubble.tsx
    - src/components/playground/chat-input.tsx
  modified:
    - src/components/editor/agent-editor-client.tsx

key-decisions:
  - "playground-client.tsx: Task 1 usa placeholder div para ChatPanel (sem import) — Task 2 substitui; garante tsc clean após cada commit atômico"
  - "isStreaming só é true para o último índice em ChatPanel.map() — evita cursor piscante em mensagens antigas do mesmo streaming"
  - "Timestamp de agente não exibido durante streaming ativo — evita layout shift enquanto conteúdo muda"
  - "AgentSelector: sticky top-0 z-10 bg-secondary — visualmente separado do header sem duplicar border"
  - "Playground link no editor: só em !isCreateMode, dentro de flex gap-2 com Publish"

# Metrics
duration: 10min
completed: 2026-07-20
---

# Phase 03 Plan 02: Playground Chat UI Summary

**Slice vertical de chat completo: page RSC com Suspense, PlaygroundClient com handleSend wired ao streaming hook, ChatPanel com auto-scroll e empty states, MessageBubble com cursor piscante, ChatInput com Enter-to-send, AgentSelector com router.replace, e botão Playground no editor**

## Performance

- **Duration:** ~10 min
- **Started:** 2026-07-20T09:30:00Z
- **Completed:** 2026-07-20T09:42:00Z
- **Tasks:** 3
- **Files modified:** 8

## Accomplishments

- `page.tsx` substituído: Server Component com `<Suspense>` (boundary obrigatória para `useSearchParams` no Next.js 15 — PLAY-01/02 host)
- `PlaygroundClient` criado: resolve agente via `useSearchParams().get('agentId')`, `_hasHydrated` para evitar flash, `handleSend` completo (addMessage user → addMessage agent vazio → start(response, onChar/onStepReveal/onComplete)), split-pane `autoSaveId="playground"`, `tracePanelRef`/`isTraceCollapsed` scaffolding para Plan 03
- `PlaygroundHeader` criado: `h-14 shrink-0`, `Badge variant="secondary"` para modelo, slot direito vazio para Plan 03 adicionar Clear + Back-to-editor
- `AgentSelector` criado: Base UI Select com `onValueChange`, `router.replace` ao selecionar, placeholder "Select an agent…", barra sticky
- `ChatPanel` criado: `flex flex-col overflow-hidden min-h-0 h-full`, auto-scroll em `messages.length`, empty states "No agent selected" / "Start a conversation", input fixo `shrink-0`
- `MessageBubble` criado: bolhas user/agent diferenciadas, cursor `animate-pulse text-primary` apenas na última mensagem durante streaming, sem raw HTML injection (ASVS V5)
- `ChatInput` criado: `rows={1}` + auto-resize via `scrollHeight`, Enter-sem-Shift envia, Shift+Enter adiciona newline, Send button `h-10 variant="default"` com ícone lucide
- `agent-editor-client.tsx` modificado: link Playground no header (só em `!isCreateMode`), dentro de `flex gap-2` com Publish

## Task Commits

| Task | Nome | Hash | Arquivos-chave |
|------|------|------|----------------|
| 1 | RSC page + PlaygroundClient + PlaygroundHeader | `921cbc6` | page.tsx, playground-client.tsx, playground-header.tsx |
| 2 | ChatPanel + MessageBubble + ChatInput | `d8c67fe` | chat-panel.tsx, message-bubble.tsx, chat-input.tsx, playground-client.tsx |
| 3 | AgentSelector + editor entry button | `b485b2a` | agent-selector.tsx, playground-client.tsx, agent-editor-client.tsx |

## Props expostos para Plan 03

### PlaygroundClient (`playground-client.tsx`)

Plan 03 deve:
1. **Substituir o placeholder do painel direito** pela `<TracePanel />` — a variável `tracePanelRef` e `isTraceCollapsed` já estão wired nos callbacks `onCollapse`/`onExpand` do Panel
2. O `handleSend` já flui `revealStep` e `addMetrics` para o store — Plan 03 só precisa renderizá-los via `TracePanel`

### PlaygroundHeader (`playground-header.tsx`)

Props atuais: `{ agent: Agent | undefined | null }`

Plan 03 deve estender:
- Adicionar prop `onClear?: () => void` → botão "Clear" com `AlertDialog` no slot direito
- Adicionar prop `agentId?: string` → botão "Back to editor" como `Link` para `/agents/${agentId}/edit`

### AgentSelector, ChatPanel, MessageBubble, ChatInput

Completos — Plan 03 não precisa modificá-los.

## Decisions Made

- **Placeholder em Task 1 para ChatPanel:** Garante commit TypeScript-clean após Task 1 sem depender de Task 2. Task 2 substitui e adiciona import — padrão de tasks sequenciais atômicas.
- **isStreaming por índice em ChatPanel:** `isStreaming && i === messages.length - 1` — cursor piscante aparece apenas na mensagem mais recente, não em todas as mensagens de agente.
- **Timestamp suprimido durante streaming:** Evita layout shift enquanto conteúdo da mensagem muda. Exibido após `isLastAgent` se tornar false.
- **Playground link só em !isCreateMode:** No modo criação não há agentId ainda — link seria inválido.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Referência a `dangerouslySetInnerHTML` em comentário quebraria critério de aceitação**

- **Found during:** Task 2 (verificação de acceptance criteria)
- **Issue:** `grep -c "dangerouslySetInnerHTML"` retornou 1 em vez de 0 — a palavra aparecia no comentário de documentação
- **Fix:** Reescrito o comentário usando linguagem equivalente sem mencionar o atributo proibido
- **Files modified:** `src/components/playground/message-bubble.tsx`
- **Commit:** incluído no `d8c67fe`

---

**Total deviations:** 1 auto-fixada (Rule 1 - comentário quebrando critério de grep)

## Known Stubs

- **Painel direito (trace/metrics):** `playground-client.tsx` linha ~75 renderiza `<p>Trace & Metrics (coming in this phase)</p>` — placeholder intencional para Plan 03. Não impede o objetivo deste plano (chat UI completo). Plan 03 substitui por `<TracePanel />`.

## Threat Flags

| Flag | File | Description |
|------|------|-------------|
| threat_flag: XSS-mitigated | message-bubble.tsx | message.content renderizado como React text node — React escapa por padrão; sem dangerouslySetInnerHTML em nenhum ponto da cadeia de renderização |

T-03-02 (XSS via message content) e T-03-03 (agentId URL param) documentados no threat register do plano — disposições `mitigate` e `accept` respectivamente, ambas implementadas conforme especificado.

## Self-Check: PASSED

- Todos os 7 arquivos criados/modificados existem em disco
- Commits 921cbc6, d8c67fe, b485b2a verificados no git log
- `npx tsc --noEmit` limpo após cada task
- `npx vitest run` green (135 passed, 15 todo)
