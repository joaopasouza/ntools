# Phase 2: Agent Editor - Context

**Gathered:** 2026-07-17
**Status:** Ready for planning

<domain>
## Phase Boundary

Editor de configuração de agente: split pane com CodeMirror 6 (YAML/JSON), live preview ao vivo, dirty flag, e save/publish para o Zustand store. O dev chega ao editor via botão 'Edit' no dashboard (rota `/agents/[id]/edit`) ou criando um novo agente via 'New Agent'. Ao salvar, o agent object é atualizado no store e o status muda para 'active'.

</domain>

<decisions>
## Implementation Decisions

### Layout & Painel
- **D-01:** Usar `react-resizable-panels` (já no stack do CLAUDE.md) — layout split pane horizontal VS Code-style, com drag handle entre editor e preview
- **D-02:** Ratio inicial 60/40 (editor esquerda / preview direita) — `defaultSize={60}` no Panel esquerdo; `autoSaveId="agent-editor"` para persistir tamanho no localStorage
- **D-03:** Painel de preview com `minSize={20}` para evitar colapso acidental; preview sempre visível
- **D-04:** Header da página do editor mostra nome do agente + dirty flag: formato `"AgentName •"` onde `•` é um ponto laranja quando há alterações não salvas

### Seleção e Rota do Agente
- **D-05:** Rota `/agents/[id]/edit` — nested dynamic route no App Router. Botão 'Edit' no AgentCard usa `next/link` para esta rota
- **D-06:** Fluxo 'New Agent': botão no header do dashboard cria agente draft no store (ID gerado, status `'draft'`) e navega imediatamente para `/agents/[id]/edit`. Editor abre com YAML template mínimo pré-populado (name, model, systemPrompt, tools vazios)
- **D-07:** ID inválido (agente não existe no store) → `router.replace('/agents')` via useEffect no editor. Sem 404, sem página de erro

### Preview ao Vivo
- **D-08:** Componente dedicado `LivePreviewCard` em `src/components/editor/` — **não reutiliza** o `AgentCard` do dashboard (contextos diferentes: dashboard tem interatividade, preview tem mais detalhes e é estático)
- **D-09:** Campos do `LivePreviewCard`: Nome (heading), Modelo (badge), System prompt (truncado ~120 chars com `...`), contagem de tools (texto `"N tools configured"`)
- **D-10:** Durante erro de parse YAML: **mantém o último estado válido** no preview — preview não pisca nem some. O banner de erro (EDITOR-02) é o único indicador visual de estado inválido

### Save/Publish UX + Dirty Flag
- **D-11:** Feedback de sucesso: toast bottom-right `"Agent published successfully"`, desaparece em ~3s. Não interrompe o fluxo de trabalho
- **D-12:** Ao clicar Save/Publish: `useAgentStore.getState().setAgents(...)` atualiza o agent com campos parsed do YAML (`name`, `model`, `systemPrompt`, `tools`) + `status: 'active'`. Zustand persist cuida da persistência no localStorage
- **D-13:** Dirty flag: comparação entre YAML atual no editor e o YAML serializado do agent salvo no store. Ponto `•` laranja no header; botão Save desabilitado (`disabled`) quando não há diff

### YAML/JSON Toggle (EDITOR-04)
- Posição do toggle: tab switcher acima do editor (pills "YAML" / "JSON")
- Round-trip via `js-yaml` (YAML→JSON: `yaml.load()` → `JSON.stringify(null, 2)`; JSON→YAML: `JSON.parse()` → `yaml.dump()`)
- Em caso de parse failure no toggle: manter modo atual e mostrar banner de erro

### Claude's Discretion
- Debounce timing do live preview (recomendado: 300ms, conforme CLAUDE.md menciona para js-yaml)
- Tema exato do CodeMirror (usar `@codemirror/theme-one-dark` conforme stack)
- Altura mínima e scroll behavior do editor CodeMirror dentro do painel
- Label exato do botão Save/Publish ("Save" vs "Publish" vs "Save & Publish")
- Keyboard shortcut Cmd+S para salvar — livre para implementar se encaixar naturalmente

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requisitos e escopo
- `.planning/ROADMAP.md` — Phase 2 goal, success criteria (5 itens), requirements EDITOR-01 a EDITOR-06
- `.planning/REQUIREMENTS.md` — definição formal de EDITOR-01 a EDITOR-06 com critérios de aceitação

### Stack e constraints
- `CLAUDE.md` — stack constraints (não negociáveis): Next.js 15, Tailwind 4, CodeMirror 6 via `@uiw/react-codemirror` (NOT Monaco), `react-resizable-panels` v3, `js-yaml` v4, Zustand 5 + persist. Inclui versões exatas, justificativas e confidence levels

### Contratos de dados existentes
- `src/types/agent.ts` — Agent type contract: `id`, `name`, `model`, `status` (active|draft|inactive), `systemPrompt`, `tools[]`, `createdAt`
- `src/stores/use-agent-store.ts` — Zustand store: `agents[]`, `setAgents()`, `selectedAgentId`, `setSelectedAgentId()`
- `src/lib/mock/agents.ts` — Mock agents: Support Bot (active), Code Reviewer (draft), Data Analyst (inactive)

### Contexto da fase anterior
- `.planning/phases/01-foundation/01-CONTEXT.md` — decisões de Phase 1 que impactam Phase 2 (Zustand stores, shadcn base-nova, Biome, Turbopack, mock data pattern)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/components/dashboard/agent-card.tsx` — AgentCard existente. **Não reutilizar diretamente no editor** (ver D-08), mas usar como referência de design para o LivePreviewCard
- `src/components/ui/card.tsx`, `badge.tsx`, `button.tsx`, `skeleton.tsx` — shadcn components disponíveis para compor LivePreviewCard e toolbar do editor
- `src/stores/use-agent-store.ts` — `setAgents()` action já disponível. Phase 2 precisa de `updateAgent(id, partial)` — nova action a adicionar
- `src/lib/mock/agents.ts` — mock agents já têm `systemPrompt` e `tools[]` que alimentam o editor ao abrir

### Established Patterns
- Stores Zustand sem `"use client"` no arquivo do store — adicionar `"use client"` apenas nos componentes consumidores
- Mock data em `lib/mock/` como single source of truth — não duplicar em outro lugar
- `next/link` para navegação interna (nunca `<a>`)
- Componentes em `src/components/[feature]/` por área de feature

### Integration Points
- `src/app/(platform)/agents/page.tsx` — stub existente; Phase 2 transforma em listagem de agentes com botão 'New Agent' e botões 'Edit' em cada card
- Nova rota `src/app/(platform)/agents/[id]/edit/page.tsx` — Server Component que recebe `params.id`, renderiza o editor Client Component
- `useAgentStore` precisa de action `updateAgent(id: string, updates: Partial<Agent>)` para o save flow
- Toast: verificar se `sonner` ou shadcn `<Toaster>` já está instalado; caso contrário, instalar via `npx shadcn@latest add sonner`

</code_context>

<specifics>
## Specific Ideas

- Referência visual: TailAdmin (dark mode, dev-tool aesthetic) — editor deve parecer uma IDE leve, não um formulário
- CodeMirror tema `one-dark` já listado no CLAUDE.md como padrão para o projeto
- STATE.md registra um blocker: "Confirm @uiw/react-codemirror v4.25.x + @codemirror/lang-yaml compatibility before wiring the editor" — researcher deve verificar isso

</specifics>

<deferred>
## Deferred Ideas

- Sidebar/lista de agentes dentro do editor (navegação entre agentes sem sair do editor) — v2
- Botão 'Discard changes' explícito — deferred; redirect para o dashboard já descarta implicitamente
- Diff view entre versão salva e atual (EDIT-V2-01) — v2 requirements
- Keyboard shortcut Cmd+S — discretion de Claude; se não encaixar naturalmente, deferred

</deferred>

---

*Phase: 2-agent-editor*
*Context gathered: 2026-07-17*
