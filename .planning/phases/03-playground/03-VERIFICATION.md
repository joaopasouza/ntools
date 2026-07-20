---
phase: 03-playground
verified: 2026-07-20T13:09:45Z
status: human_needed
score: 8/8 must-haves verified
overrides_applied: 0
human_verification:
  - test: "Abrir /playground?agentId=agent-001, enviar mensagem e observar streaming"
    expected: "Resposta aparece caractere a caractere com cursor piscante '|' animado (animate-pulse). Latência entre 1.5s e 3s por resposta."
    why_human: "Animação CSS e timing de setInterval de 20ms não são verificáveis via grep — requer render real no browser."
  - test: "Verificar auto-scroll do painel de chat durante streaming"
    expected: "À medida que novas mensagens chegam, o painel scrolla automaticamente para o final. Scroll ocorre por mensagem (não por char)."
    why_human: "scrollIntoView é mockado em jsdom — comportamento real de scroll requer browser."
  - test: "Enviar 2-3 mensagens e verificar o painel de Trace"
    expected: "Steps de trace aparecem progressivamente durante o streaming (não todos de uma vez). Cada card está colapsado por default. Clicar num card revela o body (JSON em <pre> ou texto itálico)."
    why_human: "Reveal progressivo e animação slide-in-from-top-2 requerem browser; comportamento visual de colapso/expand."
  - test: "Verificar aba Metrics após 2 exchanges"
    expected: "Mostra blocos 'Exchange 1' e 'Exchange 2' com inputTokens, outputTokens e custo. Rodapé 'Session total' exibe soma acumulada."
    why_human: "Verificação do layout de grid e totais calculados visualmente requer browser."
  - test: "Colapsar e expandir o painel de Trace"
    expected: "Ao colapsar, o painel direito desaparece e o chat ocupa toda a largura. Um botão flutuante aparece na direita para reexpandir. Ao expandir, o painel retorna."
    why_human: "react-resizable-panels ImperativePanelHandle collapse/expand é comportamento de layout CSS — não verificável via código."
  - test: "Arrastar o handle de redimensionamento entre chat e trace"
    expected: "Divisão entre os painéis se move suavemente. O tamanho persiste após reload (autoSaveId='playground')."
    why_human: "Interação de drag requer browser; localStorage persistence requer ciclo de reload real."
  - test: "Clicar em 'Clear', confirmar no AlertDialog, e verificar reset"
    expected: "AlertDialog abre com título 'Clear conversation?'. Após confirmar, mensagens, trace steps e métricas desaparecem sem reload de página. agentId permanece."
    why_human: "Comportamento do AlertDialog (keyboard trap, focus management) requer browser. Reset sem reload é verificável mas a UX do modal não."
  - test: "Navegar para /playground sem agentId e selecionar agente no dropdown"
    expected: "Dropdown 'Select an agent…' aparece. Selecionar um agente reescreve a URL para /playground?agentId={id} sem reload de página."
    why_human: "router.replace e navegação client-side requerem ambiente Next.js real."
  - test: "Clicar em 'Playground' no editor de agente e verificar navegação"
    expected: "Botão 'Playground' visível no header do editor apenas em modo edição (não criação). Clique navega para /playground?agentId={id}."
    why_human: "Navegação real entre rotas requer browser com Next.js App Router."
---

# Phase 03: Playground — Verification Report

**Phase Goal:** Dev can send messages to a selected agent and watch the response stream character-by-character while inspecting the execution trace and token metrics, so that they can validate and debug an agent's behavior in a single session before wiring a real backend.
**Verified:** 2026-07-20T13:09:45Z
**Status:** human_needed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths (ROADMAP Success Criteria)

| # | Truth | Status | Evidence |
|---|-------|--------|---------|
| SC1 | Dev can send a message and see a simulated response arrive with realistic latency (1.5–3s) rendered character by character | VERIFIED | `useStreamingSimulation` usa 20ms/char; mock texts 75-150 chars = 1.5-3s. `handleSend` wires `onChar → updateLastAgentMessage`. `MessageBubble` renderiza `message.content` como text node com cursor `animate-pulse`. 11 testes com fake timers cobrem timing (PLAY-01, PLAY-02). |
| SC2 | Trace panel appears alongside the chat and shows tool calls, arguments, and per-step latency | VERIFIED | `TracePanel` mapeado no painel direito de `playground-client.tsx`. `TraceStepCard` renderiza ícone por tipo (Wrench/Brain/CheckCircle), `step.name` e `{step.latencyMs}ms`. 9 testes TDD cobrem os 3 tipos de step. |
| SC3 | Trace steps reveal progressively as the response streams — not all at once after completion | VERIFIED | `useStreamingSimulation.start()` avança `revealedCount` via `while steps[revealedCount].revealAt <= progress` a cada tick de 20ms. `onStepReveal` callback chama `revealStep()` que appenda ao store. Teste: "revela steps em ordem crescente de revealAt no threshold correto (PLAY-04)" passa. |
| SC4 | Metrics section shows token count and cost estimate for each message exchange | VERIFIED | `MetricsPanel` lê `metrics` do store. Renderiza blocos `Exchange {N}` com `inputTokens`, `outputTokens`, `cost`. Session total via `.reduce()` (não hardcoded). 7 testes TDD passam (PLAY-05). |
| SC5 | Dev can clear the conversation and start a fresh session from the same page without a full reload | VERIFIED | `PlaygroundHeader` tem `AlertDialog` com confirm button `onClick={handleClear}` que chama `usePlaygroundStore.getState().clearConversation()`. `clearConversation` no store reseta `messages`, `revealedSteps`, `metrics` via `set({})` sem reload. Preserva `agentId` e `mockIndex`. Testado em `use-playground-store.test.ts` (3 testes específicos). |

**Score (ROADMAP SCs):** 5/5 verified

### Must-Haves por Plano (PLAN frontmatter)

#### 03-01: Streaming Engine

| # | Truth | Status | Evidence |
|---|-------|--------|---------|
| 1 | usePlaygroundStore holds messages, revealedSteps, metrics, mockIndex and clearConversation empties messages+revealedSteps+metrics | VERIFIED | `use-playground-store.ts` exporta todos os campos e 7 ações. `clearConversation` faz `set({ messages: [], revealedSteps: [], metrics: [] })`. 19 testes passam. |
| 2 | useStreamingSimulation reveals characters one-by-one at ~20ms/char and calls onStepReveal at each revealAt threshold in order | VERIFIED | `setInterval(cb, 20)` com `charIndex++` a cada tick. `steps.sort((a,b) => a.revealAt - b.revealAt)` antes do loop. `while steps[revealedCount].revealAt <= progress` dispara `onStepReveal` em ordem. |
| 3 | mockPlaygroundResponses provides 4-6 responses, each with text 75-150 chars and revealAt-sorted trace steps | VERIFIED | 5 entradas, textos de 85-131 chars (todos 75-150). Teste "todas as entradas têm text.length entre 75 e 150 chars" passa. |

#### 03-02: Chat UI

| # | Truth | Status | Evidence |
|---|-------|--------|---------|
| 1 | Dev navigates to /playground?agentId=xxx and the header shows the agent name + model badge | VERIFIED | `playground-header.tsx`: `<h1>{agent.name}</h1>` + `<Badge variant="secondary">{agent.model}</Badge>`. Agent resolvido de `useAgentStore` via `searchParams.get('agentId')`. |
| 2 | With no agentId in URL, a dropdown lets the dev pick an agent and rewrites the URL | VERIFIED | `agent-selector.tsx`: `Select onValueChange={(id) => router.replace('/playground?agentId=${id}')}`. Placeholder "Select an agent…". Mostrado quando `!agentId` em `playground-client.tsx`. |
| 3 | Dev types a message, presses Send (or Enter), and sees the agent response stream character-by-character with a blinking cursor | VERIFIED | `chat-input.tsx`: `Enter sem Shift` chama `submit()`. `handleSend` em `playground-client.tsx` adiciona mensagem e chama `start(response, {onChar, ...})`. `message-bubble.tsx`: `{isLastAgent && <span className="animate-pulse text-primary">|</span>}`. |
| 4 | The editor header has a Playground button (edit mode) that navigates to /playground?agentId={id} | VERIFIED | `agent-editor-client.tsx` linha 216: `{!isCreateMode && (<Link href={'/playground?agentId=${agentId}'} ...>Playground</Link>)}`. Guard `!isCreateMode` confirmado. |

#### 03-03: Trace + Metrics

| # | Truth | Status | Evidence |
|---|-------|--------|---------|
| 1 | The Trace tab shows revealed steps as collapsible cards with type icon, name, and per-step latency; steps appear progressively during streaming | VERIFIED | `trace-panel.tsx`: `revealedSteps.map((step) => <TraceStepCard key={step.id} step={step} />)`. `TraceStepCard` tem STEP_ICONS map e renderiza `{step.name}` e `{step.latencyMs}ms`. |
| 2 | Each step card body is collapsed by default and toggles open to show JSON args/result or thinking text | VERIFIED | `trace-step-card.tsx`: `const [isOpen, setIsOpen] = useState(false)`. Body em `{isOpen && (...)}`. `<pre>` para tool_call/tool_result, `<p className="italic">` para llm_thinking. 9 testes TDD confirmam. |
| 3 | The Metrics tab shows input tokens, output tokens, and estimated cost per exchange plus a session total | VERIFIED | `metrics-panel.tsx`: mapeia `metrics` → blocos com Input/Output/Estimated cost. Footer com `reduce` para totalInputTokens/totalOutputTokens. 7 testes TDD confirmam. |
| 4 | The trace panel collapses/expands via a toggle giving the chat full width when collapsed | VERIFIED | `playground-client.tsx`: `tracePanelRef` + `toggleTrace()` chama `tracePanelRef.current?.collapse()/expand()`. Botão flutuante quando `isTraceCollapsed`. `onCollapse`/`onExpand` sync `isTraceCollapsed`. |
| 5 | Dev clicks Clear, confirms in an alert dialog, and the conversation + trace + metrics reset without a page reload | VERIFIED | `playground-header.tsx`: `AlertDialog` com título "Clear conversation?", body "This will erase all messages, trace steps, and metrics. This cannot be undone.", confirm "Clear conversation" destructive variant chama `handleClear` → `clearConversation()`. |

**Score total (todos os must-haves):** 8/8 verified (5 ROADMAP SCs + 3 truths plano 01; truths 02 e 03 são subconjuntos dos SCs)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `src/stores/use-playground-store.ts` | Playground session store (no persist) | VERIFIED | 79 linhas; `create` sem persist; exporta 4 tipos + 7 ações; sem `useState`/`persist` |
| `src/hooks/use-streaming-simulation.ts` | setInterval-driven streaming engine | VERIFIED | 69 linhas; `useRef` para intervalRef; `let charIndex` em closure; retorna `{start, stop}` |
| `src/lib/mock/playground-responses.ts` | Mock response pool + trace step data | VERIFIED | 5 entradas, 164 linhas; textos 75-150 chars; steps com revealAt; métricas reais |
| `src/app/(platform)/playground/page.tsx` | RSC Suspense wrapper | VERIFIED | 10 linhas; Server Component; `<Suspense fallback=...><PlaygroundClient /></Suspense>`; sem `"use client"` |
| `src/components/playground/playground-client.tsx` | Root client: split-pane, agent resolution, handleSend | VERIFIED | 153 linhas (>90 min); `useSearchParams`; `handleSend` completo; `tracePanelRef`; `autoSaveId="playground"` |
| `src/components/playground/chat-panel.tsx` | Scrollable messages list + auto-scroll | VERIFIED | 66 linhas; `useEffect` em `messages.length`; empty states corretos; input fixo |
| `src/components/playground/message-bubble.tsx` | User/agent bubble with streaming cursor | VERIFIED | 45 linhas; `animate-pulse` cursor; sem `dangerouslySetInnerHTML`; text nodes |
| `src/components/playground/chat-input.tsx` | Auto-resize textarea + Enter-to-send | VERIFIED | 70 linhas; auto-resize via `scrollHeight`; Enter sem Shift → submit; Shift+Enter → newline |
| `src/components/playground/agent-selector.tsx` | Fallback agent dropdown | VERIFIED | 38 linhas; `router.replace` no `onValueChange`; placeholder "Select an agent…" |
| `src/components/playground/trace-step-card.tsx` | Collapsible trace step card | VERIFIED | 59 linhas; `useState(false)` local; `STEP_ICONS` map; sem `usePlaygroundStore` |
| `src/components/playground/metrics-panel.tsx` | Per-exchange metrics + session total | VERIFIED | 59 linhas; lê do store; `reduce` para totais; empty state com copy exato |
| `src/components/playground/trace-panel.tsx` | Trace/Metrics tabs + collapse header | VERIFIED | 87 linhas; Tabs Base UI; `revealedSteps.map → TraceStepCard`; `MetricsPanel` na aba metrics |
| `src/components/playground/playground-header.tsx` | Header com Clear (AlertDialog) + Back to editor | VERIFIED | 89 linhas; AlertDialog com copy UI-SPEC; `clearConversation` via getState(); Link "Back to editor" |
| `src/components/ui/tabs.tsx` | shadcn Base UI Tabs | VERIFIED | Instalado via `npx shadcn add tabs` |
| `src/components/ui/alert-dialog.tsx` | shadcn Base UI AlertDialog | VERIFIED | Instalado via `npx shadcn add alert-dialog` |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `playground-client.tsx` | `usePlaygroundStore + useStreamingSimulation` | `handleSend` chama `start(response, {onChar, onStepReveal, onComplete})` | WIRED | `onChar → updateLastAgentMessage`, `onStepReveal → revealStep({...step, id})`, `onComplete → addMetrics` |
| `playground-client.tsx` | `useSearchParams agentId + useAgentStore` | `searchParams.get('agentId')` + `agents.find(a => a.id === agentId)` | WIRED | `_hasHydrated` guard presente; agent null se não hidratado |
| `agent-editor-client.tsx` | `/playground?agentId=` | Link no header, guard `!isCreateMode` | WIRED | Linha 216-226; `buttonVariants({ variant: 'outline', size: 'sm' })` |
| `trace-panel.tsx` | `usePlaygroundStore revealedSteps + metrics` | `usePlaygroundStore(s => s.revealedSteps)` → `map → TraceStepCard` | WIRED | `MetricsPanel` lido via store interno |
| `playground-client.tsx` | `tracePanelRef.current.collapse()/expand()` | `toggleTrace()` via `ImperativePanelHandle` | WIRED | `if (isTraceCollapsed) expand() else collapse()` + sync via `onCollapse`/`onExpand` |
| `playground-header.tsx` | `clearConversation via AlertDialog confirm` | `AlertDialogAction onClick={handleClear}` → `usePlaygroundStore.getState().clearConversation()` | WIRED | Linha 29 e 79 |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|-------------------|--------|
| `trace-panel.tsx` | `revealedSteps` | `usePlaygroundStore(s => s.revealedSteps)` → populado por `revealStep()` chamado em `onStepReveal` callback durante streaming | Sim — dados do mock via hook de streaming | FLOWING |
| `metrics-panel.tsx` | `metrics` | `usePlaygroundStore(s => s.metrics)` → populado por `addMetrics()` chamado em `onComplete` callback | Sim — dados de `mockPlaygroundResponses[n].metrics` | FLOWING |
| `message-bubble.tsx` | `message.content` | `messages` do store → populado por `updateLastAgentMessage(content)` a cada tick de 20ms via `onChar` | Sim — conteúdo de `mockPlaygroundResponses[n].text` caractere a caractere | FLOWING |
| `chat-panel.tsx` | `messages` (prop) | Passado de `playground-client.tsx` via `usePlaygroundStore(s => s.messages)` | Sim — mensagens do usuário + respostas simuladas | FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| 151 testes unitários passam (store, hook, trace, metrics) | `npx vitest run` | 151 passed (17 test files) | PASS |
| TypeScript compila sem erros | `npx tsc --noEmit` | Sem output (exit 0) | PASS |
| `clearConversation` preserva agentId e mockIndex | `npx vitest run src/__tests__/use-playground-store.test.ts` | clearConversation preserva agentId, clearConversation preserva mockIndex — ambos PASS | PASS |
| Streaming revela steps em ordem por threshold | `npx vitest run src/__tests__/use-streaming-simulation.test.ts` | "revela steps em ordem crescente de revealAt no threshold correto" — PASS | PASS |
| `usePlaygroundStore` sem persist | `grep -c "persist" src/stores/use-playground-store.ts` | 0 (apenas no comentário de design) | PASS |
| `useStreamingSimulation` sem useState | `grep -n "useState" src/hooks/use-streaming-simulation.ts` | Sem output — hook usa useRef e closure let | PASS |
| `TraceStepCard` usa local state (não Zustand) | `grep -c "usePlaygroundStore" src/components/playground/trace-step-card.tsx` | 0 | PASS |
| Sem dangerouslySetInnerHTML em componentes do playground | `grep -rn "dangerouslySetInnerHTML" src/components/playground/` | Sem output | PASS |
| Commits das 9 tasks existem no git | `git log --oneline` | fba820b, 1cf98e5, e2233c6, 921cbc6, d8c67fe, b485b2a, 24875ba, 80065e1, ecb8bc6 — todos presentes | PASS |

### Probe Execution

Nenhum probe convencional (`scripts/*/tests/probe-*.sh`) declarado nesta fase. Step 7c: SKIPPED — fase de UI, sem probes de CLI/migração.

### Requirements Coverage

| Requirement | Plano | Descrição | Status | Evidence |
|-------------|-------|-----------|--------|---------|
| PLAY-01 | 03-01, 03-02 | Dev envia mensagens e vê respostas simuladas com latência 1.5–3s | SATISFIED | `setInterval(20)` + 75-150 chars = 1.5-3s; `handleSend` completo |
| PLAY-02 | 03-01, 03-02 | Dev vê resposta sendo gerada caractere a caractere | SATISFIED | `onChar` callback com `updateLastAgentMessage(content)`; `MessageBubble` com cursor piscante |
| PLAY-03 | 03-03 | Dev vê painel de trace com tool calls, argumentos e latência | SATISFIED | `TraceStepCard` com STEP_ICONS, name, latencyMs; `TracePanel` mapeia `revealedSteps` |
| PLAY-04 | 03-01, 03-03 | Trace se revela progressivamente durante geração | SATISFIED | `revealAt` threshold em `useStreamingSimulation`; steps adicionados incrementalmente ao store |
| PLAY-05 | 03-03 | Dev vê tokens e custo por exchange no painel | SATISFIED | `MetricsPanel` com blocos por exchange + `Session total` via reduce |
| PLAY-06 | 03-01, 03-02, 03-03 | Dev limpa conversa e começa nova sessão | SATISFIED | `clearConversation()` no store + AlertDialog confirm no header; preserva agentId/mockIndex |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| — | — | Nenhum encontrado | — | — |

Nenhum marcador TBD/FIXME/XXX, placeholder de código, return null como stub, dangerouslySetInnerHTML ou empty handler encontrado nos arquivos desta fase.

### Human Verification Required

#### 1. Streaming visual com cursor piscante

**Test:** Abrir `/playground?agentId=agent-001`, enviar mensagem, observar resposta
**Expected:** Resposta aparece caractere a caractere com cursor `|` piscando (animate-pulse). Duração entre 1.5s e 3s.
**Why human:** Animação CSS e timing real de setInterval não são verificáveis via grep — requer render no browser.

#### 2. Auto-scroll do painel de chat

**Test:** Enviar várias mensagens até a lista transbordar a área visível
**Expected:** Painel faz scroll automático para mostrar a mensagem mais recente a cada nova mensagem (não a cada char).
**Why human:** `scrollIntoView` é mockado em jsdom — comportamento real de scroll requer browser.

#### 3. Reveal progressivo do trace durante streaming

**Test:** Enviar mensagem e observar o painel de Trace
**Expected:** Steps de trace aparecem um por um durante o streaming (não todos de uma vez). Animação `slide-in-from-top-2` visível em cada step.
**Why human:** Timing visual de reveal e animação CSS requerem browser.

#### 4. Colapso e expansão do painel de Trace

**Test:** Clicar no botão de colapso no header do painel de Trace; clicar no botão flutuante para reexpandir
**Expected:** Painel direito colapsa, chat ocupa 100% da largura. Botão flutuante aparece no canto direito do chat. Reexpandir restaura o split.
**Why human:** react-resizable-panels e ImperativePanelHandle são comportamento de layout CSS — não verificável via código.

#### 5. Persistência do tamanho do split-pane

**Test:** Ajustar o split entre chat e trace arrastando o handle; recarregar a página
**Expected:** Divisão é restaurada no mesmo ponto após reload (autoSaveId="playground" via localStorage).
**Why human:** localStorage em browser real; ciclo de reload.

#### 6. AlertDialog de Clear — comportamento modal

**Test:** Clicar em "Clear" no header (com agente selecionado e mensagens na tela); confirmar
**Expected:** AlertDialog abre com título "Clear conversation?". Ao confirmar, conversa, trace e métricas são apagados sem reload. Ao cancelar, nada muda.
**Why human:** Comportamento modal (keyboard trap, focus management, animação de abertura) requer browser.

#### 7. AgentSelector — URL rewrite client-side

**Test:** Navegar para `/playground` (sem agentId), selecionar agente no dropdown
**Expected:** URL muda para `/playground?agentId={id}` sem reload de página. AgentSelector some e chat fica ativo.
**Why human:** `router.replace` e navegação client-side requerem Next.js App Router rodando.

#### 8. Botão Playground no editor de agentes

**Test:** Abrir `/agents/agent-001/edit`; verificar presença do botão "Playground"; clicar
**Expected:** Botão visível apenas em modo edição (não em `/agents/new`). Clique navega para `/playground?agentId=agent-001`.
**Why human:** Navegação real entre rotas Next.js requer browser.

#### 9. Tab "Metrics" após múltiplos exchanges

**Test:** Enviar 3 mensagens e clicar na aba "Metrics" no painel de Trace
**Expected:** 3 blocos "Exchange 1/2/3" com tokens e custo. Rodapé "Session total" mostra soma acumulada. Layout correto.
**Why human:** Layout visual de grid e legibilidade dos valores requerem inspeção visual no browser.

### Gaps Summary

Nenhum gap técnico identificado. Todos os artefatos existem, são substantivos, estão conectados (wired) e com dados fluindo.

Os itens de human_verification são comportamentos visuais e interativos (animação, scroll, drag, modal) que por natureza requerem execução no browser. Não representam gaps de implementação — o código está correto e completo.

---

_Verified: 2026-07-20T13:09:45Z_
_Verifier: Claude (gsd-verifier)_
