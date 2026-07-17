# Phase 1: Foundation - Context

**Gathered:** 2026-07-17
**Status:** Ready for planning

<domain>
## Phase Boundary

App shell navegável com dark mode, sidebar persistente e mock data coerente compartilhado entre todas as rotas. Cobre: bootstrapping do projeto, shadcn/ui init, layout shell com sidebar, dashboard com cards de agentes (mock data), rotas stub para as 4 áreas da plataforma e stores Zustand.

</domain>

<decisions>
## Implementation Decisions

### Bootstrap do projeto
- **D-01:** Usar Turbopack no dev server — flag `--turbopack` no `create-next-app` (mais rápido para prototipagem, estável no Next.js 15)
- **D-02:** Biome como linter/formatter em vez de ESLint + Prettier — rodar `create-next-app --no-eslint`, instalar `@biomejs/biome` separadamente
- **D-03:** Demais defaults do `create-next-app`: App Router, TypeScript, `src/` directory, import alias `@/`

### Páginas stub das áreas futuras
- **D-04:** Phase 1 cria rotas para as 4 áreas da plataforma (Agent Editor, Playground, MCP Servers, Concierge) com layout + título da página e conteúdo vazio — Walking Skeleton mínimo
- **D-05:** Um único `(platform)/layout.tsx` com sidebar para todas as áreas; Phase 2+ sobrescreve via nested layouts quando precisar de layout customizado

### shadcn init
- **D-06:** Style: **New York** — compacto, border-radius menor, alinha com estético de dev tools (Linear, Vercel, Railway). Alinha com "UI densa" do PROJECT.md.
- **D-07:** Base color: **Zinc** — mais próximo do `#111827` / `#1F2937` da UI-SPEC, menos conflito com as CSS vars customizadas

### Decisões anteriores (STATE.md — confirmadas)
- **D-08:** Zustand 5 + `zustand/middleware` persist para estado cross-route (React Context resetaria na navegação)
- **D-09:** next-themes com `forcedTheme="dark"` + `suppressHydrationWarning` no `<html>` para evitar FOUC
- **D-10:** Mock data em `lib/mock/` como single source of truth, injetado via `MockDataBootstrap` (Client Component no layout do dashboard)
- **D-11:** Três stores Zustand: `useAgentStore`, `usePlaygroundStore`, `useMcpStore` — nunca um store único gigante

### Claude's Discretion
- Detalhes de configuração do Biome (rules habilitadas, severity levels) — usar defaults razoáveis para TypeScript/React
- Naming exato das rotas do App Router além dos definidos na UI-SPEC (`(platform)/layout.tsx`, `/agents/editor`, etc.)

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Design contract
- `.planning/phases/01-foundation/01-UI-SPEC.md` — contrato completo de UI: cores, tipografia, espaçamento, layout, componentes shadcn a instalar, mock data contract (tipo Agent, campos obrigatórios, valores de exemplo)

### Roadmap e requisitos
- `.planning/ROADMAP.md` — goal da Fase 1, success criteria (5 itens), requirements: SHELL-01, SHELL-02, SHELL-03
- `.planning/REQUIREMENTS.md` — definição formal de SHELL-01, SHELL-02, SHELL-03

### Stack e constraints
- `CLAUDE.md` — stack constraints (Next.js 15 + Tailwind 4, não negociável), technology stack completo com versões, justificativas e packages recomendados

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- Nenhum — projeto greenfield, codebase ainda não scaffoldado

### Established Patterns
- Nenhum padrão de código existente; padrões emergem desta fase

### Integration Points
- Zustand stores (criados nesta fase) serão consumidos por todas as fases subsequentes
- `lib/mock/` (criada nesta fase) é a fonte de dados para Fases 2-5
- `(platform)/layout.tsx` (criado nesta fase) é o shell que Fases 2-5 estendem

</code_context>

<specifics>
## Specific Ideas

- Referência visual: TailAdmin (dark mode, sidebar com navegação, cards com métricas, estético tech/dev)
- A UI-SPEC define os hex exatos das CSS vars — não usar os defaults do shadcn, sempre sobrescrever com os valores da UI-SPEC
- Biome deve ser configurado desde o início para evitar debt de configuração posterior

</specifics>

<deferred>
## Deferred Ideas

- CodeMirror 6 via `@uiw/react-codemirror` — mencionado no STATE.md mas é escopo de Phase 2 (Agent Editor)
- Sidebar colapsável — UI-SPEC explicita "no sidebar collapse in Phase 1 — fixed width only. Collapse deferred to v2"
- Avatar, Dialog, Sheet, Dropdown — UI-SPEC explicita "Do not install" para Phase 1

</deferred>

---

*Phase: 1-foundation*
*Context gathered: 2026-07-17*
