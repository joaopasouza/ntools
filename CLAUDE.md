<!-- GSD:project-start source:PROJECT.md -->

## Project

**ntools — Agent Platform Frontend**

Protótipo navegável de uma plataforma voltada a desenvolvedores técnicos para criar, configurar e operar agentes de conversação. Cobre todo o ciclo: criação de agentes via editor YAML/JSON com preview ao vivo, gerenciamento de servidores MCP, playground de testes com trace de execução e catálogo de templates de agente (concierge). Dados mockados — objetivo é validar UX e fluxos antes de conectar backends reais.

**Core Value:** Um dev técnico consegue criar e testar um agente completo (com ferramentas MCP conectadas) em uma única sessão, sem sair da plataforma.

### Constraints

- **Stack**: Next.js + Tailwind — decisão do usuário, não negociável
- **Tipo**: Protótipo navegável — dados mockados, sem backend real
- **Visual**: Dark mode como padrão, inspiração TailAdmin
- **Público**: Developer técnico — UI pode ser densa, terminologia técnica é bem-vinda

<!-- GSD:project-end -->

<!-- GSD:stack-start source:research/STACK.md -->

## Technology Stack

## Recommended Stack

### Core Framework

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| Next.js | 15.x | App framework | App Router is the standard; file-based routing maps cleanly to the 4 platform areas; Server Components reduce bundle size for non-interactive pages |
| React | 19.x | UI runtime | Required by Next.js 15; concurrent features improve perceived performance of the streaming playground |
| TypeScript | 5.x | Type safety | Catches structural mismatches between mock data and components at compile time — critical when no backend validates inputs |
| Tailwind CSS | 4.x | Styling | CSS-first config (no `tailwind.config.js`); dark mode via `@custom-variant dark` in globals.css; JIT and tree-shaking by default |

### Component Library

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| shadcn/ui (CLI) | `shadcn@latest` (4.x CLI) | UI component system | Components are copied into the project — no version lock, full ownership. Built on Radix UI / Base UI primitives (accessible). Tailwind-native; zero friction with dark mode. The TailAdmin visual reference is achieved via design tokens, not by installing TailAdmin — shadcn/ui handles the components. |
| Radix UI / Base UI | bundled with shadcn | Accessible primitives | shadcn/ui uses these under the hood for dialogs, dropdowns, tooltips; don't install separately |
| lucide-react | latest (0.4xx) | Icons | Default icon set for shadcn/ui. Pure SVG with `currentColor` — fully dark-mode safe, tree-shakeable (~1KB/icon). |

### Code Editor (YAML / JSON)

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| `@uiw/react-codemirror` | 4.25.x | React wrapper for CodeMirror 6 | CodeMirror 6 core is ~300KB; Monaco is 5–10MB. For a prototype, CodeMirror delivers 90% of the editing UX at 4% of the bundle. SSR-safe with `next/dynamic ssr: false`. |
| `@codemirror/lang-json` | 6.x | JSON syntax highlighting + folding | Official CodeMirror 6 language pack — bracket matching, error highlighting |
| `@codemirror/lang-yaml` | 6.x | YAML syntax highlighting | Official CodeMirror 6 language pack |
| `@codemirror/theme-one-dark` | 6.x | Dark editor theme | Matches the platform dark aesthetic; pairs with TailAdmin-inspired color palette |
| `js-yaml` | 4.x | YAML parse/validate on client | Parse YAML string → JS object on every editor change (debounced 300ms); detect errors and surface inline banner. Mandatory for live preview feature. |

### State Management

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| Zustand | 5.x | Global client state | Industry standard for Next.js App Router. No Provider wrapper — stores are singletons accessed anywhere, including inside Server Component children that have `"use client"`. Cross-route state survives navigation. |
| `zustand/middleware` (persist) | bundled | localStorage persistence | Agent being edited survives page refresh. Required for the editor → playground flow to feel coherent. |

### Chat UI (Playground)

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| `@assistant-ui/react` | latest | Chat thread + message primitives | Built specifically for AI chat UIs; shadcn/ui-compatible theme; composable primitives (Thread, Message, Composer, ActionBar); supports mock/local runtimes for offline prototypes. Avoids building a custom chat scroll + bubble layout from scratch. |

### Layout

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| `react-resizable-panels` | 3.x | Resizable split-pane layout | VS Code-style horizontal splits for the agent editor (YAML + live preview) and playground (chat + trace). SSR-safe, keyboard accessible, persists sizes to localStorage via `autoSaveId`. |

### Utilities

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| `clsx` | 2.x | Conditional class composition | Half of the `cn()` utility used by shadcn |
| `tailwind-merge` | 3.x | Merge Tailwind class conflicts | The other half of `cn()`. v3 is required for Tailwind v4 — v2 does not understand v4 class names. |
| `next-themes` | 0.4.x | Dark mode management | Injects anti-flash script before HTML paint. For this dark-only prototype, configure `forcedTheme="dark"` — eliminates all toggle complexity while preventing FOUC. |

### Dark Mode (TailAdmin visual reference)

## Alternatives Considered

| Category | Recommended | Alternative | Why Not |
|----------|-------------|-------------|---------|
| Code editor | CodeMirror 6 (`@uiw/react-codemirror`) | Monaco Editor (`@monaco-editor/react`) | Monaco bundle is 5–10MB; requires `next/dynamic ssr:false`; complex worker config. For a prototype, bundle cost outweighs VS Code fidelity. Switch to Monaco in production if deep IntelliSense is required. |
| State management | Zustand | Redux Toolkit | Redux adds boilerplate (actions, reducers, slices) that is unnecessary for a prototype with simple state shapes. |
| State management | Zustand | React Context | Context resets on route navigation in App Router. Will break the editor → playground agent handoff. |
| Component library | shadcn/ui | Material UI / Ant Design / Chakra UI | All three conflict with Tailwind (dual class systems, CSS-in-JS overhead, design tokens that fight dark mode). None match the dev-tool aesthetic. |
| Component library | shadcn/ui | Headless UI (Tailwind Labs) | Fewer components than shadcn/ui; less active development; shadcn/ui is the community standard for Tailwind-first apps in 2026. |
| Icons | lucide-react | Heroicons | Both are fine; lucide-react is the shadcn/ui default and avoids maintaining two icon libraries. |
| Chat UI | `@assistant-ui/react` | Custom bubbles + scrollarea | Custom chat scroll has subtle bugs (auto-scroll on new messages, streaming cursor, mobile keyboard behavior). `@assistant-ui/react` solves all of these out of the box. |
| Dark mode | `next-themes` with `forcedTheme="dark"` | Hardcoded `className="dark"` on `<html>` | Both are valid for a dark-only prototype. `next-themes` is preferred because it adds the anti-flash script and makes it trivial to add a toggle later if needed. |
| YAML parsing | `js-yaml` | `yaml` (npm) | Both parse correctly. `js-yaml` has more GitHub stars and is the more referenced package in the community. Either works — pick one and stay consistent. |

## Installation

# 1. Initialize Next.js 15 project (if not yet created)

# 2. Initialize shadcn/ui

# 3. Core shadcn/ui components

# 4. Code editor

# 5. YAML parsing

# 6. State management

# 7. Chat UI

# 8. Layout

# 9. Utilities

# 10. Icons (likely already installed by shadcn init)

## File Structure Conventions

## `"use client"` Boundary Strategy

## Confidence Notes

| Package | Confidence | Note |
|---------|-----------|------|
| shadcn/ui + Tailwind v4 | HIGH | Official docs confirm v4 support; CLI v4 released March 2026 |
| CodeMirror 6 (`@uiw/react-codemirror`) | HIGH | v4.25.x active as of May 2026; `@codemirror/lang-yaml` and `@codemirror/lang-json` are official packages |
| Zustand v5 | HIGH | Official Next.js App Router guidance confirms Zustand as the recommended client-state pattern |
| `@assistant-ui/react` | MEDIUM-HIGH | Actively maintained, shadcn/ui theme confirmed, but verify current version against npm before Phase 4 |
| `react-resizable-panels` v3 | HIGH | v3.x confirmed SSR-safe; API stable |
| `tailwind-merge` v3 | HIGH | v3 is required for Tailwind v4 class conflict resolution |
| `next-themes` 0.4.x | HIGH | Works with Tailwind v4 via `@custom-variant dark`; `forcedTheme` confirmed working |

## Sources

- [shadcn/ui Changelog — March 2026 CLI v4](https://ui.shadcn.com/docs/changelog/2026-03-cli-v4)
- [shadcn/ui Dark Mode — Next.js](https://ui.shadcn.com/docs/dark-mode/next)
- [shadcn/ui AI Chat Components (June 2026)](https://ui.shadcn.com/docs/changelog/2026-06-chat-components)
- [CodeMirror vs Monaco Editor Comparison — pkgpulse 2026](https://www.pkgpulse.com/guides/monaco-editor-vs-codemirror-6-vs-sandpack-in-browser-2026)
- [CodeMirror vs Monaco — agenthicks.com](https://agenthicks.com/research/codemirror-vs-monaco-editor-comparison)
- [@uiw/react-codemirror npm](https://www.npmjs.com/package/@uiw/react-codemirror)
- [react-resizable-panels npm](https://www.npmjs.com/package/react-resizable-panels)
- [react-resizable-panels Viprasol guide 2026](https://viprasol.com/blog/react-resizable-panels/)
- [Zustand with Next.js App Router — zustand.docs.pmnd.rs](https://zustand.docs.pmnd.rs/learn/guides/nextjs)
- [Next.js State Management Guide: Zustand vs Jotai 2025](https://eastondev.com/blog/en/posts/dev/20251219-nextjs-state-management/)
- [assistant-ui React library](https://www.assistant-ui.com/)
- [assistant-ui npm](https://www.npmjs.com/package/@assistant-ui/react)
- [TailAdmin free Next.js GitHub](https://github.com/TailAdmin/free-nextjs-admin-dashboard)
- [Tailwind v4 dark mode — sujalvanjare.vercel.app](https://sujalvanjare.vercel.app/blog/dark-mode-nextjs15-tailwind-v4)
- [Lucide Icons complete guide 2026](https://iconsearch.info/blog/lucide-icons-complete-guide-2026)
- [Next.js + Tailwind Best Practices 2025 — eastondev.com](https://eastondev.com/blog/en/posts/dev/20251220-nextjs-tailwind-best-practices/)

<!-- GSD:stack-end -->

<!-- GSD:conventions-start source:CONVENTIONS.md -->

## Conventions

Conventions not yet established. Will populate as patterns emerge during development.
<!-- GSD:conventions-end -->

<!-- GSD:architecture-start source:ARCHITECTURE.md -->

## Architecture

Architecture not yet mapped. Follow existing patterns found in the codebase.
<!-- GSD:architecture-end -->

<!-- GSD:skills-start source:skills/ -->

## Project Skills

No project skills found. Add skills to any of: `.claude/skills/`, `.agents/skills/`, `.cursor/skills/`, `.github/skills/`, or `.codex/skills/` with a `SKILL.md` index file.
<!-- GSD:skills-end -->

<!-- GSD:workflow-start source:GSD defaults -->

## GSD Workflow Enforcement

Before using Edit, Write, or other file-changing tools, start work through a GSD command so planning artifacts and execution context stay in sync.

Use these entry points:

- `/gsd-quick` for small fixes, doc updates, and ad-hoc tasks
- `/gsd-debug` for investigation and bug fixing
- `/gsd-execute-phase` for planned phase work

Do not make direct repo edits outside a GSD workflow unless the user explicitly asks to bypass it.
<!-- GSD:workflow-end -->

<!-- GSD:profile-start -->

## Developer Profile

> Profile not yet configured. Run `/gsd-profile-user` to generate your developer profile.
> This section is managed by `generate-claude-profile` -- do not edit manually.
<!-- GSD:profile-end -->
