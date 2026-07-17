# Phase 1: Foundation - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-07-17
**Phase:** 01-foundation
**Areas discussed:** Bootstrap do projeto, Páginas stub das áreas futuras, shadcn init config

---

## Bootstrap do projeto

| Option | Description | Selected |
|--------|-------------|----------|
| Turbopack (dev server) | Dev server mais rápido para protótipo. Turbopack é estável no Next.js 15. | ✓ |
| Webpack padrão | Mais compatível, builds mais lentos. | |

**User's choice:** Sim, usar Turbopack

---

| Option | Description | Selected |
|--------|-------------|----------|
| ESLint (padrão create-next-app) | Configuração padrão do Next.js, suficiente para protótipo | |
| Biome (no lugar de ESLint + Prettier) | Linter/formatter em Rust, mais rápido e consistente | ✓ |

**User's choice:** Usar o Biome ao invés de ESLint e Prettier
**Notes:** Instalar com `create-next-app --no-eslint`, adicionar `@biomejs/biome` separadamente.

---

| Option | Description | Selected |
|--------|-------------|----------|
| Defaults do create-next-app | App Router, TypeScript, src/, import alias @/ | ✓ |
| Customização adicional | Alguma preferência diferente do padrão | |

**User's choice:** Usar defaults do create-next-app

---

## Páginas stub das áreas futuras

| Option | Description | Selected |
|--------|-------------|----------|
| Layout + título da página | Sidebar aplicada, título correto, conteúdo vazio | ✓ |
| Placeholder completo | Mensagem "Em breve — Phase N" no corpo | |

**User's choice:** Layout + título da página (Walking Skeleton mínimo)

---

| Option | Description | Selected |
|--------|-------------|----------|
| Layout compartilhado (platform) para todos | Um só (platform)/layout.tsx com sidebar | ✓ |
| Layout individual por área já no Phase 1 | Mais granular, mas complexidade prematura | |

**User's choice:** Layout compartilhado (platform) para todos

---

## shadcn init config

| Option | Description | Selected |
|--------|-------------|----------|
| New York | Compacto, border-radius menor, dev tools aesthetic (Linear, Vercel) | ✓ |
| Default | Mais espaçoso, inputs maiores, visual clássico | |

**User's choice:** New York

---

| Option | Description | Selected |
|--------|-------------|----------|
| Zinc | Cinza frio, próximo do #111827 / #1F2937 da UI-SPEC | ✓ |
| Slate | Tom levemente azulado, mais distante dos hex da UI-SPEC | |

**User's choice:** Zinc

---

## Claude's Discretion

- Configuração específica do Biome (rules habilitadas, severity levels) — usar defaults razoáveis para TypeScript/React
- Naming exato das rotas do App Router além dos definidos na UI-SPEC

## Deferred Ideas

- Sidebar colapsável — explicitamente fora de Phase 1 (UI-SPEC: "no sidebar collapse in Phase 1")
- CodeMirror 6 — escopo de Phase 2 (Agent Editor)
