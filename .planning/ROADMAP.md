# Roadmap: ntools — Agent Platform Frontend

## Overview

Five phases that deliver a navigable prototype for creating and operating AI agents. Phase 1 builds the shell and shared state foundation that all feature areas depend on. Phases 2–5 add feature areas in user-journey order: create an agent (Editor), test it (Playground), manage its tools (MCP), then start from a template (Concierge). Every phase closes a coherent loop that can be demoed independently.

## Phases

**Phase Numbering:**

- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [x] **Phase 1: Foundation** - App shell, persistent sidebar, dark mode, Zustand stores, and mock data *(Completed 2026-07-17)*
- [x] **Phase 2: Agent Editor** - CodeMirror 6 YAML/JSON editor with live preview, save/publish, dirty flag (completed 2026-07-18)
- [x] **Phase 2.1: Editor Form Redesign** *(INSERTED)* - Substituir editor YAML livre por formulário estruturado no painel esquerdo; painel direito exibe YAML/JSON gerado automaticamente (somente leitura) (completed 2026-07-19)
- [x] **Phase 2.2: Agent List UX** *(INSERTED)* - Avatar com iniciais no card de agente; busca por nome e filtro por status na lista (completed 2026-07-19)
- [x] **Phase 3: Playground** - Chat interface with simulated streaming, trace panel, token metrics (completed 2026-07-20)
- [x] **Phase 4: MCP Server Management** - Server catalog, tool inspection, add custom server, connect to agent (completed 2026-07-21)
- [ ] **Phase 5: Concierge Templates** - Template catalog with domain filter, YAML preview, create-from-template

## Phase Details

### Phase 1: Foundation

**Goal**: App shell is navigable with dark mode, persistent sidebar, and coherent mock data shared across all routes
**Mode:** mvp
**Depends on**: Nothing (first phase)
**Requirements**: SHELL-01, SHELL-02, SHELL-03
**Success Criteria** (what must be TRUE):

  1. Dev can navigate between all 4 platform areas via sidebar and the active route is visually highlighted
  2. UI loads in dark mode on first load and hard refresh with no flash of white (no FOUC)
  3. Dashboard shows agent cards with name, model, and status badge drawn from mock data
  4. The same 3–4 named agents appear consistently in every view — no data divergence between pages
  5. Zustand agent store state survives route navigation — switching to another page and returning shows unchanged state

**Plans**: 4 plans
Plans:

- [x] 01-01-PLAN.md — Walking Skeleton: scaffold Next.js 15 + Biome + Turbopack, shadcn init, Vitest, dark mode no-FOUC (SHELL-03)
- [x] 01-02-PLAN.md — Data + state foundation: Agent type, mock data, three Zustand stores (SHELL-01 data)
- [x] 01-03-PLAN.md — Navigation shell: persistent sidebar with active route + four platform route stubs (SHELL-02)
- [x] 01-04-PLAN.md — Dashboard: agent cards from store inside the platform shell (SHELL-01)

**UI hint**: yes

### Phase 2: Agent Editor

**Goal**: Dev can author agent configuration in YAML/JSON and save a published agent to the store
**Mode:** mvp
**Depends on**: Phase 1
**Requirements**: EDITOR-01, EDITOR-02, EDITOR-03, EDITOR-04, EDITOR-05, EDITOR-06
**Success Criteria** (what must be TRUE):

  1. Dev can edit agent YAML with syntax highlighting and line numbers in a CodeMirror 6 pane
  2. Invalid YAML shows an inline error banner in real time; the live preview card does not go blank on a typo
  3. Live preview card updates on every valid keystroke — name, model, system prompt excerpt, and tool count are all visible
  4. Dev can toggle between YAML and JSON modes and the content round-trips without data loss
  5. Saving/publishing an agent updates its status to Active in the store; an unsaved-changes indicator is visible whenever editor content differs from saved state

**Plans**: 4 plans
Plans:

- [x] 02-01-PLAN.md — Editor foundation: install pinned stack, pure YAML/JSON logic + dirty-flag, store updateAgent/addAgent, sonner Toaster (EDITOR-02/04/05/06)
- [x] 02-02-PLAN.md — Editor slice: /agents/[id]/edit route, CodeMirror split pane, live preview + error banner (EDITOR-01/02/03)
- [x] 02-03-PLAN.md — Publish loop: YAML/JSON toggle round-trip, dirty flag header, Publish + toast + Cmd+S (EDITOR-04/05/06)
- [x] 02-04-PLAN.md — Entry points: /agents list with Edit links + New Agent draft flow (EDITOR-01/05)

**UI hint**: yes

### Phase 2.1: Editor Form Redesign *(INSERTED)*

**Goal**: Substituir o editor YAML livre por um formulário estruturado (Name, Model, System Prompt, User Prompt, Tools, Status) no painel esquerdo (60%); painel direito (40%) exibe YAML/JSON gerado automaticamente do formulário, somente leitura, com toggle YAML↔JSON mantido
**Mode:** mvp
**Depends on**: Phase 2
**Requirements**: EDITOR-FORM-01, EDITOR-FORM-02, EDITOR-FORM-03, EDITOR-FORM-04, EDITOR-FORM-05
**Success Criteria** (what must be TRUE):

  1. Dev pode preencher Name, Model, System Prompt, User Prompt, Tools e Status via campos de formulário no painel esquerdo
  2. O painel direito exibe o YAML/JSON gerado automaticamente a partir dos valores do formulário, atualizado em tempo real ao digitar
  3. O painel direito é somente leitura — o usuário não pode editar o código diretamente
  4. O toggle YAML↔JSON no painel direito converte o conteúdo sem perda de dados
  5. A tela funciona tanto para criação de novo agente quanto para edição de agente existente (campos pré-preenchidos)

**Plans**: 3 plans
Plans:

- [x] 02.1-01-PLAN.md — Fundação: shadcn textarea/select/label, CodeEditor readOnly, Agent.userPrompt, helpers puros agent-form (EDITOR-FORM-01/02/03/04)
- [x] 02.1-02-PLAN.md — Editor de formulário (fatia edição): reescrita do AgentEditorClient, painel direito read-only, dirty flag, publish edição/criação (EDITOR-FORM-01/02/03/04/05)
- [x] 02.1-03-PLAN.md — Modo criação (fatia): rota /agents/new, dynamic agentId opcional, New Agent → /agents/new (EDITOR-FORM-05)

**UI hint**: yes

### Phase 2.2: Agent List UX *(INSERTED)*

**Goal**: Dev técnico identifica e encontra agentes rapidamente via avatar visual, busca por nome e filtro por status
**Mode:** mvp
**Depends on**: Phase 2.1
**Requirements**: AGENT-LIST-01, AGENT-LIST-02, AGENT-LIST-03
**Success Criteria** (what must be TRUE):

  1. Cada card de agente exibe um avatar quadrado com iniciais de 2 letras e cor de fundo determinística à esquerda do nome
  2. Campo de busca filtra a lista de agentes pelo nome em tempo real (case-insensitive)
  3. Botão "Filters" abre popover com seleção de status (All / Active / Draft / Inactive); contagem de filtros ativos exibida no botão
  4. Busca e filtro de status funcionam combinados; empty state informativo quando nenhum agente corresponde

**Plans**: 1 plan
Plans:

- [x] 02.2-01-PLAN.md — Avatar square + busca por nome + filtro por status (AGENT-LIST-01/02/03)

**UI hint**: yes

### Phase 3: Playground

**Goal**: Dev can send messages to an agent and inspect full execution trace with token metrics
**Mode:** mvp
**Depends on**: Phase 2
**Requirements**: PLAY-01, PLAY-02, PLAY-03, PLAY-04, PLAY-05, PLAY-06
**Success Criteria** (what must be TRUE):

  1. Dev can send a message and see a simulated response arrive with realistic latency (1.5–3 s) rendered character by character
  2. Trace panel appears alongside the chat and shows tool calls, arguments, and per-step latency
  3. Trace steps reveal progressively as the response streams — not all at once after completion
  4. Metrics section shows token count and cost estimate for each message exchange
  5. Dev can clear the conversation and start a fresh session from the same page without a full reload

**Plans**: 3 plans
Plans:

- [x] 03-01-PLAN.md — Streaming engine: usePlaygroundStore, useStreamingSimulation hook, mock response pool + Wave 0 test stubs (PLAY-01/02/04/06)
- [x] 03-02-PLAN.md — Chat vertical slice: Suspense page, PlaygroundClient split-pane, header, agent selector, streaming chat UI + editor Playground entry (PLAY-01/02/06)
- [x] 03-03-PLAN.md — Trace + Metrics slice: collapsible trace cards, metrics panel, tabbed/collapsible trace panel, Clear conversation dialog (PLAY-03/04/05/06)

**UI hint**: yes

### Phase 4: MCP Server Management

**Goal**: Dev can browse the MCP server catalog, inspect tool schemas, add a custom server, and connect a server to an agent
**Mode:** mvp
**Depends on**: Phase 2
**Requirements**: MCP-01, MCP-02, MCP-03, MCP-04, MCP-05
**Success Criteria** (what must be TRUE):

  1. Dev can see all available MCP servers each carrying a status badge (Connected / Error / Offline / Connecting)
  2. Dev can inspect any server's tools in a formatted table showing name, description, and parameter list
  3. Dev can add a custom MCP server by providing name, URL/command, and description — it appears in the catalog immediately
  4. Dev can connect a server to an agent via a modal agent picker; the connection appears on the server detail page
  5. Server detail page lists all agents currently connected to that server

**Plans**: 4 plans
Plans:

- [x] 04-01-PLAN.md — Foundation (Wave 1): shadcn dialog, MCP types, mock catalog (D-02), useMcpStore, shared status badge, platform-layout seeding + store tests (MCP-01/02/04)
- [x] 04-02-PLAN.md — Catalog slice /mcp (Wave 2): card grid + search + empty states + Add Server dialog (MCP-01/02, D-01/03/07/08)
- [x] 04-03-PLAN.md — Detail slice /mcp/[id] (Wave 2): expandable tools table, Connect to Agent dialog, detail page + AvatarSquare extraction (MCP-03/04/05, D-05/06/10)
- [x] 04-04-PLAN.md — Editor section (Wave 2): read-only Connected MCP Servers list in the agent editor (MCP-05, D-11)

**UI hint**: yes

### Phase 5: Concierge Templates

**Goal**: Dev can discover a template, preview its YAML, and launch the editor pre-populated in a single action
**Mode:** mvp
**Depends on**: Phase 4
**Requirements**: TMPL-01, TMPL-02, TMPL-03, TMPL-04
**Success Criteria** (what must be TRUE):

  1. Dev can browse a catalog of agent templates labeled by domain tag (Suporte, Vendas, RH, Financeiro)
  2. Dev can filter the catalog by domain tag and see only matching templates update in place
  3. Dev can open a read-only YAML preview of any template before deciding to create an agent
  4. Dev can create an agent from a template — editor opens with YAML pre-populated and navigation lands on the editor page

**Plans**: TBD
**UI hint**: yes

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3 → 4 → 5

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Foundation | 4/4 | Complete    | 2026-07-17 |
| 2. Agent Editor | 4/4 | Complete   | 2026-07-19 |
| 2.1. Editor Form Redesign | 3/3 | Complete   | 2026-07-19 |
| 2.2. Agent List UX | 1/1 | Complete    | 2026-07-19 |
| 3. Playground | 3/3 | Complete   | 2026-07-20 |
| 4. MCP Server Management | 4/4 | Complete   | 2026-07-21 |
| 5. Concierge Templates | 0/TBD | Not started | - |
