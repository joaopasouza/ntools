# ntools — Agent Platform Frontend

## What This Is

Protótipo navegável de uma plataforma voltada a desenvolvedores técnicos para criar, configurar e operar agentes de conversação. Cobre todo o ciclo: criação de agentes via editor YAML/JSON com preview ao vivo, gerenciamento de servidores MCP, playground de testes com trace de execução e catálogo de templates de agente (concierge). Dados mockados — objetivo é validar UX e fluxos antes de conectar backends reais.

## Core Value

Um dev técnico consegue criar e testar um agente completo (com ferramentas MCP conectadas) em uma única sessão, sem sair da plataforma.

## Requirements

### Validated

- ✓ Dashboard principal com visão geral dos agentes criados — Phase 1 (SHELL-01)
- ✓ Navegação persistente entre áreas com active-state — Phase 1 (SHELL-02)
- ✓ Dark mode sem FOUC como padrão — Phase 1 (SHELL-03)
- ✓ Estado de agentes compartilhado (Zustand persist) sobrevive à navegação — Phase 1

### Active

- [ ] Editor de agente: YAML/JSON com preview ao vivo (nome, modelo, system prompt, ferramentas)
- [ ] Publicar/salvar agente criado no editor
- [ ] Listagem de servidores MCP disponíveis (catálogo)
- [ ] Adicionar servidor MCP customizado (URL/comando)
- [ ] Inspecionar ferramentas (tools/prompts) de um servidor MCP
- [ ] Conectar servidor MCP a um agente específico
- [ ] Playground: interface de chat para testar agente
- [ ] Playground: painel lateral com trace (tool calls, tokens, latência)
- [ ] Catálogo de templates de agente (concierge): suporte, vendas, HR, etc.
- [ ] Criar agente a partir de template com customizações

### Out of Scope

- Backend real / integração com APIs de LLMs — protótipo usa dados mockados
- Autenticação/multi-tenancy — fora do escopo desta iteração
- Deploy de agentes em produção — apenas criação e teste local
- Modo colaborativo/multi-usuário — usuário único por sessão

## Context

- **Referência visual**: TailAdmin (https://demo.tailadmin.com/) — dark mode, sidebar com navegação, cards com métricas, estilo tech/dev como Vercel, Railway, Linear
- **Stack**: Next.js (App Router) + Tailwind CSS
- **Estilo**: Dark mode por padrão, fonte monoespaçada para código, UI densa com informação — foco em dev que quer controle
- **MCP (Model Context Protocol)**: protocolo Anthropic para expor ferramentas a agentes — devs conectam servidores que expõem tools que o agente pode chamar
- **Dados**: todos mockados (JSON estático ou estado React) — sem chamadas reais a APIs externas

## Constraints

- **Stack**: Next.js + Tailwind — decisão do usuário, não negociável
- **Tipo**: Protótipo navegável — dados mockados, sem backend real
- **Visual**: Dark mode como padrão, inspiração TailAdmin
- **Público**: Developer técnico — UI pode ser densa, terminologia técnica é bem-vinda

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Editor YAML/JSON + preview ao vivo | Dev técnico prefere controle direto sobre o config em vez de wizard | — Pending |
| Playground com trace lateral | Debug de tool calls é crítico para devs — não basta só ver a resposta | — Pending |
| Next.js App Router | Padrão moderno, roteamento por pastas facilita separação das 4 áreas | Adotado — Phase 1 |
| Dados mockados | Foco em UX/fluxo antes de backend — evita complexidade prematura | Adotado — Phase 1 |
| shadcn/ui v4 `base-nova` | CLI v4 removeu estilo `new-york`; `base-nova` preserva a intenção visual | Adotado — Phase 1 |
| `next/link` em vez de `<a>` no sidebar | `<a>` causa full-page reload; `<Link>` mantém SPA sem FOUC | Adotado — Phase 1 |
| Zustand persist com `ntools-agent-store` | Estado de agentes sobrevive a navegação e reload sem infraestrutura de server | Adotado — Phase 1 |

## Evolution

Este documento evolui a cada transição de fase e milestone.

**Após cada fase** (via `/gsd-transition`):
1. Requirements invalidados? → Mover para Out of Scope com motivo
2. Requirements validados? → Mover para Validated com referência de fase
3. Novos requirements? → Adicionar em Active
4. Decisões a registrar? → Adicionar em Key Decisions
5. "What This Is" ainda preciso? → Atualizar se driftou

**Após cada milestone** (via `/gsd-complete-milestone`):
1. Revisão completa de todas as seções
2. Checar Core Value — ainda é a prioridade certa?
3. Auditar Out of Scope — motivos ainda válidos?
4. Atualizar Context com estado atual

---
*Last updated: 2026-07-17 after Phase 1 (Foundation)*
