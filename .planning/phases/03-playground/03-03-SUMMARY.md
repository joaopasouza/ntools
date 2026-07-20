---
phase: 03-playground
plan: 03
subsystem: ui
tags: [tdd, react, zustand, shadcn, base-ui, tailwind, trace, metrics, alert-dialog, tabs, react-resizable-panels]

# Dependency graph
requires:
  - phase: 03-playground
    plan: 01
    provides: usePlaygroundStore (revealedSteps, metrics, clearConversation), shadcn Tabs/AlertDialog Base UI APIs
  - phase: 03-playground
    plan: 02
    provides: PlaygroundClient (tracePanelRef + isTraceCollapsed), PlaygroundHeader (slot direito vazio), ChatPanel/MessageBubble/ChatInput

provides:
  - TraceStepCard (src/components/playground/trace-step-card.tsx): card colapsível com ícone/cor por tipo e estado local isOpen
  - MetricsPanel (src/components/playground/metrics-panel.tsx): blocos por exchange + session total via reduce
  - TracePanel (src/components/playground/trace-panel.tsx): tabs Trace/Metrics + header com collapse toggle
  - Wiring: PlaygroundClient usa TracePanel + toggleTrace via ImperativePanelHandle; PlaygroundHeader tem Clear (AlertDialog) + Back to editor

affects: []

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "TraceStepCard: local useState para isOpen (NUNCA Zustand durante streaming — Pitfall 6)"
    - "MetricsPanel: reduce para totais (não valores hardcoded)"
    - "TracePanel auto-scroll: useRef + useEffect em revealedSteps.length"
    - "ImperativePanelHandle toggleTrace: if (isTraceCollapsed) expand() else collapse()"
    - "AlertDialogTrigger com buttonVariants className (Base UI sem asChild)"
    - "AlertDialogAction variant='destructive' chamando clearConversation diretamente (PLAY-06)"
    - "TDD RED: tests fail por import resolve error; GREEN: componente criado; full suite green"

key-files:
  created:
    - src/components/playground/trace-step-card.tsx
    - src/components/playground/metrics-panel.tsx
    - src/components/playground/trace-panel.tsx
  modified:
    - src/__tests__/trace-step-card.test.tsx
    - src/__tests__/metrics-panel.test.tsx
    - src/components/playground/playground-client.tsx
    - src/components/playground/playground-header.tsx

key-decisions:
  - "TraceStepCard isOpen como local useState — nunca Zustand (Pitfall 6: parent re-renders durante streaming não resetam estado de colapso individual)"
  - "AlertDialogTrigger sem asChild — Base UI usa className com buttonVariants() direto (padrão confirmado por alert-dialog.tsx)"
  - "clearConversation chamada diretamente via usePlaygroundStore.getState() no header — sem prop drilling"
  - "MetricsPanel testes usam getAllByText quando valor aparece tanto no exchange quanto no session total (ambiguidade de DOM esperada)"

# Metrics
duration: 11min
completed: 2026-07-20
---

# Phase 03 Plan 03: Trace + Metrics + Collapse + Clear Summary

**TraceStepCard colapsível com ícone semântico por tipo, MetricsPanel com reduce para totais, TracePanel tabs/collapse wired via ImperativePanelHandle, e Clear AlertDialog com copy exato do UI-SPEC — fase playground completa com 151 testes passando**

## Performance

- **Duration:** 11 min
- **Started:** 2026-07-20T12:44:44Z
- **Completed:** 2026-07-20T12:56:32Z
- **Tasks:** 3
- **Files modified:** 7

## Accomplishments

- `TraceStepCard` implementado com local `isOpen` state (NUNCA Zustand, previne reset de cards individuais durante re-renders de streaming), STEP_ICONS map com Wrench/Brain/CheckCircle e cores text-blue-400/text-purple-400/text-green-400, corpo renderizado como `<pre>` para tool_call/tool_result e `<p className="italic">` para llm_thinking — 9 testes TDD passando cobrindo todos os 3 tipos, estado colapsado por padrão e toggle (PLAY-03)
- `MetricsPanel` implementado lendo `metrics` do store, estado vazio "No metrics yet. Send a message to see token usage.", mapa por exchange com Input/Output/Estimated cost, footer Session total via `reduce` (não hardcoded) — 7 testes TDD passando cobrindo todos os cenários (PLAY-05)
- `TracePanel` criado com Tabs Base UI (defaultValue="trace"), tabs "Trace"/"Metrics", mapa `revealedSteps → TraceStepCard` com auto-scroll via `bottomRef` + `useEffect` em `revealedSteps.length`, estado vazio, MetricsPanel na segunda aba
- `PlaygroundClient` atualizado: placeholder substituído por `<TracePanel>`, `toggleTrace` implementado via ImperativePanelHandle (`.collapse()`/`.expand()`), botão flutuante de expand quando colapsado
- `PlaygroundHeader` atualizado: AlertDialog com copy exato do UI-SPEC ("Clear conversation?" / "This will erase all messages..." / "Clear conversation" destructive), `clearConversation` chamada diretamente via store, Back to editor como Link com buttonVariants ghost sm

## Task Commits

| Task | Nome | Hash | Arquivos-chave |
|------|------|------|----------------|
| 1 | TraceStepCard + testes TDD | `24875ba` | trace-step-card.tsx, trace-step-card.test.tsx |
| 2 | MetricsPanel + testes TDD | `80065e1` | metrics-panel.tsx, metrics-panel.test.tsx |
| 3 | TracePanel + client/header wiring | `ecb8bc6` | trace-panel.tsx, playground-client.tsx, playground-header.tsx |

## API confirmada — Base UI Tabs e AlertDialog (Plan 03 → futuras referências)

### AlertDialogTrigger sem asChild
Base UI não suporta `asChild`. Para estilizar como botão, use `className` com `buttonVariants()`:
```tsx
<AlertDialogTrigger className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'hover:text-destructive')}>
  Clear
</AlertDialogTrigger>
```

### AlertDialogAction já é um Button
`AlertDialogAction` renderiza `<Button>` diretamente — aceita variant, size, onClick:
```tsx
<AlertDialogAction variant="destructive" onClick={handleClear}>
  Clear conversation
</AlertDialogAction>
```

### Tabs com overflow scrollable (Tailwind v4 + Base UI)
```tsx
<Tabs defaultValue="trace" className="flex flex-col flex-1 min-h-0">
  <TabsList variant="line" className="w-full justify-start rounded-none border-b border-border px-4 h-9 shrink-0">
    <TabsTrigger value="trace">Trace</TabsTrigger>
  </TabsList>
  <TabsContent value="trace" className="flex-1 overflow-y-auto m-0">
    ...
  </TabsContent>
</Tabs>
```

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Teste de MetricsPanel ambíguo — valor numérico aparece duplicado no DOM**

- **Found during:** Task 2 (GREEN phase — MetricsPanel testes)
- **Issue:** `screen.getByText('85')` lançava `TestingLibraryElementError: Found multiple elements with the text: 85` porque o valor de outputTokens (85) aparecia tanto no bloco de exchange quanto no rodapé de Session total
- **Fix:** Substituído `getByText` por `getAllByText(...).toBeGreaterThanOrEqual(1)` nos testes de Input tokens e Output tokens, pois a duplicidade é comportamento esperado e correto do componente
- **Files modified:** `src/__tests__/metrics-panel.test.tsx`
- **Commit:** incluído em `80065e1`

---

**Total deviations:** 1 auto-fixada (Rule 1 — bug no teste, componente correto)

## Threat Model Coverage

| ID | Threat | Mitigação implementada |
|----|--------|----------------------|
| T-03-04 | XSS via trace body | Corpo renderizado como React text node em `<pre>` / `<p>` — sem dangerouslySetInnerHTML em nenhum componente do playground (verificado via grep) |
| T-03-05 | Clear sem confirmação | AlertDialog com `role="alertdialog"` (Base UI), heading "Clear conversation?", body "...This cannot be undone.", teclado-trapped — `clearConversation` só é chamado no confirm button |

## Known Stubs

Nenhum. Todos os componentes estão wire com dados reais do `usePlaygroundStore`. O stub `<p>Trace & Metrics (coming in this phase)</p>` do Plan 02 foi substituído por `<TracePanel>` funcional.

## Threat Flags

Nenhum. Nenhuma superfície de segurança nova além do que já estava no threat register do plano.

## Self-Check: PASSED

- FOUND: src/components/playground/trace-step-card.tsx
- FOUND: src/components/playground/metrics-panel.tsx
- FOUND: src/components/playground/trace-panel.tsx
- FOUND: src/__tests__/trace-step-card.test.tsx
- FOUND: src/__tests__/metrics-panel.test.tsx
- FOUND: src/components/playground/playground-client.tsx
- FOUND: src/components/playground/playground-header.tsx
- FOUND: .planning/phases/03-playground/03-03-SUMMARY.md
- Commits 24875ba, 80065e1, ecb8bc6 verificados no git log
- `npx tsc --noEmit` limpo
- `npx vitest run` green (151 passed)
