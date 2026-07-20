---
phase: 01-foundation
verified: 2026-07-17T23:00:00Z
status: human_needed
score: 4/5
overrides_applied: 0
re_verification: false
human_verification:
  - test: "Hard-refresh http://localhost:3000 em modo cold (sem cache)"
    expected: "Pagina pinta diretamente no background #111827 sem qualquer flash de branco antes do dark mode aplicar (FOUC). `<html>` deve ter class='dark' antes do primeiro paint visivel."
    why_human: "Flash de branco e sequencia de pintura nao podem ser capturados por runner headless ou grep. Requer observacao visual no navegador."
  - test: "Navegar via sidebar: Dashboard → Agent Editor → Playground → MCP Servers → Concierge → Dashboard"
    expected: "Cada clique carrega a pagina da rota e o item de navegacao correspondente aparece destacado com a borda azul e texto bold. O item anterior perde o destaque."
    why_human: "Verificacao visual de active-state cross-route e comportamento de navegacao. Requer browser real."
  - test: "Abrir http://localhost:3000, verificar dashboard e depois navegar para /agents e voltar para /"
    expected: "Dashboard exibe tres cards (Support Bot/gpt-4o/Active, Code Reviewer/claude-3-5-sonnet/Draft, Data Analyst/gemini-2.0-flash/Inactive) com nome, chip de modelo e badge de status corretos. Apos navegar para /agents e voltar, os mesmos tres agentes ainda aparecem (store sobreviveu a navegacao)."
    why_human: "Rendering visual dos cards e comportamento cross-route requerem browser. Os testes de unidade cobrem logica mas nao rendering CSS/design."
---

# Phase 01: Foundation — Relatório de Verificação

**Goal da Fase:** App shell navegável com dark mode, sidebar persistente e dados mock coerentes compartilhados entre todas as rotas
**Verificado:** 2026-07-17T23:00:00Z
**Status:** human_needed
**Re-verificação:** Não — verificação inicial

---

## Sumário Executivo

A fase 01 entrega o que prometeu. Todos os cinco critérios de sucesso do ROADMAP são atendidos pelo código — os dados fluem, a store persiste, os componentes existem e são substanciais. 22/22 testes passam.

Dois itens críticos do code review (CR-01: `<a>` nativo em vez de `<Link>`, CR-02: `<main>` aninhado) são problemas reais de qualidade que o revisor documentou — não bloqueiam o goal da fase como protótipo navegável, mas devem ser corrigidos antes da Phase 2. Três checks visuais não podem ser verificados programaticamente e requerem confirmação humana.

---

## Goal Achievement

### Critérios de Sucesso do ROADMAP (5 critérios)

| # | Critério | Status | Evidência |
|---|----------|--------|-----------|
| 1 | Dev pode navegar entre as 4 áreas via sidebar e a rota ativa é visualmente destacada | VERIFIED | `AppSidebar` usa `usePathname()` → `isActive = pathname === item.href` → `aria-current="page"` e `bg-blue-500/8 border-l-[3px] border-blue-500`. Cinco rotas existem e respondem. Nota: usa `<a>` nativo (CR-01) — full-page reload, mas navegação funciona. |
| 2 | UI carrega em dark mode no primeiro load e hard refresh sem flash de branco | UNCERTAIN | `forcedTheme="dark"` em ThemeProvider, `suppressHydrationWarning` em `<html>`, `@custom-variant dark` e `@theme inline` em globals.css, hex `#111827` no bloco `.dark` — todos os padrões corretos verificados. Comportamento visual (sem FOUC) requer check humano. |
| 3 | Dashboard mostra agent cards com nome, modelo e status badge vindos de mock data | VERIFIED | `AgentCard` renderiza `agent.name` (h2), `agent.model` (Badge secondary), badge de status com texto "Active"/"Draft"/"Inactive". `AgentGrid` lê `useAgentStore`. `MockDataBootstrap` semeia a store. 22/22 testes passam incluindo 6 testes de AgentCard. |
| 4 | Os mesmos 3-4 agentes nomeados aparecem consistentemente — sem divergência de dados entre páginas | VERIFIED | `mockAgents` exporta exatamente 3 agentes (Support Bot/active, Code Reviewer/draft, Data Analyst/inactive). `MockDataBootstrap` com guard `agents.length === 0` semeia a store uma única vez. Persist middleware salva em localStorage. |
| 5 | Estado da store Zustand sobrevive à navegação entre rotas | VERIFIED | `useAgentStore` usa `persist` middleware com key `ntools-agent-store`. Com reloads de full-page (CR-01), o persist lê do localStorage em cada inicialização — estado sobrevive. Guard `agents.length === 0` previne re-semeadura. |

**Score:** 4/5 verificados automaticamente (SC-2 pendente de check humano)

---

### Truths Observáveis por Plano

| # | Truth | Status | Evidência |
|---|-------|--------|-----------|
| P01-T1 | Dev server inicia com `npm run dev` (Turbopack) | UNCERTAIN | `package.json` scripts: `"dev": "next dev --turbopack"`. Não verificado sem servidor em execução. |
| P01-T2 | UI renderiza em dark mode sem FOUC | UNCERTAIN | Padrões de código corretos. Requer check visual humano. |
| P01-T3 | `npx vitest run` executa com suite verde | VERIFIED | 22/22 testes passam — 5 arquivos de teste, duração 2.11s |
| P01-T4 | `package.json` fixa Next.js 15.x | VERIFIED | `"next": "15.5.20"` — não 16.x |
| P02-T1 | `Agent` type define id, name, model, status, systemPrompt, tools, createdAt | VERIFIED | `src/types/agent.ts` exporta exatamente os 7 campos especificados |
| P02-T2 | `mockAgents` exporta 3-4 agentes com todos os status | VERIFIED | 3 agentes cobrindo active/draft/inactive |
| P02-T3 | `useAgentStore` é store Zustand persistida que sobrevive à navegação | VERIFIED | `persist` middleware com `{ name: 'ntools-agent-store' }` confirmado |
| P03-T1 | Sidebar mostra cinco nav items corretos | VERIFIED | Dashboard, Agent Editor, Playground, MCP Servers, Concierge com hrefs corretos |
| P03-T2 | Nav item ativo carrega `aria-current='page'` | VERIFIED | `aria-current={isActive ? 'page' : undefined}` na linha 55 do app-sidebar.tsx |
| P03-T3 | As quatro rotas de área renderizam página stub com título | VERIFIED | /agents, /playground, /mcp, /concierge — cada uma com `<h1>` correto |
| P04-T1 | Dashboard em `/` renderiza agent cards do `useAgentStore` | VERIFIED | `AgentGrid` lê `useAgentStore((s) => s.agents)` + `MockDataBootstrap` semeia |
| P04-T2 | Cada card mostra nome, chip de modelo e badge de status | VERIFIED | AgentCard: `h2 agent.name`, `Badge variant="secondary" agent.model`, `Badge statusConfig[agent.status].label` |
| P04-T3 | Os mesmos 3-4 agentes do `mockAgents` aparecem no dashboard | VERIFIED | MockDataBootstrap seeding via `setAgents(mockAgents)` guardado |
| P04-T4 | Dashboard vive dentro do platform shell | VERIFIED | `src/app/(platform)/page.tsx` aninha no `(platform)/layout.tsx` que inclui `AppSidebar` |
| P04-T5 | Store sobrevive à navegação | VERIFIED | `persist` middleware + guards confirmados |

---

## Required Artifacts

| Artefato | Esperado | Status | Detalhes |
|----------|----------|--------|---------|
| `package.json` | Next 15 + Tailwind 4 + Biome + Zustand + next-themes | VERIFIED | `next@15.5.20`, `zustand@5.0.14`, `next-themes@0.4.6`, `tailwindcss@^4`, `@biomejs/biome@2.2.0` |
| `biome.json` | Config Biome (schema biomejs.dev) | VERIFIED | Existe, schema presente |
| `src/app/globals.css` | `@theme inline` + tokens dark + `@custom-variant dark` | VERIFIED | `@theme inline`, `@custom-variant dark (&:where(.dark, .dark *))`, hex `#111827`, `#1f2937`, `#3b82f6` no bloco `.dark` |
| `src/app/layout.tsx` | RSC com ThemeProvider `forcedTheme="dark"` | VERIFIED | `forcedTheme="dark"`, `suppressHydrationWarning` em `<html>`, sem `"use client"` |
| `src/lib/utils.ts` | Exporta `cn()` | VERIFIED | Gerado pelo shadcn init |
| `components.json` | shadcn/ui config (New York + Zinc) | PARTIAL | Contém `"style": "base-nova"` (não `"new-york"`) — shadcn v4 removeu o estilo new-york; intent preservado via zinc palette. Desvio documentado no SUMMARY. |
| `vitest.config.mts` | Config Vitest jsdom com alias `@/` | VERIFIED | `environment: 'jsdom'`, `globals: true`, alias `@` → `./src` |
| `src/types/agent.ts` | Exporta `Agent`, `AgentStatus` | VERIFIED | Exatamente 7 campos, union type correto |
| `src/lib/mock/agents.ts` | `mockAgents` com 3-4 agentes | VERIFIED | 3 agentes, statuses active/draft/inactive, ids únicos |
| `src/lib/mock/index.ts` | Re-export barrel | VERIFIED | `export { mockAgents } from './agents'` |
| `src/stores/use-agent-store.ts` | `useAgentStore` com persist middleware | VERIFIED | persist + `ntools-agent-store` + sem `"use client"` |
| `src/stores/use-playground-store.ts` | Stub para Phase 3 | VERIFIED | `_stub: true`, exporta `usePlaygroundStore` |
| `src/stores/use-mcp-store.ts` | Stub para Phase 4 | VERIFIED | `_stub: true`, exporta `useMcpStore` |
| `src/components/layout/app-sidebar.tsx` | `AppSidebar` com `usePathname` | VERIFIED | `"use client"`, `usePathname()`, 5 navItems, `aria-current` |
| `src/app/(platform)/layout.tsx` | RSC shell com `SidebarProvider` + `AppSidebar` | VERIFIED | Sem `"use client"`, renderiza `<SidebarProvider>` + `<AppSidebar />` + `<SidebarInset>` |
| `src/app/(platform)/agents/page.tsx` | Stub "Agent Editor" | VERIFIED | Contém `Agent Editor` em h1 |
| `src/app/(platform)/playground/page.tsx` | Stub "Playground" | VERIFIED |  |
| `src/app/(platform)/mcp/page.tsx` | Stub "MCP Servers" | VERIFIED | Contém `MCP Servers` em h1 |
| `src/app/(platform)/concierge/page.tsx` | Stub "Concierge" | VERIFIED |  |
| `src/app/(platform)/page.tsx` | Dashboard RSC em `/` | VERIFIED | Sem `"use client"`, renderiza `MockDataBootstrap` + `AgentGrid` |
| `src/app/page.tsx` | NÃO deve existir (colisão de rota) | VERIFIED | Arquivo deletado — `ls src/app/` mostra apenas `globals.css`, `layout.tsx`, `favicon.ico`, `(platform)/` |
| `src/components/dashboard/agent-card.tsx` | `AgentCard` com nome, modelo, badge | VERIFIED | `"use client"`, h2 para nome, Badge para modelo, Badge para status com texto acessível |
| `src/components/dashboard/agent-grid.tsx` | `AgentGrid` com grid + empty state | VERIFIED | `"use client"`, lê `useAgentStore`, empty state com "No agents yet" |
| `src/components/dashboard/mock-data-bootstrap.tsx` | `MockDataBootstrap` com guard | VERIFIED | `"use client"`, `agents.length === 0` guard, `setAgents(mockAgents)`, retorna `null` |

---

## Key Link Verification

| From | To | Via | Status | Detalhes |
|------|----|-----|--------|---------|
| `src/app/layout.tsx` | `next-themes ThemeProvider` | `forcedTheme="dark"` | WIRED | Linha 44: `<ThemeProvider attribute="class" forcedTheme="dark" disableTransitionOnChange>` |
| `src/app/globals.css` | shadcn component tokens | `@theme inline + @custom-variant dark` | WIRED | `@custom-variant dark (&:where(.dark, .dark *))` + `@theme inline { ... }` |
| `src/lib/mock/agents.ts` | `src/types/agent.ts` | `import type { Agent }` | WIRED | Linha 1: `import type { Agent } from '@/types/agent'` |
| `src/stores/use-agent-store.ts` | `zustand/middleware persist` | `{ name: 'ntools-agent-store' }` | WIRED | Linha 21: `{ name: 'ntools-agent-store' }` |
| `src/components/layout/app-sidebar.tsx` | `next/navigation usePathname` | `usePathname() === item.href drives isActive` | WIRED | `const pathname = usePathname()` + `isActive = pathname === item.href` |
| `src/app/(platform)/layout.tsx` | `src/components/layout/app-sidebar.tsx` | `SidebarProvider + <AppSidebar />` | WIRED | `import { AppSidebar }` + `<AppSidebar />` renderizado |
| `src/components/dashboard/mock-data-bootstrap.tsx` | `src/stores/use-agent-store.ts` | `setAgents(mockAgents) guardado por agents.length === 0` | WIRED | `if (agents.length === 0) { setAgents(mockAgents) }` |
| `src/components/dashboard/agent-grid.tsx` | `src/stores/use-agent-store.ts` | `useAgentStore((s) => s.agents)` | WIRED | `const agents = useAgentStore((s) => s.agents)` |
| `src/app/(platform)/page.tsx` | `src/components/dashboard/agent-grid.tsx` | `renders <MockDataBootstrap /> + <AgentGrid />` | WIRED | Ambos renderizados, confirmado por grep e leitura direta |

---

## Data-Flow Trace (Level 4)

| Artefato | Variável de Dado | Fonte | Produz Dado Real | Status |
|----------|-----------------|-------|-----------------|--------|
| `AgentGrid` | `agents` de `useAgentStore((s) => s.agents)` | `useAgentStore` → populado por `MockDataBootstrap.setAgents(mockAgents)` | Sim — `mockAgents` tem 3 agentes reais com todos os campos definidos | FLOWING |
| `AgentCard` | `agent: Agent` prop | Passada por `AgentGrid.map(agents)` | Sim — dados fluem de `mockAgents` → store → grid → card | FLOWING |
| `MockDataBootstrap` | `agents`, `setAgents` da store | `src/lib/mock/agents.ts` → 3 agentes estáticos definidos | Sim — dados mock não são `[]` ou `{}` vazios | FLOWING |

---

## Behavioral Spot-Checks

| Comportamento | Comando | Resultado | Status |
|--------------|---------|-----------|--------|
| Suite Vitest completa verde | `npx vitest run` | 22 passed (22), 5 test files | PASS |
| `src/app/page.tsx` removido | `test -f src/app/page.tsx` | Não existe | PASS |
| `useAgentStore` contém `ntools-agent-store` | `grep -q 'ntools-agent-store' src/stores/use-agent-store.ts` | Encontrado | PASS |
| `@theme inline` em globals.css | `grep -q '@theme inline' src/app/globals.css` | Encontrado | PASS |
| `forcedTheme="dark"` em layout.tsx | `grep -q 'forcedTheme="dark"' src/app/layout.tsx` | Encontrado | PASS |
| Biome check src | `npx biome check src --diagnostic-level=error` | **Exit 1** — 1 formatter error em `src/__tests__/agent-grid.test.tsx` (linha longa, não um config error) | WARN |
| `(platform)/page.tsx` existe | `test -f "src/app/(platform)/page.tsx"` | Existe | PASS |
| Sem `"use client"` em `(platform)/layout.tsx` | grep direto | Sem diretiva | PASS |
| Commits documentados presentes | `git log --oneline` | Todos os 12 commits da fase encontrados: f32dbe9, 5cc14fe, 882a250, ed2d106, 5e49bf3, c8a1dad, d9c352d, 53ad30c, a610e1a, a5fd1ee, 147e1b1, c2a750b | PASS |

---

## Anti-Patterns Found

| Arquivo | Linha | Pattern | Severidade | Impacto |
|---------|-------|---------|-----------|---------|
| `src/__tests__/agent-grid.test.tsx` | 28-30 | Biome formatter: linha longa que deveria ser reformatada | WARNING | Funcional — testes passam. `biome check src` sai com código 1. Fixável com `biome check --write`. |
| `src/components/layout/app-sidebar.tsx` | 55 | `render={<a href={item.href} .../>}` — `<a>` nativo em vez de `<Link>` do next/link | BLOCKER (qualidade) | Full-page reload em cada navegação. Identificado como CR-01 no REVIEW.md. Prototype goals atingidos (navega, destaca), mas SPA behavior comprometido. |
| `src/app/(platform)/layout.tsx` | 13 | `<main>` aninhado dentro de `SidebarInset` (que já renderiza `<main>`) | WARNING (acessibilidade) | HTML inválido — dois `<main>` por página. Identificado como CR-02 no REVIEW.md. Navegação visual funciona mas screen readers e auditoria de acessibilidade reprovam. |
| `src/components/dashboard/mock-data-bootstrap.tsx` | 12 | Guard `agents.length === 0` pode re-semear se agents for limpo | INFO | Latent bug para Phase 2 — se delete-all for implementado, mockAgents re-aparece. Documentado no REVIEW.md como WR-02. |
| `src/components/layout/app-sidebar.tsx` | 50 | `pathname === item.href` quebra em sub-rotas como `/agents/new` | INFO | Latent bug para Phase 2 — sub-rotas não destacam o item pai. Documentado no REVIEW.md como WR-04. |
| `src/components/dashboard/agent-card.tsx` | 29 | Styling interativo (`cursor-pointer`, hover, `focus-visible:ring`) sem `onClick`/`tabIndex` | INFO | Deceptivo para keyboard users. Documentado no REVIEW.md como WR-01. Intencional em Phase 1. |
| `src/app/(platform)/page.tsx` | 13 | Botão "Create Agent" sem `onClick` | INFO | Intencional — CTA non-functional em Phase 1. Documentado no PLAN e SUMMARY como known stub. |

**Nota CR-01:** Este é o finding mais impactante. O REVIEW.md classifica como CRITICAL e lista fix exato. A fase como protótipo navegável ainda funciona (a navegação ocorre via full-page reload e o ativo é detectado corretamente via `usePathname` pós-reload). Deve ser corrigido antes da Phase 2.

---

## Requirements Coverage

| Requirement | Plano de Origem | Descrição | Status | Evidência |
|-------------|----------------|-----------|--------|---------|
| SHELL-01 | 01-02, 01-04 | Agent type, mock data, store, dashboard | SATISFIED | Store existente + MockDataBootstrap + AgentCard + AgentGrid + 22 testes |
| SHELL-02 | 01-03 | Sidebar persistente com active-route highlight | SATISFIED | AppSidebar + usePathname + aria-current + 3 testes de active-state |
| SHELL-03 | 01-01 | Dark mode forced sem FOUC | PARTIALLY SATISFIED | Código correto verificado automaticamente; check visual humano pendente |

---

## Human Verification Required

### 1. Dark Mode / No-FOUC Visual Check

**Test:** Executar `npm run dev`, abrir http://localhost:3000 em aba anônima (sem cache), fazer hard-refresh (Cmd+Shift+R no Mac). Inspecionar a sequência de pintura inicial.
**Expected:** Página pinta diretamente no fundo `#111827` (cinza-escuro) sem qualquer flash de branco antes. `<html>` deve ter `class="dark"` antes do primeiro conteúdo visível. Zero flash de modo claro em qualquer ponto do carregamento.
**Why human:** Flash de branco é um evento visual de milissegundos que não pode ser capturado por grep nem por runner headless. Requer observação direta no navegador.

### 2. Navegação via Sidebar com Active Highlighting

**Test:** Com `npm run dev` ativo, navegar entre Dashboard → Agent Editor (`/agents`) → Playground (`/playground`) → MCP Servers (`/mcp`) → Concierge (`/concierge`) → Dashboard usando a sidebar.
**Expected:** Em cada rota, o item de nav correspondente mostra estilo ativo: borda azul à esquerda, texto bold e fundo `bg-blue-500/8`. Os outros itens ficam em `text-muted-foreground`. A sidebar persiste visualmente em todas as rotas.
**Why human:** Verificação visual de CSS aplicado, transições e comportamento de active-state cross-route. Note que a navegação usa `<a>` nativo (CR-01) — full-page reload, não SPA navigation — o que é funcionalmente correto mas pode parecer "menos fluido" que o esperado.

### 3. Dashboard Rendering e Persistência Cross-Route

**Test:** Abrir http://localhost:3000. Verificar o conteúdo do dashboard. Navegar para `/agents`. Voltar para `/`.
**Expected:** Dashboard mostra exatamente três cards: "Support Bot" (modelo: gpt-4o, badge verde "Active"), "Code Reviewer" (modelo: claude-3-5-sonnet, badge cinza "Draft"), "Data Analyst" (modelo: gemini-2.0-flash, badge âmbar "Inactive"). Após navegar para `/agents` e voltar, os mesmos três agentes aparecem — nenhum re-seeding visível.
**Why human:** Rendering visual dos cards (cores, badges, layout de grid) e confirmação de persistência cross-route requerem browser. Os testes de unidade cobrem lógica mas não rendering CSS.

---

## Gaps Summary

Não há gaps que bloqueiem o goal da fase. Os critérios de sucesso do ROADMAP são todos atendidos no código.

**Itens de qualidade que devem ser corrigidos antes da Phase 2** (identificados no REVIEW.md):
1. **CR-01** (`src/components/layout/app-sidebar.tsx:55`) — Substituir `<a href>` por `<Link>` do `next/link`. O impacto aumenta na Phase 2 quando sub-rotas como `/agents/new` quebrarem o active-state e o comportamento SPA tornar-se evidente.
2. **CR-02** (`src/app/(platform)/layout.tsx:13`) — Trocar `<main>` por `<div>` dentro de `SidebarInset` (que já renderiza `<main>`).
3. **Biome formatter** (`src/__tests__/agent-grid.test.tsx`) — Executar `npx biome check --write src/__tests__/agent-grid.test.tsx` para corrigir a formatação da linha longa.

**Desvio documentado — candidate para override:**
- `components.json` contém `"style": "base-nova"` em vez de `"new-york"` (shadcn v4 removeu new-york do CLI). A intenção visual (compact, zinc-based, dev-tool aesthetic) é preservada. Para aceitar formalmente este desvio, adicionar ao frontmatter:

```yaml
overrides:
  - must_have: "components.json provides shadcn/ui configuration (New York + Zinc)"
    reason: "shadcn v4 CLI removeu o estilo new-york e substituiu por sistema de presets; base-nova + zinc preserva a intenção visual do plano"
    accepted_by: "PASJOA"
    accepted_at: "2026-07-17T22:00:00Z"
```

---

_Verificado: 2026-07-17T23:00:00Z_
_Verificador: Claude (gsd-verifier)_
