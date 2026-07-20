---
phase: 03-playground
plan: 01
subsystem: ui
tags: [zustand, vitest, fake-timers, streaming, tdd, shadcn, base-ui, react-hooks]

# Dependency graph
requires:
  - phase: 01-foundation
    provides: Zustand store pattern (use-agent-store.ts), test setup (setup.ts), lib/mock/index.ts
  - phase: 02-agent-editor
    provides: shadcn base-nova component pattern, Base UI primitives
provides:
  - usePlaygroundStore com tipos MessageRole/PlaygroundMessage/PlaygroundTraceStep/PlaygroundMetrics e 7 ações (sem persist)
  - useStreamingSimulation hook com setInterval 20ms/char, reveal progressivo por threshold revealAt, cleanup no unmount
  - mockPlaygroundResponses pool de 5 respostas (75–150 chars) com steps e metrics mockados
  - shadcn Tabs (Base UI Tabs.Root/List/Tab/Panel) e AlertDialog (Base UI AlertDialog) instalados
  - scrollIntoView mock em setup.ts para testes jsdom
  - scaffolds de teste (it.todo) para trace-step-card e metrics-panel (Plan 03)
affects: [03-02, 03-03]

# Tech tracking
tech-stack:
  added: [shadcn/ui tabs, shadcn/ui alert-dialog, @base-ui/react/tabs, @base-ui/react/alert-dialog]
  patterns:
    - TDD com fake timers (vi.useFakeTimers + vi.advanceTimersByTime) para streaming simulation
    - let charIndex como closure em setInterval (evita stale closure — não useState)
    - useRef para interval ID (não useState)
    - it.todo para scaffolds de suite verde sem componente existente

key-files:
  created:
    - src/stores/use-playground-store.ts
    - src/hooks/use-streaming-simulation.ts
    - src/lib/mock/playground-responses.ts
    - src/__tests__/use-playground-store.test.ts
    - src/__tests__/use-streaming-simulation.test.ts
    - src/__tests__/trace-step-card.test.tsx
    - src/__tests__/metrics-panel.test.tsx
    - src/components/ui/tabs.tsx
    - src/components/ui/alert-dialog.tsx
  modified:
    - src/__tests__/setup.ts
    - src/lib/mock/index.ts
    - src/components/ui/button.tsx

key-decisions:
  - "usePlaygroundStore sem persist middleware — playground state reseta no reload por design"
  - "charIndex como let em closure de useCallback, não useState — evita stale closure no setInterval"
  - "onStepReveal callback recebe MockTraceStep (sem id); Plan 02 adiciona crypto.randomUUID() ao chamar store.revealStep()"
  - "Flush de steps restantes ocorre no tick APÓS o último char (else-branch do interval) — steps com revealAt <= 1.0 são revelados no último tick de char por design"
  - "Tabs base-nova usa data-active (não data-state=active do Radix) — Plan 03 deve usar seletor data-active nos testes"
  - "AlertDialogCancel usa render={<Button />} (Base UI pattern), não asChild — Plan 03 deve usar essa API"

patterns-established:
  - "Streaming simulation: setInterval 20ms, let charIndex em closure, sort steps por revealAt, useRef para intervalRef"
  - "Store TDD: beforeEach com setState reset completo, testar cada ação isoladamente"
  - "Fake timers com renderHook: vi.useFakeTimers() em beforeEach, act(() => vi.advanceTimersByTime(N)) para avançar"

requirements-completed: [PLAY-01, PLAY-02, PLAY-04, PLAY-06]

# Metrics
duration: 11min
completed: 2026-07-20
---

# Phase 03 Plan 01: Playground Foundation Summary

**Zustand store sem persist, hook useStreamingSimulation com setInterval 20ms/char e reveal progressivo por threshold revealAt, pool de 5 respostas mockadas (75–150 chars) — tudo coberto por 30 testes com fake timers e TDD**

## Performance

- **Duration:** 11 min
- **Started:** 2026-07-20T12:16:11Z
- **Completed:** 2026-07-20T12:27:13Z
- **Tasks:** 3
- **Files modified:** 12

## Accomplishments

- `usePlaygroundStore` implementado com 7 ações (setAgentId, addMessage, updateLastAgentMessage, revealStep, addMetrics, clearConversation, incrementMockIndex), sem persist middleware, 19 testes passando incluindo o comportamento PLAY-06 (clearConversation preserva agentId e mockIndex)
- `useStreamingSimulation` implementado como hook com `useRef` para intervalRef e `let charIndex` em closure (não useState, evitando stale closure), sorted por revealAt, cleanup no unmount — 11 testes passando com fake timers cobrindo PLAY-01, PLAY-02, PLAY-04
- `mockPlaygroundResponses` com 5 entradas de 75–150 chars (1.5–3s de streaming), 3 steps por resposta cobrindo os 3 tipos, exportado via `src/lib/mock/index.ts`
- `shadcn tabs` e `alert-dialog` instalados (Base UI primitives, base-nova preset) — APIs reais documentadas abaixo para Plan 03

## Task Commits

Cada tarefa commitada atomicamente:

1. **Task 1: Wave 0 setup** - `fba820b` (chore)
2. **Task 2: usePlaygroundStore** - `1cf98e5` (feat, TDD)
3. **Task 3: Mock + useStreamingSimulation** - `e2233c6` (feat, TDD)

## shadcn Base UI API — Tabs e AlertDialog (crítico para Plan 03)

### Tabs (`src/components/ui/tabs.tsx`)

Baseado em `@base-ui/react/tabs` (NOT Radix):

```typescript
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'

// Exports: Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants

// Tabs (root)
<Tabs
  defaultValue="trace"         // uncontrolled initial tab
  value={tab}                  // controlled value (Base UI Tabs.Root.Props)
  onValueChange={(v) => setTab(v)}  // Base UI callback (não onSelect)
  orientation="horizontal"     // default
>

// TabsList
<TabsList variant="default" | "line">  // default = bg-muted, line = transparent with bottom border

// TabsTrigger
// Usa data-active (NÃO data-state="active" do Radix)
// value prop aceita qualquer string (o value passado ao Tabs root)
<TabsTrigger value="trace">Trace</TabsTrigger>
<TabsTrigger value="metrics">Metrics</TabsTrigger>

// TabsContent
<TabsContent value="trace">...</TabsContent>
```

**IMPORTANTE para testes (Plan 03):** Usar `data-active` não `aria-selected`. Ex:
```typescript
expect(screen.getByRole('tab', { name: 'Trace' })).toHaveAttribute('data-active')
```

### AlertDialog (`src/components/ui/alert-dialog.tsx`)

Baseado em `@base-ui/react/alert-dialog` (NOT Radix):

```typescript
import {
  AlertDialog, AlertDialogTrigger, AlertDialogContent,
  AlertDialogHeader, AlertDialogFooter, AlertDialogTitle,
  AlertDialogDescription, AlertDialogAction, AlertDialogCancel,
} from '@/components/ui/alert-dialog'

// AlertDialogCancel usa render={<Button />} (Base UI pattern, NÃO asChild):
// <AlertDialogPrimitive.Close render={<Button variant="outline" />} {...props} />
// → ao passar children, vira o conteúdo do botão

// AlertDialogOverlay = AlertDialogPrimitive.Backdrop (não AlertDialogPrimitive.Overlay)
// AlertDialogContent = AlertDialogPrimitive.Popup (não AlertDialogPrimitive.Content)
//   prop: size="default" | "sm"

// Exemplo de uso (Clear conversation confirm):
<AlertDialog>
  <AlertDialogTrigger asChild>
    <Button variant="ghost">Clear</Button>
  </AlertDialogTrigger>
  <AlertDialogContent>
    <AlertDialogHeader>
      <AlertDialogTitle>Limpar conversa?</AlertDialogTitle>
      <AlertDialogDescription>Esta ação não pode ser desfeita.</AlertDialogDescription>
    </AlertDialogHeader>
    <AlertDialogFooter>
      <AlertDialogCancel>Cancelar</AlertDialogCancel>
      <AlertDialogAction onClick={clearConversation}>Confirmar</AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>
```

## Files Created/Modified

- `src/stores/use-playground-store.ts` — store Zustand sem persist com 5 tipos + 7 ações
- `src/hooks/use-streaming-simulation.ts` — hook com setInterval 20ms, let charIndex em closure
- `src/lib/mock/playground-responses.ts` — 5 respostas mockadas (75–150 chars, 3 steps cada)
- `src/__tests__/use-playground-store.test.ts` — 19 testes cobrindo todos os behaviors
- `src/__tests__/use-streaming-simulation.test.ts` — 11 testes com fake timers
- `src/__tests__/trace-step-card.test.tsx` — scaffold com 9 it.todo markers (Plan 03)
- `src/__tests__/metrics-panel.test.tsx` — scaffold com 6 it.todo markers (Plan 03)
- `src/components/ui/tabs.tsx` — Tabs Base UI (npx shadcn add)
- `src/components/ui/alert-dialog.tsx` — AlertDialog Base UI (npx shadcn add)
- `src/__tests__/setup.ts` — adicionado scrollIntoView mock e import vi
- `src/lib/mock/index.ts` — re-export mockPlaygroundResponses

## Decisions Made

- **usePlaygroundStore sem persist:** playground state reseta no reload por design (não é sessão persistente)
- **charIndex como let em closure:** evita stale closure clássico do setInterval (vide RESEARCH.md Pitfall 1); `useState` causaria o callback capturar sempre o valor inicial
- **onStepReveal recebe MockTraceStep (sem id):** Plan 02 adiciona `id: crypto.randomUUID()` ao chamar `store.revealStep()`, mantendo o mock sem acoplamento ao store
- **Flush corrigido no teste:** step com revealAt=0.99 é revelado no último tick de char (progress=1.0), não no else-branch; o else-branch é safety-net para steps com revealAt impossível de alcançar durante chars

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Teste de flush corrigido para refletir comportamento real do hook**

- **Found during:** Task 3 (verificação GREEN dos testes)
- **Issue:** Teste assumia que step com `revealAt: 0.99` não seria revelado durante os ticks de char. Na prática, no último tick `progress = 1.0 >= 0.99`, então o step é revelado pelo while loop regular antes do else-branch
- **Fix:** Corrigido o teste para avançar apenas 80ms (antes do último tick) e verificar que o step NÃO está revelado, depois avançar mais 20ms (tick 5, progress=1.0) e verificar que o step É revelado
- **Files modified:** `src/__tests__/use-streaming-simulation.test.ts`
- **Verification:** Todos os 11 testes passando

---

**Total deviations:** 1 auto-fixada (Rule 1 - bug no teste)
**Impact on plan:** Fix necessário para testes corretos; não afeta a implementação do hook.

## Issues Encountered

Nenhum bloqueio real. O único ponto de atenção foi o comportamento do flush (safety-net vs último tick de char), que foi resolvido corrigindo o teste em vez de mudar o hook.

## Known Stubs

Nenhum. Os arquivos criados neste plano não têm dados mockados que fluam para UI (nenhum componente renderizado ainda). Os scaffolds de teste usam `it.todo` que não importam componentes.

## Threat Flags

Nenhum. Arquivos criados são: store Zustand (módulo puro), hook React (sem network), dados mockados estáticos. Nenhuma superfície de segurança nova introduzida.

## Next Phase Readiness

**Plan 02 (Chat UI)** pode começar imediatamente. Contratos disponíveis:
- `usePlaygroundStore` + todos os tipos exportados
- `useStreamingSimulation` retornando `{ start, stop }`
- `mockPlaygroundResponses` via `@/lib/mock` ou `@/lib/mock/playground-responses`
- `Tabs`/`TabsList`/`TabsTrigger`/`TabsContent` em `@/components/ui/tabs`
- `AlertDialog` family em `@/components/ui/alert-dialog`

**Para Plan 03 (Trace + Metrics):** ler este SUMMARY para a API real de Tabs e AlertDialog antes de implementar `trace-panel.tsx`.

---
*Phase: 03-playground*
*Completed: 2026-07-20*
