# Phase 2: Agent Editor - Research

**Researched:** 2026-07-17
**Domain:** CodeMirror 6 + react-resizable-panels + Zustand + Next.js App Router
**Confidence:** HIGH

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

**Layout & Painel:**
- D-01: Usar `react-resizable-panels` — split pane horizontal VS Code-style com drag handle
- D-02: Ratio inicial 60/40 com `defaultSize={60}` no painel esquerdo; `autoSaveId="agent-editor"` para persistir tamanho
- D-03: Painel de preview com `minSize={20}`; preview sempre visível
- D-04: Header mostra nome do agente + dirty flag: `"AgentName •"` (ponto laranja) quando há alterações não salvas

**Rota e Seleção:**
- D-05: Rota `/agents/[id]/edit` — nested dynamic route no App Router
- D-06: Fluxo 'New Agent': cria agente draft no store (ID gerado, status `'draft'`) e navega para `/agents/[id]/edit` com YAML template mínimo pré-populado
- D-07: ID inválido → `router.replace('/agents')` via useEffect; sem 404

**Preview ao Vivo:**
- D-08: `LivePreviewCard` dedicado em `src/components/editor/` — não reutiliza AgentCard do dashboard
- D-09: Campos: Nome (heading), Modelo (badge), System prompt (truncado ~120 chars com `...`), contagem de tools (`"N tools configured"`)
- D-10: Erro de parse YAML → mantém último estado válido no preview; banner de erro é o único indicador

**Save/Publish UX + Dirty Flag:**
- D-11: Toast bottom-right `"Agent published successfully"`, desaparece em ~3s
- D-12: Ao salvar: `updateAgent(id, { name, model, systemPrompt, tools, status: 'active' })` — Zustand persist cuida do localStorage
- D-13: Dirty flag: comparação entre YAML atual no editor e YAML serializado do agent salvo no store

**YAML/JSON Toggle (EDITOR-04):**
- Tab switcher acima do editor (pills "YAML" / "JSON")
- Round-trip via `js-yaml` (YAML→JSON: `yaml.load()` + `JSON.stringify(null, 2)`; JSON→YAML: `JSON.parse()` + `yaml.dump()`)
- Parse failure no toggle → manter modo atual + banner de erro

### Claude's Discretion

- Debounce timing do live preview (recomendado: 300ms conforme CLAUDE.md)
- Tema exato do CodeMirror (usar `@codemirror/theme-one-dark` conforme stack)
- Altura mínima e scroll behavior do editor dentro do painel
- Label exato do botão Save/Publish
- Keyboard shortcut Cmd+S — livre para implementar se encaixar naturalmente

### Deferred Ideas (OUT OF SCOPE)

- Sidebar/lista de agentes dentro do editor — v2
- Botão 'Discard changes' explícito — redirect ao dashboard já descarta implicitamente
- Diff view entre versão salva e atual (EDIT-V2-01) — v2
- Keyboard shortcut Cmd+S — discretion; se não encaixar naturalmente, deferred
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| EDITOR-01 | Dev edita configuração do agente em editor YAML com syntax highlighting e número de linha | `@uiw/react-codemirror` + `@codemirror/lang-yaml` + `basicSetup` com `lineNumbers: true` |
| EDITOR-02 | Dev vê feedback inline quando YAML é inválido (banner de erro, não falha silenciosa) | `js-yaml.load()` em try/catch; banner condicional renderizado sobre o editor |
| EDITOR-03 | Dev vê preview ao vivo (nome, modelo, trecho do system prompt, contagem de ferramentas) atualizado a cada keystroke válido | `lastValidParsed` state + debounce 300ms + `LivePreviewCard` |
| EDITOR-04 | Dev alterna entre modo YAML e JSON com conversão round-trip | `yaml.load()` + `JSON.stringify` + `JSON.parse()` + `yaml.dump()`; trocar `extensions` prop |
| EDITOR-05 | Dev salva/publica agente (muda status para Active, persiste no store) | `updateAgent(id, {...parsed, status: 'active'})` + `toast()` de sonner |
| EDITOR-06 | Dev vê indicador de alterações não salvas (dirty flag) | Comparação string: `editorValue !== yaml.dump(savedAgent)`; ponto laranja no header |
</phase_requirements>

---

## Summary

Phase 2 implementa o editor central da plataforma ntools: um split-pane com CodeMirror 6 à esquerda (editor YAML/JSON) e live preview à direita, integrado ao Zustand store. A fase envolve instalação de 4 novos pacotes, modificação do store existente, criação da rota `/agents/[id]/edit`, e um fluxo completo de edição → validação → publicação.

O BLOCKER identificado no CONTEXT.md está resolvido: `@uiw/react-codemirror@4.25.11` e `@codemirror/lang-yaml@6.1.3` são compatíveis. Ambos dependem de `@codemirror/state ^6.0.0` e coexistem sem conflito. O `@uiw/react-codemirror` inclui CodeMirror 6 core em suas deps, e o `@codemirror/lang-yaml` usa os mesmos pacotes base — nenhum conflito de versão.

Ponto crítico de arquitetura: `react-resizable-panels` DEVE ser pinado em v3.0.6 (CLAUDE.md especifica v3.x). A v4 — que é o `latest` no npm — tem breaking changes incompatíveis com a decisão D-02: `autoSaveId` foi REMOVIDO em v4 (substituído por hook `useDefaultLayout`), `PanelGroup` virou `Group`, e `PanelResizeHandle` virou `Separator`. Instalar sem especificar versão resulta na v4, que quebraria D-02.

**Primary recommendation:** Instalar `@uiw/react-codemirror`, `@codemirror/lang-yaml`, `@codemirror/lang-json`, `@codemirror/theme-one-dark`, `react-resizable-panels@3.0.6`, `@types/js-yaml` como devDep. js-yaml v4.3.0 já está em node_modules como dep transitiva — adicionar explicitamente no package.json. Sonner via `npx shadcn@latest add sonner`.

---

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Editor YAML/JSON | Browser / Client | — | CodeMirror 6 usa APIs do browser (navigator, DOM); requer `"use client"` + `next/dynamic ssr:false` |
| Live Preview | Browser / Client | — | Derivado do estado local do editor; precisa de re-render reativo a cada keystroke válido |
| Dirty Flag | Browser / Client | — | Comparação string local entre `editorValue` e YAML serializado do store |
| Save/Publish | Browser / Client | Zustand (persist) | updateAgent() atualiza in-memory store; Zustand persist grava em localStorage automaticamente |
| Rota /agents/[id]/edit | Frontend Server (SSR) | Browser | Page é Server Component que recebe `params.id`; o editor é client-only via dynamic import |
| Rota /agents (lista) | Frontend Server (SSR) | Browser | Server Component stub; AgentCard links de Edit são `next/link` |
| YAML/JSON parse | Browser / Client | — | js-yaml.load() e dump() executam no client durante edição |
| Toast (sonner) | Browser / Client | — | Feedback de UI após publicação; puramente client-side |

---

## Standard Stack

### Core (novos para esta fase)

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `@uiw/react-codemirror` | 4.25.11 [VERIFIED: npm registry] | React wrapper para CodeMirror 6 | ~300KB bundle vs 10MB Monaco; controlled mode com `value`+`onChange`; suporta lang extensions via `extensions` prop |
| `@codemirror/lang-yaml` | 6.1.3 [VERIFIED: npm registry] | YAML syntax highlighting + folding | Pacote oficial CodeMirror 6; 3.2M downloads/semana; repositório oficial `codemirror/lang-yaml` |
| `@codemirror/lang-json` | 6.0.2 [VERIFIED: npm registry] | JSON syntax highlighting + folding | Pacote oficial CodeMirror 6; 5M downloads/semana; repositório oficial `codemirror/lang-json` |
| `@codemirror/theme-one-dark` | 6.1.3 [VERIFIED: npm registry] | Dark editor theme | Tema oficial CodeMirror 6; dark aesthetic consistente com TailAdmin visual reference |
| `react-resizable-panels` | **3.0.6** [VERIFIED: npm registry] | Split pane layout | v3.x especificado em CLAUDE.md; v4 tem breaking changes (autoSaveId removido — incompatível com D-02) |
| `js-yaml` | 4.3.0 [VERIFIED: npm registry] | Parse/serialize YAML | Já em node_modules como transitiva; adicionar explicitamente no package.json |
| `sonner` | 2.0.7 [VERIFIED: npm registry] | Toast notifications | Toast padrão shadcn/ui; integra via `npx shadcn@latest add sonner` |

### Supporting (devDependencies)

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `@types/js-yaml` | 4.0.9 [VERIFIED: npm registry] | TypeScript types para js-yaml | js-yaml@4 não ship tipos bundled — obrigatório para TypeScript |

### Alternativos Considerados

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| `react-resizable-panels@3.0.6` | `react-resizable-panels@4.x` | v4 remove `autoSaveId` (decisão D-02 usa autoSaveId); API muda PanelGroup→Group, PanelResizeHandle→Separator |
| `js-yaml@4.x` | `js-yaml@5.x` | v5 é o `latest` mas `load('')` throws; nova API de tags; v4 é a escolha conservadora e estável |
| `sonner` (via shadcn) | shadcn `<Toast>` nativo | shadcn toast (shadcn-native) requer implementação de `useToast` hook; sonner é mais simples e é a recomendação atual do shadcn para protótipos |

**Instalação:**

```bash
# Novos pacotes (prod)
npm install @uiw/react-codemirror @codemirror/lang-yaml @codemirror/lang-json @codemirror/theme-one-dark react-resizable-panels@3.0.6 js-yaml

# Tipos (devDep)
npm install -D @types/js-yaml

# Sonner via shadcn CLI (copia src/components/ui/sonner.tsx)
npx shadcn@latest add sonner
```

---

## Package Legitimacy Audit

> Executado via `gsd-tools query package-legitimacy check` em 2026-07-17.

| Package | Registry | Age | Downloads/wk | Source Repo | Verdict | Disposition |
|---------|----------|-----|-------------|-------------|---------|-------------|
| `@uiw/react-codemirror` | npm | 6+ anos | 3.6M | github.com/uiwjs/react-codemirror | SUS (too-new release) | Aprovado — falso positivo; release recente de pacote estabelecido; 3.6M/wk, repo ativo |
| `@codemirror/lang-yaml` | npm | 3+ anos | 3.2M | github.com/codemirror/lang-yaml | OK | Aprovado |
| `@codemirror/lang-json` | npm | 3+ anos | 5M | github.com/codemirror/lang-json | OK | Aprovado |
| `@codemirror/theme-one-dark` | npm | 3+ anos | 4.5M | github.com/codemirror/theme-one-dark | OK | Aprovado |
| `react-resizable-panels` | npm | 3+ anos | 33M | github.com/bvaughn/react-resizable-panels | SUS (too-new release) | Aprovado — falso positivo; release recente de pacote estabelecido; 33M/wk, mantenedor ativo |
| `js-yaml` | npm | 10+ anos | 246M | github.com/nodeca/js-yaml | SUS (too-new release) | Aprovado — falso positivo; 246M/wk (top-50 npm); já em node_modules como transitiva |
| `sonner` | npm | 2+ anos | 44.6M | github.com/emilkowalski/sonner | OK | Aprovado |

**Packages removed due to SLOP verdict:** none

**Packages flagged as suspicious SUS:** `@uiw/react-codemirror`, `react-resizable-panels`, `js-yaml` — todos falsos positivos do sinal `too-new` (release recente, não pacote novo). Todos constam explicitamente em CLAUDE.md como pacotes aprovados pelo projeto. Nenhum postinstall script detectado em nenhum dos pacotes.

*Nota: Todos os pacotes SUS foram verificados no npm registry com downloads na casa dos milhões por semana e repositórios GitHub ativos. O sinal `too-new` refere-se ao timestamp da release mais recente (< 2 semanas), não à idade do pacote.*

---

## Architecture Patterns

### System Architecture Diagram

```
Usuário clica "Edit" ou "New Agent"
        │
        ▼
/agents (page.tsx — Server Component)
  ├── AgentCard com Link href="/agents/{id}/edit"
  └── Botão "New Agent" → cria draft no store → router.push("/agents/{id}/edit")
        │
        ▼
/agents/[id]/edit (page.tsx — Server Component)
  └── next/dynamic(AgentEditorClient, { ssr: false })
            │ (carregado apenas no browser)
            ▼
      AgentEditorClient ("use client")
        ├── Lê agent do useAgentStore por params.id
        ├── ID inválido? → router.replace('/agents')
        │
        ├── Estado local:
        │   editorValue: string (YAML ou JSON raw)
        │   editorMode: 'yaml' | 'json'
        │   parseError: string | null
        │   lastValidParsed: Partial<Agent>
        │   isDirty: editorValue !== yaml.dump(savedAgent)
        │
        ├── Header: AgentName + "•" (laranja se isDirty) + botão Save (disabled se !isDirty)
        │
        ├── Tab switcher YAML | JSON
        │
        └── PanelGroup (react-resizable-panels v3)
              ├── Panel [60%] — Editor
              │     ├── CodeMirror (@uiw/react-codemirror)
              │     │     extensions: [yaml()] ou [json()]
              │     │     theme: oneDark
              │     │     value={editorValue}
              │     │     onChange → debounce 300ms → tryParse()
              │     └── ErrorBanner (visível se parseError)
              │
              └── Panel [40%] — Preview
                    └── LivePreviewCard
                          Alimentado por lastValidParsed
                          (não pisca em erro de parse)

tryParse(value):
  try:
    parsed = yaml.load(value) ou JSON.parse(value)
    lastValidParsed = parsed
    parseError = null
  catch:
    parseError = error.message
    (lastValidParsed permanece inalterado)

onSave():
  updateAgent(id, { ...lastValidParsed, status: 'active' })
  toast("Agent published successfully")
  (isDirty fica false porque store atualiza)
```

### Recommended Project Structure

```
src/
├── app/
│   └── (platform)/
│       └── agents/
│           ├── page.tsx                    # MODIFY: lista de agentes + "New Agent" + links "Edit"
│           └── [id]/
│               └── edit/
│                   └── page.tsx            # NEW: Server Component + next/dynamic
│
├── components/
│   ├── editor/                             # NEW: feature folder para o editor
│   │   ├── agent-editor-client.tsx         # NEW: "use client" — componente principal
│   │   ├── live-preview-card.tsx           # NEW: preview do agente (estático)
│   │   ├── yaml-json-toggle.tsx            # NEW: pills YAML | JSON
│   │   └── error-banner.tsx                # NEW: banner de erro de parse
│   │
│   └── ui/
│       └── sonner.tsx                      # NEW: copiado pelo shadcn CLI
│
├── stores/
│   └── use-agent-store.ts                  # MODIFY: + updateAgent action
│
└── app/
    └── layout.tsx                          # MODIFY: + <Toaster /> (sonner)
```

### Pattern 1: CodeMirror em Next.js App Router com next/dynamic

**O que é:** CodeMirror usa APIs de browser (`navigator`, `window`) na inicialização do módulo. Server Components — inclusive Client Components com "use client" — são pré-renderizados no servidor pelo Next.js para o HTML inicial. Por isso o import deve ser lazy com `ssr: false`.

**Quando usar:** Qualquer componente que depende de APIs exclusivas do browser em nível de módulo (não apenas em useEffect).

```tsx
// src/app/(platform)/agents/[id]/edit/page.tsx
// Source: Next.js docs + @uiw/react-codemirror community patterns
import dynamic from 'next/dynamic'

const AgentEditorClient = dynamic(
  () => import('@/components/editor/agent-editor-client'),
  { ssr: false }
)

export default async function AgentEditorPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <AgentEditorClient agentId={id} />
}
```

**Por que não colocar dynamic dentro do AgentEditorClient:** O próprio componente Client é o que precisa ser carregado com ssr:false. Se o dynamic estivesse dentro, o Client Component já teria sido importado pelo servidor antes do dynamic ser avaliado.

### Pattern 2: CodeMirror Controlled Mode com extensions dinâmicas

**O que é:** `@uiw/react-codemirror` suporta modo controlado com `value` + `onChange`. Para trocar de idioma (YAML/JSON), trocam-se as `extensions`. O `useMemo` é obrigatório para evitar re-renders custosos.

```tsx
// Source: @uiw/react-codemirror README (github.com/uiwjs/react-codemirror)
'use client'
import CodeMirror from '@uiw/react-codemirror'
import { yaml } from '@codemirror/lang-yaml'
import { json } from '@codemirror/lang-json'
import { oneDark } from '@codemirror/theme-one-dark'
import { useMemo, useCallback } from 'react'

type EditorMode = 'yaml' | 'json'

interface Props {
  value: string
  onChange: (val: string) => void
  mode: EditorMode
}

export function CodeEditor({ value, onChange, mode }: Props) {
  const extensions = useMemo(
    () => (mode === 'yaml' ? [yaml()] : [json()]),
    [mode]
  )

  const handleChange = useCallback(
    (val: string) => onChange(val),
    [onChange]
  )

  return (
    <CodeMirror
      value={value}
      height="100%"
      theme={oneDark}
      extensions={extensions}
      basicSetup={{
        lineNumbers: true,
        foldGutter: true,
        bracketMatching: true,
        closeBrackets: true,
      }}
      onChange={handleChange}
    />
  )
}
```

**Nota crítica:** Quando `value` é alterado externamente (ex: no toggle YAML/JSON), o CodeMirror detecta a mudança e atualiza o editor. O cursor pode pular para o início — isso é comportamento esperado do CodeMirror 6 ao receber um novo `value` que difere do estado interno. Para o toggle isso é aceitável (novo conteúdo completo).

### Pattern 3: YAML/JSON Toggle Round-Trip

**O que é:** Converter o conteúdo atual do editor para o outro formato ao trocar de tab. Falha silenciosa mantém o modo atual com banner de erro.

```tsx
// Source: [ASSUMED] — baseado em js-yaml v4 API docs
import * as yaml from 'js-yaml'

function convertContent(
  content: string,
  fromMode: 'yaml' | 'json',
  toMode: 'yaml' | 'json'
): { ok: true; value: string } | { ok: false; error: string } {
  try {
    if (fromMode === 'yaml' && toMode === 'json') {
      const parsed = yaml.load(content)
      return { ok: true, value: JSON.stringify(parsed, null, 2) }
    }
    if (fromMode === 'json' && toMode === 'yaml') {
      const parsed = JSON.parse(content)
      return { ok: true, value: yaml.dump(parsed) }
    }
    return { ok: true, value: content }
  } catch (e) {
    return { ok: false, error: (e as Error).message }
  }
}
```

**Armadilha:** `yaml.load('')` em js-yaml v4 retorna `undefined` (não lança). Antes de converter, verificar se o conteúdo está vazio — tratar como YAML válido com objeto vazio ou mostrar banner.

### Pattern 4: react-resizable-panels v3 — Layout Split Pane

**O que é:** Layout de dois painéis com divisor arrastável, tamanho inicial 60/40, tamanho mínimo do painel de preview de 20%, persistência no localStorage via `autoSaveId`.

```tsx
// Source: react-resizable-panels v3 docs (github.com/bvaughn/react-resizable-panels)
'use client'
import { PanelGroup, Panel, PanelResizeHandle } from 'react-resizable-panels'

export function EditorLayout() {
  return (
    <PanelGroup
      direction="horizontal"
      autoSaveId="agent-editor"
      className="h-full"
    >
      <Panel defaultSize={60}>
        {/* Editor + ErrorBanner */}
      </Panel>

      <PanelResizeHandle className="w-1.5 bg-border hover:bg-blue-500/50 transition-colors" />

      <Panel defaultSize={40} minSize={20}>
        {/* LivePreviewCard */}
      </Panel>
    </PanelGroup>
  )
}
```

**ATENÇÃO:** Usar `react-resizable-panels@3.0.6`, NÃO a versão latest do npm (que é 4.x). Em v4: `PanelGroup`→`Group`, `PanelResizeHandle`→`Separator`, `direction`→`orientation`, `autoSaveId` REMOVIDO. Instalar com versão explícita: `npm install react-resizable-panels@3.0.6`.

### Pattern 5: Zustand updateAgent Action

**O que é:** Nova action no store para atualizar campos de um agente específico por ID sem sobrescrever o array inteiro.

```typescript
// Adicionar em src/stores/use-agent-store.ts
interface AgentState {
  agents: Agent[]
  setAgents: (agents: Agent[]) => void
  selectedAgentId: string | null
  setSelectedAgentId: (id: string | null) => void
  updateAgent: (id: string, updates: Partial<Agent>) => void  // NOVO
}

// Dentro do create():
updateAgent: (id, updates) =>
  set((state) => ({
    agents: state.agents.map((a) =>
      a.id === id ? { ...a, ...updates } : a
    ),
  })),
```

**Nota:** Zustand persist middleware persiste automaticamente após cada `set()`. Não é necessário chamar `persist` manualmente.

### Pattern 6: Dirty Flag com Comparação de String YAML

**O que é:** Comparar o conteúdo atual do editor com o YAML serializado do agent salvo no store. Funciona tanto em modo YAML quanto JSON, porque para o dirty flag sempre serializamos o saved state para YAML e comparamos com o editorValue normalizado.

```typescript
// Source: [ASSUMED] — padrão derivado de js-yaml v4 API
import * as yaml from 'js-yaml'

// Computado ao abrir o editor (memoizado):
const savedYaml = useMemo(() => {
  const agent = agents.find((a) => a.id === agentId)
  if (!agent) return ''
  const { id, createdAt, ...editableFields } = agent
  return yaml.dump(editableFields)
}, [agents, agentId])

// Para dirty flag em modo YAML:
const isDirty = editorValue !== savedYaml

// Para dirty flag em modo JSON:
// Normalizar ambos para JSON antes de comparar
const isDirty = useMemo(() => {
  try {
    if (editorMode === 'yaml') {
      const current = yaml.dump(yaml.load(editorValue))
      return current !== savedYaml
    } else {
      // JSON mode: comparar objetos serializados
      const currentObj = JSON.parse(editorValue)
      const savedObj = yaml.load(savedYaml)
      return JSON.stringify(currentObj) !== JSON.stringify(savedObj)
    }
  } catch {
    return true // parse error = conteúdo diferente do salvo
  }
}, [editorValue, savedYaml, editorMode])
```

**Simplificação recomendada:** Para o protótipo, usar comparação raw de string em modo YAML (mais simples). Em modo JSON, converter JSON atual para YAML e comparar com savedYaml. Evita edge cases de normalização.

### Pattern 7: Sonner Toast

**O que é:** Toast de confirmação após publish. shadcn CLI copia um wrapper de sonner com tema integrado.

```tsx
// Após instalar com: npx shadcn@latest add sonner

// Em src/app/layout.tsx (ou no platform layout):
import { Toaster } from '@/components/ui/sonner'
// ...
<Toaster position="bottom-right" />

// No onSave() do editor:
import { toast } from 'sonner'
// ...
toast.success('Agent published successfully')
```

### Pattern 8: YAML Template Mínimo para Novo Agente (D-06)

```typescript
// src/lib/mock/agent-template.ts
import * as yaml from 'js-yaml'
import type { Agent } from '@/types/agent'

export function createDraftAgent(id: string): Agent {
  return {
    id,
    name: 'New Agent',
    model: 'gpt-4o',
    status: 'draft',
    systemPrompt: 'You are a helpful assistant.',
    tools: [],
    createdAt: new Date().toISOString(),
  }
}

export const DEFAULT_AGENT_YAML = `name: New Agent
model: gpt-4o
systemPrompt: You are a helpful assistant.
tools: []
`
```

### Anti-Patterns a Evitar

- **Importar CodeMirror diretamente em Server Component:** Causa `ReferenceError: navigator is not defined`. Sempre usar `next/dynamic` com `ssr: false`.
- **Instalar react-resizable-panels sem versão:** `npm install react-resizable-panels` instala v4 (latest), que quebra o API de v3 usado nas decisões.
- **Instalar js-yaml sem pinagem:** `npm install js-yaml` instala v5 (latest). Usar `npm install js-yaml@^4.3.0` ou apenas adicionar ao package.json explicitamente (já está em node_modules como transitiva na v4.3.0).
- **Usar react-resizable-panels com componentes v4:** Em v4, `<PanelGroup>` é `<Group>`, `<PanelResizeHandle>` é `<Separator>`, prop `direction` virou `orientation`.
- **Atualizar `value` do CodeMirror via Zustand em cada keystroke:** Gera loop de state: editor → onChange → store → re-render → editor. Manter estado local em `useState` e sincronizar com store apenas no Save.
- **Chamar `yaml.load()` sem try/catch:** YAML inválido lança exceção. Sempre capturar e exibir banner.
- **Criar `extensions` array fora de useMemo:** CodeMirror recalcula extensões a cada render se a referência mudar. Wrap obrigatório em `useMemo`.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Editor de código com syntax highlighting | Custom textarea com regex highlight | `@uiw/react-codemirror` | Linha numbers, bracket matching, folding, cursor management — centenas de edge cases |
| YAML parser/validator | Regex ou parser custom | `js-yaml v4` | YAML 1.2 é complexo; anchors, references, multiline strings, indentation rules |
| Split pane com drag resize | CSS flex + mouse events | `react-resizable-panels v3` | Keyboard accessibility, pointer events durante resize, persistência de tamanho |
| Toast/notification system | Custom `<div>` animado | `sonner` via shadcn | Fila de toasts, animações, auto-dismiss, acessibilidade |
| Geração de ID único | `Math.random()` | `crypto.randomUUID()` (Web API nativa) | UUID v4 padronizado, sem colisões, disponível em todos os browsers modernos e Node 26 |

**Key insight:** CodeMirror 6 tem ~50 extensões oficiais para comportamentos que parecem simples (bracket matching, fold gutter, history). Não reimplementar.

---

## Runtime State Inventory

> Esta fase é greenfield (novas rotas + novos componentes) com modificação incremental do store existente. Não é uma fase de rename/refactor.

Não aplicável — omitido conforme instrução do template para fases greenfield.

---

## Common Pitfalls

### Pitfall 1: react-resizable-panels v4 instalado acidentalmente

**O que vai errado:** `npm install react-resizable-panels` instala v4.12.2 (latest). O componente usa API v3 (`PanelGroup`, `PanelResizeHandle`, `autoSaveId`). TypeScript pode não capturar todos os erros. O `autoSaveId` em v4 foi simplesmente removido — não causa erro em runtime, apenas não funciona.

**Por que acontece:** npm instala `latest` por padrão; v4 foi lançada recentemente e tornou-se o latest.

**Como evitar:** Instalar com versão explícita: `npm install react-resizable-panels@3.0.6`. Verificar `package.json` depois da instalação.

**Warning signs:** TypeScript erros sobre prop `direction` não existir; `autoSaveId` silenciosamente ignorado; componentes `PanelGroup`/`PanelResizeHandle` com erro de tipo.

### Pitfall 2: navigator is not defined no SSR do CodeMirror

**O que vai errado:** `ReferenceError: navigator is not defined` no build ou em runtime SSR. Pode aparecer apenas no `next build`, não no `next dev` com Turbopack.

**Por que acontece:** CodeMirror 6 acessa `navigator` e outros globals de browser no topo do módulo (não apenas em handlers). Next.js pré-renderiza Client Components no servidor para o HTML inicial.

**Como evitar:** O import do `AgentEditorClient` na page deve ser via `next/dynamic(..., { ssr: false })`. O próprio Client Component pode importar CodeMirror normalmente.

**Warning signs:** Build falha com `navigator is not defined`; erros aparecem no servidor, não no browser.

### Pitfall 3: Loop de state com Zustand + editor CodeMirror

**O que vai errado:** `editorValue` salvo diretamente no Zustand store; cada keystroke → `setEditorValue()` → store atualiza → component re-render → `value` prop do CodeMirror muda → CodeMirror atualiza estado interno → `onChange` dispara → loop.

**Por que acontece:** Zustand com persist é síncrono. Se `value` do editor vem do store, e `onChange` escreve no store, cria-se ciclo.

**Como evitar:** Manter `editorValue` em `useState` local. Ler valor inicial do store apenas uma vez no mount. Escrever no store apenas no Save (via `updateAgent`).

**Warning signs:** Performance degradada em typing; renders excessivos no React DevTools; `onChange` dispara em cascata.

### Pitfall 4: yaml.load() retorna undefined para strings vazias

**O que vai errado:** Em js-yaml v4, `yaml.load('')` retorna `undefined` (não lança). Se o código faz `const parsed = yaml.load(value)` e usa `parsed.name`, resulta em `TypeError: Cannot read property 'name' of undefined`.

**Por que acontece:** YAML vazio é uma coleção vazia sem documentos — js-yaml v4 representa isso como `undefined`.

**Como evitar:** Verificar `if (parsed && typeof parsed === 'object')` antes de acessar campos. Em modo JSON, `JSON.parse('')` SIM lança — tratar separadamente.

**Warning signs:** `lastValidParsed` virou `undefined`; LivePreviewCard exibe valores vazios sem banner de erro.

### Pitfall 5: extensions sem useMemo causam re-renders custosos do CodeMirror

**O que vai errado:** A cada render do componente pai, um novo array `[yaml()]` é criado. CodeMirror detecta mudança de referência nas extensions e reconfigura toda a instância — visualmente aparece como piscar do editor.

**Por que acontece:** Referências de array/objeto em React são novas a cada render por padrão.

**Como evitar:** `const extensions = useMemo(() => (mode === 'yaml' ? [yaml()] : [json()]), [mode])`

**Warning signs:** Editor pisca a cada keystroke; performance degradada; console warnings do CodeMirror sobre reconfigurações frequentes.

### Pitfall 6: Toaster não adicionado ao layout

**O que vai errado:** `toast('Agent published successfully')` não exibe nada. Nenhum erro em console.

**Por que acontece:** Sonner requer `<Toaster />` montado no DOM para renderizar os toasts. Se não estiver no layout, a fila de toasts é criada mas não renderizada.

**Como evitar:** Adicionar `<Toaster position="bottom-right" />` em `src/app/layout.tsx` ou no platform layout. Verificar que é importado de `@/components/ui/sonner` (o wrapper shadcn, não direto do `sonner`).

---

## Code Examples

### CodeMirror com next/dynamic — padrão completo

```tsx
// src/app/(platform)/agents/[id]/edit/page.tsx
// Source: Next.js App Router docs + @uiw/react-codemirror community patterns
import dynamic from 'next/dynamic'

const AgentEditorClient = dynamic(
  () => import('@/components/editor/agent-editor-client'),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full items-center justify-center">
        <span className="text-muted-foreground text-sm">Loading editor...</span>
      </div>
    ),
  }
)

export default async function AgentEditorPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <AgentEditorClient agentId={id} />
}
```

### js-yaml v4 — parse com error handling

```typescript
// Source: js-yaml v4 npm registry + [ASSUMED] error handling pattern
import * as yaml from 'js-yaml'

type ParseResult =
  | { ok: true; data: Record<string, unknown> }
  | { ok: false; error: string }

function parseYaml(content: string): ParseResult {
  try {
    if (!content.trim()) return { ok: true, data: {} }
    const parsed = yaml.load(content)
    if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, error: 'YAML deve ser um objeto (chave: valor)' }
    }
    return { ok: true, data: parsed as Record<string, unknown> }
  } catch (e) {
    return { ok: false, error: (e as yaml.YAMLException).message }
  }
}
```

### Sonner toast de sucesso

```tsx
// Source: sonner npm registry (sonner.emilkowal.ski)
import { toast } from 'sonner'

function handleSave() {
  updateAgent(agentId, { ...lastValidParsed, status: 'active' })
  toast.success('Agent published successfully')
}
```

### react-resizable-panels v3 — layout completo

```tsx
// Source: react-resizable-panels v3 docs (github.com/bvaughn/react-resizable-panels)
'use client'
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels'

export function EditorSplitLayout({
  editorSlot,
  previewSlot,
}: {
  editorSlot: React.ReactNode
  previewSlot: React.ReactNode
}) {
  return (
    <PanelGroup
      direction="horizontal"
      autoSaveId="agent-editor"
      className="h-full"
    >
      <Panel defaultSize={60} className="flex flex-col overflow-hidden">
        {editorSlot}
      </Panel>

      <PanelResizeHandle className="group w-2 flex items-center justify-center bg-border hover:bg-blue-500/30 transition-colors">
        <div className="w-0.5 h-8 rounded-full bg-muted-foreground/30 group-hover:bg-blue-500/50" />
      </PanelResizeHandle>

      <Panel defaultSize={40} minSize={20} className="overflow-auto">
        {previewSlot}
      </Panel>
    </PanelGroup>
  )
}
```

### Zustand updateAgent action

```typescript
// src/stores/use-agent-store.ts
// Source: Zustand v5 docs (zustand.docs.pmnd.rs/learn/guides/nextjs)
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Agent } from '@/types/agent'

interface AgentState {
  agents: Agent[]
  setAgents: (agents: Agent[]) => void
  selectedAgentId: string | null
  setSelectedAgentId: (id: string | null) => void
  updateAgent: (id: string, updates: Partial<Agent>) => void
}

export const useAgentStore = create<AgentState>()(
  persist(
    (set) => ({
      agents: [],
      setAgents: (agents) => set({ agents }),
      selectedAgentId: null,
      setSelectedAgentId: (id) => set({ selectedAgentId: id }),
      updateAgent: (id, updates) =>
        set((state) => ({
          agents: state.agents.map((a) =>
            a.id === id ? { ...a, ...updates } : a
          ),
        })),
    }),
    { name: 'ntools-agent-store' }
  )
)
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Monaco Editor para code editors web | CodeMirror 6 para protótipos/ferramentas | 2022-2024 | Monaco bundle 5-10MB; CodeMirror 6 ~300KB; Monaco ainda preferido para IDE-grade features |
| shadcn `<Toast>` com `useToast` hook | `sonner` via `npx shadcn add sonner` | 2024 | Sonner é mais simples; shadcn adotou como padrão recomendado para toasts |
| react-resizable-panels v3 API (`PanelGroup`, `autoSaveId`) | v4 API (`Group`, `useDefaultLayout` hook) | 2026-07 | v4 no npm latest; CLAUDE.md pede v3; pin em 3.0.6 para esta fase |
| js-yaml v4 como padrão | js-yaml v5 com novo sistema de tags | 2026-07 | v5 agora é `latest`; v4-legacy ainda disponível como `4.3.0` |

**Deprecated/outdated:**
- `PanelGroup` de `react-resizable-panels`: Deprecated em v4 (virou `Group`) — mas ainda funcional em v3.0.6 que usamos
- `yaml.safeLoad()` de js-yaml v3: Removido em v4 — usar `yaml.load()` (que em v4 já é safe por padrão)

---

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | dirty flag: comparação raw de string em modo YAML é suficiente para protótipo | Pattern 6 | Edge case: yaml.dump() pode serializar com ordem de chaves diferente do que o usuário digitou — dirty flag falso positivo. Mitigação: para protótipo, aceitável. |
| A2 | CodeMirror v6 aceita atualização de `value` externamente sem remount quando conteúdo difere | Pattern 2 | Se CodeMirror ignorar updates de `value` via prop, o toggle YAML/JSON não funciona. Fallback: usar `key={mode}` para forçar remount no toggle. |
| A3 | Round-trip YAML→JSON→YAML preserva dados do tipo Agent (strings, arrays de strings) | Pattern 3 | YAML types e JSON types convergem para strings/arrays — sem risco para o Agent schema atual. Risco baixo. |
| A4 | `next/dynamic` com `ssr: false` em Server Component (não Client Component) é o padrão correto | Pattern 1 | Se o padrão mudar em versões futuras do Next.js, pode ser necessário ajuste. Padrão confirmado para Next.js 15. |

**Se esta tabela estiver vazia:** Todos os claims foram verificados ou citados — nenhuma confirmação do usuário necessária.

---

## Open Questions (RESOLVED)

1. **Cmd+S keyboard shortcut (discretion de Claude)**
   - O que sabemos: Implementável com `useEffect` + `addEventListener('keydown')` no editor client
   - O que é incerto: Conflito com shortcuts do browser/OS em macOS
   - Recomendação: Implementar se o handler de keydown se encaixar naturalmente no `AgentEditorClient`; caso contrário, defer para v2
   - **RESOLVED:** Implementado em Plan 02-03 Task 2 via `useEffect` com `addEventListener('keydown')` no `AgentEditorClient`; conflito macOS resolvido com `e.metaKey || e.ctrlKey`

2. **Altura do editor CodeMirror dentro do PanelGroup**
   - O que sabemos: `height="100%"` no CodeMirror requer que o container tenha altura definida
   - O que é incerto: O PanelGroup precisa de `className="h-full"` e os pais devem ter `height` definido até o `<html>`
   - Recomendação: O platform layout já tem estrutura flex; verificar se `h-full` se propaga corretamente até o Panel
   - **RESOLVED:** Cadeia `h-full`/`min-h-0` definida em Plan 02-02 Task 3; `PanelGroup className="h-full"` + `Panel className="min-h-0 overflow-hidden"` garante propagação correta

---

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | Build, npm | ✓ | v26.3.0 | — |
| npm | Package install | ✓ | 11.16.0 | — |
| `js-yaml` | YAML parse/serialize | ✓ (transitiva) | 4.3.0 | — (já em node_modules) |
| `@uiw/react-codemirror` | Editor | ✗ | — | Instalar na fase |
| `react-resizable-panels` | Split pane | ✗ | — | Instalar na fase (v3.0.6) |
| `sonner` | Toast | ✗ | — | Instalar via shadcn CLI |

**Missing dependencies with no fallback:**
- `@uiw/react-codemirror`, `@codemirror/lang-yaml`, `@codemirror/lang-json`, `@codemirror/theme-one-dark`, `react-resizable-panels@3.0.6` — todos devem ser instalados antes da implementação

**Missing dependencies with fallback:**
- Nenhum com fallback necessário — todos os pacotes são bem estabelecidos

---

## Validation Architecture

### Test Framework

| Property | Value |
|----------|-------|
| Framework | Vitest ^4.1.10 + @testing-library/react ^16.3.2 |
| Config file | `vitest.config.mts` |
| Quick run command | `npm test -- --reporter=verbose` |
| Full suite command | `npm test` |

### Phase Requirements → Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| EDITOR-01 | CodeMirror renderiza com language extension correta | unit (render mock) | `npm test -- use-agent-store` | ❌ Wave 0 |
| EDITOR-02 | Banner de erro aparece quando YAML é inválido | unit (`parseYaml` function) | `npm test -- yaml-parser` | ❌ Wave 0 |
| EDITOR-03 | LivePreviewCard exibe campos corretos do parsed state | unit (render) | `npm test -- live-preview-card` | ❌ Wave 0 |
| EDITOR-04 | Round-trip YAML→JSON→YAML não perde dados | unit (pure function) | `npm test -- yaml-json-toggle` | ❌ Wave 0 |
| EDITOR-05 | updateAgent action atualiza agent no store | unit (store test) | `npm test -- use-agent-store` | ❌ Wave 0 (add to existing) |
| EDITOR-06 | isDirty é true quando editorValue difere do savedYaml | unit (pure function) | `npm test -- dirty-flag` | ❌ Wave 0 |

**Nota sobre testes de CodeMirror:** O componente `CodeMirror` do `@uiw/react-codemirror` usa DOM APIs não disponíveis no jsdom. O padrão correto é:
1. Mockar o módulo `@uiw/react-codemirror` em `vi.mock()` com um `<textarea>` simples
2. Testar a lógica de parse, toggle, e dirty flag em funções puras (extraídas do componente)
3. Testar `LivePreviewCard` e `ErrorBanner` diretamente (sem CodeMirror)

### Sampling Rate

- **Por task commit:** `npm test` (suite completa — rápida, <5s com passWithNoTests)
- **Por wave merge:** `npm test`
- **Phase gate:** Suite verde antes de `/gsd-verify-work`

### Wave 0 Gaps

- [ ] `src/__tests__/yaml-parser.test.ts` — cobre EDITOR-02, EDITOR-04 (funções puras `parseYaml`, `convertContent`)
- [ ] `src/__tests__/dirty-flag.test.ts` — cobre EDITOR-06 (lógica de comparação)
- [ ] `src/__tests__/live-preview-card.test.tsx` — cobre EDITOR-03
- [ ] `src/__tests__/use-agent-store.test.ts` — MODIFICAR: adicionar teste para `updateAgent` (EDITOR-05)
- [ ] Mock de `@uiw/react-codemirror` em `src/__tests__/setup.ts` ou por arquivo de teste

*(Infraestrutura de teste (Vitest, @testing-library/react) já instalada desde Phase 1.)*

---

## Security Domain

> `security_enforcement: true` em `.planning/config.json`. Este é um protótipo sem backend, sem autenticação, sem dados sensíveis reais.

### Applicable ASVS Categories (ASVS Level 1)

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | Não (protótipo sem login) | — |
| V3 Session Management | Não | — |
| V4 Access Control | Não | — |
| V5 Input Validation | Sim — YAML/JSON parsing do usuário | `js-yaml.load()` em try/catch; js-yaml v4 usa safe schema por padrão (não executa code) |
| V6 Cryptography | Não | — |

### Known Threat Patterns (escopo desta fase)

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| YAML injection / code execution | Tampering | js-yaml v4 usa `DEFAULT_SCHEMA` que é safe (sem `!!js/function` ou `!!js/undefined`). Não usar `yaml.load()` com schema `FULL_SCHEMA`. |
| XSS via systemPrompt | Tampering | O `systemPrompt` é exibido como texto (`{agent.systemPrompt}`) em JSX — React escapa automaticamente. Não usar `dangerouslySetInnerHTML`. |
| localStorage poisoning | Tampering | Zustand persist grava estado de UI — não dados sensíveis. Protótipo sem dados reais. |

**Nota de segurança:** js-yaml v4 por padrão usa `DEFAULT_SCHEMA` que NÃO permite tipos JavaScript especiais (sem `!!js/function`). Isso é safe para user input. Nunca passar `{ schema: yaml.FULL_SCHEMA }` ou `yaml.loadAll()` com conteúdo não confiável.

---

## Sources

### Primary (HIGH confidence)

- [npm: @uiw/react-codemirror@4.25.11](https://www.npmjs.com/package/@uiw/react-codemirror) — versão verificada, peerDeps, deps
- [npm: @codemirror/lang-yaml@6.1.3](https://www.npmjs.com/package/@codemirror/lang-yaml) — verificado OK, 3.2M downloads/semana
- [npm: @codemirror/lang-json@6.0.2](https://www.npmjs.com/package/@codemirror/lang-json) — verificado OK
- [npm: @codemirror/theme-one-dark@6.1.3](https://www.npmjs.com/package/@codemirror/theme-one-dark) — verificado OK
- [npm: react-resizable-panels@3.0.6](https://www.npmjs.com/package/react-resizable-panels) — versão 3.0.6 verificada
- [npm: js-yaml@4.3.0](https://www.npmjs.com/package/js-yaml) — confirmado em node_modules como 4.3.0
- [npm: sonner@2.0.7](https://www.npmjs.com/package/sonner) — verificado OK, 44.6M downloads/semana
- [github.com/uiwjs/react-codemirror README](https://github.com/uiwjs/react-codemirror) — controlled mode API, extensions pattern, useMemo recomendation
- [github.com/bvaughn/react-resizable-panels CHANGELOG](https://github.com/bvaughn/react-resizable-panels/blob/main/CHANGELOG.md) — breaking changes v3→v4 documentados

### Secondary (MEDIUM confidence)

- [react-resizable-panels v3→v4 breaking changes](https://github.com/shadcn-ui/ui/issues/9136) — shadcn issue confirmando API incompatibilidade
- [js-yaml v4→v5 migration guide](https://github.com/nodeca/js-yaml/blob/HEAD/docs/migrate_v4_to_v5.md) — breaking changes documentados
- [sonner + shadcn/ui installation](https://ui.shadcn.com/docs/components/radix/resizable) — `npx shadcn add sonner` confirmado
- [Next.js App Router + CodeMirror dynamic import pattern](https://www.alonzoaustin.com/article/QcbtUxpArUDnjT2B4VYh) — padrão confirmado via múltiplas fontes

### Tertiary (LOW confidence — [ASSUMED])

- Dirty flag: comparação raw de string YAML como estratégia adequada para protótipo
- CodeMirror `value` prop aceita updates externos sem remount (confirmado parcialmente via docs)

---

## Metadata

**Confidence breakdown:**

- Standard stack: HIGH — todas as versões verificadas via npm registry; compatibilidade verificada via peerDeps
- Architecture: HIGH — baseada em CONTEXT.md lockadas + padrões Next.js App Router documentados
- Pitfalls: HIGH — react-resizable-panels v3/v4 breaking changes verificados em changelog + shadcn issues

**Research date:** 2026-07-17
**Valid until:** 2026-08-17 (30 dias) — stack estável; potencial impacto apenas se react-resizable-panels ou js-yaml tiverem releases breaking antes do start da fase
