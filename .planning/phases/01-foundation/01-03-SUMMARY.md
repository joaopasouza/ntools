---
phase: 01-foundation
plan: "03"
subsystem: ui
tags: [nextjs, sidebar, navigation, shadcn, vitest, accessibility, tdd]

requires:
  - phase: 01-01
    provides: scaffold Next.js 15 + shadcn sidebar component + @/ alias
  - phase: 01-02
    provides: Agent type + stores Zustand (opcional — sidebar não consume store neste plano)

provides:
  - AppSidebar client component com detecção de rota ativa via usePathname (SHELL-02)
  - Platform shell layout RSC wrapping todas as áreas em SidebarProvider + AppSidebar (D-05)
  - Quatro rotas stub: /agents (Agent Editor), /playground, /mcp (MCP Servers), /concierge (D-04)
  - Teste de active-state: 3 testes verdes confirmando aria-current="page" correto (SHELL-02)

affects:
  - 01-04 (dashboard — entra no mesmo (platform)/layout.tsx; remove src/app/page.tsx temporário)
  - all-phases (platform shell é a base de navegação de todas as fases)

tech-stack:
  added:
    - "@testing-library/dom@^10.0.0 (peer dep de @testing-library/react@16, ausente por --legacy-peer-deps)"
  patterns:
    - SidebarMenuButton com render prop de @base-ui/react (não asChild do Radix — shadcn v4)
    - collapsible="none" no Sidebar para desabilitar comportamento de colapso (deferred v2)
    - biome-ignore para lint/a11y/useAnchorContent em <a /> self-closing no render prop (falso positivo)
    - vi.mock('@/hooks/use-mobile') para evitar window.matchMedia em jsdom

key-files:
  created:
    - src/components/layout/app-sidebar.tsx
    - src/app/(platform)/layout.tsx
    - src/app/(platform)/agents/page.tsx
    - src/app/(platform)/playground/page.tsx
    - src/app/(platform)/mcp/page.tsx
    - src/app/(platform)/concierge/page.tsx
    - src/__tests__/app-sidebar.test.tsx
  modified:
    - package.json (+ @testing-library/dom)
    - package-lock.json

key-decisions:
  - "SidebarMenuButton usa render prop (base-ui) em vez de asChild (Radix) — shadcn v4 migrou para @base-ui/react internamente"
  - "collapsible='none' no Sidebar — sem comportamento de colapso no protótipo (deferred v2)"
  - "@testing-library/dom instalado explicitamente — peer dep de @testing-library/react@16 ausente por --legacy-peer-deps"
  - "biome-ignore lint/a11y/useAnchorContent: falso positivo — conteúdo é fornecido via children de SidebarMenuButton e mesclado pelo useRender do base-ui"

patterns-established:
  - "render prop pattern: <SidebarMenuButton render={<a href aria-current />}> para links semânticos em shadcn v4"
  - "vi.mock('@/hooks/use-mobile') em testes que usam SidebarProvider (useIsMobile chama window.matchMedia)"
  - "collapsible='none' para sidebars fixas sem colapso em protótipos"

requirements-completed: [SHELL-02]

duration: ~6min
completed: "2026-07-17"
---

# Phase 01, Plan 03: AppSidebar + Platform Shell + Stub Routes Summary

**Sidebar persistente (SHELL-02) com AppSidebar client component + detecção de rota ativa via usePathname, platform layout RSC compartilhado, e quatro rotas stub (D-04, D-05) — 3 testes verdes confirmando aria-current="page".**

## Performance

- **Duration:** ~6 min
- **Started:** 2026-07-17T22:29:22Z
- **Completed:** 2026-07-17T22:35:18Z
- **Tasks:** 2 (Task 1 TDD RED→GREEN + Task 2 auto)
- **Files modified:** 9 (7 criados + 2 modificados)

## Accomplishments

- `src/components/layout/app-sidebar.tsx` implementa `AppSidebar` como `"use client"` com `usePathname()` para detecção de rota ativa; cinco itens de navegação com hrefs exatos e `aria-current="page"` no item ativo; ícones com `aria-hidden`; `<nav aria-label="Main navigation">` como landmark de acessibilidade
- `src/app/(platform)/layout.tsx` como RSC (sem `"use client"`) implementando o shell compartilhado D-05: `SidebarProvider` + `AppSidebar` + `SidebarInset` envolve todas as áreas da plataforma
- Quatro rotas stub D-04 com títulos exatos do UI-SPEC Copywriting Contract: Agent Editor, Playground, MCP Servers, Concierge
- `src/__tests__/app-sidebar.test.tsx` — 3 testes verdes (TDD RED→GREEN): todos os cinco labels renderizam; Dashboard ativo em `/`; Agent Editor ativo em `/agents` com Dashboard inativo

## Task Commits

1. **Task 1 — AppSidebar (TDD RED→GREEN)** — `d9c352d` (feat)
2. **Task 2 — Platform shell + stubs** — `53ad30c` (feat)

## Files Created/Modified

- `src/components/layout/app-sidebar.tsx` — AppSidebar ("use client"), usePathname, 5 navItems, aria-current, nav landmark, render prop (@base-ui)
- `src/app/(platform)/layout.tsx` — RSC shell, SidebarProvider + AppSidebar + SidebarInset, sem "use client"
- `src/app/(platform)/agents/page.tsx` — stub "Agent Editor", h1 text-2xl font-semibold
- `src/app/(platform)/playground/page.tsx` — stub "Playground"
- `src/app/(platform)/mcp/page.tsx` — stub "MCP Servers"
- `src/app/(platform)/concierge/page.tsx` — stub "Concierge"
- `src/__tests__/app-sidebar.test.tsx` — 3 testes TDD (all labels, Dashboard active, Agent Editor active)
- `package.json` / `package-lock.json` — @testing-library/dom adicionado

## Decisions Made

- `SidebarMenuButton` com `render` prop em vez de `asChild`: shadcn v4 migrou internamente de Radix para `@base-ui/react` — o componente gerado usa `useRender` que aceita `render={<a />}` em vez de `asChild`. O plano referenciava a API do Radix (v3).
- `collapsible="none"` no `Sidebar`: elimina o comportamento de offcanvas/collapse e renderiza estrutura simples `<div>` — alinhado com "não implementar collapse (deferred v2)" no plano.
- `@testing-library/dom` instalado explicitamente: é peer dep de `@testing-library/react@16` mas foi omitida pelo `--legacy-peer-deps` usado no plano 01-01.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - API Changed] SidebarMenuButton usa render prop (base-ui), não asChild (Radix)**
- **Found during:** Task 1 (implementação + verificação biome)
- **Issue:** O plano especifica `<SidebarMenuButton asChild>` + `<a>` filho — padrão Radix UI. O shadcn v4 gerado (01-01) usa `@base-ui/react/use-render`, onde o polimorfismo é feito via `render={<a />}`, não `asChild`. Usar `asChild` causaria erro de tipo TypeScript (prop não existe).
- **Fix:** Usando `render={<a href={item.href} aria-current={...} />}` — a API base-ui equivalente. O `useRender` do base-ui mescla as props (className, children) no elemento `<a>` renderizado. Comportamento visual e de acessibilidade idêntico ao especificado.
- **Files modified:** `src/components/layout/app-sidebar.tsx`
- **Commit:** `d9c352d`

**2. [Rule 3 - Blocking] @testing-library/dom ausente**
- **Found during:** Task 1 (primeira execução dos testes GREEN)
- **Issue:** `@testing-library/react@16` requer `@testing-library/dom@^10.0.0` como peer dependency. O install inicial (01-01) usou `--legacy-peer-deps`, que não auto-instala peer deps. O primeiro teste que importa `@testing-library/react` com consultas DOM falhou com `Cannot find module '@testing-library/dom'`.
- **Fix:** `npm install -D @testing-library/dom --legacy-peer-deps`. Pacote oficial, sem risco de slopsquatting (é a própria biblioteca Testing Library).
- **Files modified:** `package.json`, `package-lock.json`
- **Commit:** `d9c352d`

**3. [Rule 2 - Missing] biome-ignore para useAnchorContent**
- **Found during:** Task 1 (biome check)
- **Issue:** `biome lint/a11y/useAnchorContent` sinaliza `<a />` self-closing como sem conteúdo. É falso positivo — o conteúdo (ícone + `<span>label</span>`) é passado como children de `SidebarMenuButton` e mesclado no `<a>` pelo `useRender` do base-ui em runtime.
- **Fix:** `biome-ignore lint/a11y/useAnchorContent` com comentário explicativo.
- **Files modified:** `src/components/layout/app-sidebar.tsx`
- **Commit:** `d9c352d`

---

**Total deviations:** 3 auto-fixadas (todas Rule 3 ou Rule 2 — nenhum impacto arquitetural)
**Impact on plan:** Nenhum drift de design. Os objetivos SHELL-02, D-04, D-05 estão totalmente alcançados. A mudança de `asChild` para `render` prop é transparente ao comportamento final.

## Known Stubs

- `src/app/(platform)/agents/page.tsx` — stub intencional, substituído pela Phase 2 (Agent Editor)
- `src/app/(platform)/playground/page.tsx` — stub intencional, substituído pela Phase 3 (Playground)
- `src/app/(platform)/mcp/page.tsx` — stub intencional, substituído pela Phase 4 (MCP Servers)
- `src/app/(platform)/concierge/page.tsx` — stub intencional, substituído pela Phase 5 (Concierge)

Todos são stubs intencionais (D-04 — Walking Skeleton). Não bloqueiam o objetivo do plano.

## Threat Flags

Nenhum. As superfícies introduzidas (hrefs hardcoded, páginas stub estáticas) já estavam contempladas no threat model do plano (T-01-05 accept, T-01-06 accept).

## User Setup Required

Nenhum — sem configuração de serviço externo. `npm run dev` inicia o dev server; navegar para /agents, /playground, /mcp, /concierge confirma o shell visualmente.

## Next Phase Readiness

- Plano 01-04 (dashboard) pode agora mover o dashboard para dentro de `(platform)/layout.tsx` criando `src/app/(platform)/page.tsx`
- `AppSidebar` pronto para extensão (adicionar badges, tooltips, collapse) se necessário nas phases subsequentes
- SHELL-02 requerimento completado — sidebar persistente com rota ativa funcional

---
*Phase: 01-foundation*
*Completed: 2026-07-17*

## Self-Check: PASSED

| Check | Result |
|-------|--------|
| src/components/layout/app-sidebar.tsx exists | FOUND |
| src/app/(platform)/layout.tsx exists | FOUND |
| src/app/(platform)/agents/page.tsx exists | FOUND |
| src/app/(platform)/playground/page.tsx exists | FOUND |
| src/app/(platform)/mcp/page.tsx exists | FOUND |
| src/app/(platform)/concierge/page.tsx exists | FOUND |
| src/__tests__/app-sidebar.test.tsx exists | FOUND |
| .planning/phases/01-foundation/01-03-SUMMARY.md exists | FOUND |
| commit d9c352d (AppSidebar + test) | FOUND |
| commit 53ad30c (platform shell + stubs) | FOUND |
| "use client" in app-sidebar.tsx | OK |
| usePathname in app-sidebar.tsx | OK |
| five nav labels in app-sidebar.tsx | OK |
| aria-current in app-sidebar.tsx | OK |
| SidebarProvider in (platform)/layout.tsx | OK |
| AppSidebar in (platform)/layout.tsx | OK |
| no "use client" directive in (platform)/layout.tsx | OK |
| no (platform)/page.tsx | OK |
| npx vitest run — 13/13 testes passam | OK |
| npx biome check src/components/layout src/app/(platform) | OK |
