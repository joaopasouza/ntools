---
phase: 04-mcp-server-management
fixed: 2026-07-21T00:00:00Z
findings_in_scope: 6
fixed: 6
skipped: 0
iteration: 1
status: all_fixed
---

# Phase 04: Code Review Fix Report

**Fixed:** 2026-07-21
**Scope:** critical + warning (6 findings)
**Status:** all_fixed

## Fixed Findings

### CR-01 — Form state não resetado ao fechar `AddServerDialog` ✅ FIXED

**Commit:** `fix(04): reseta formulário ao fechar AddServerDialog via Escape ou backdrop`

**Change:** `add-server-dialog.tsx:89` — substituído `onOpenChange={setOpen}` por handler inline que chama `resetForm()` quando `next === false`. Alinhado com o padrão já implementado em `ConnectAgentDialog`.

---

### WR-01 — `_hasHydrated` persistido no localStorage ✅ FIXED

**Commit:** `fix(04): exclui _hasHydrated da persistência no localStorage via partialize`

**Change:** `use-mcp-store.ts` — adicionado `partialize: (state) => ({ servers: state.servers })` ao persist config. `_hasHydrated` e `setHasHydrated` não são mais serializados para localStorage.

---

### WR-02 — Duas instâncias de `AddServerDialog` no empty state ✅ FIXED

**Commit:** `fix(04): remove segunda instância de AddServerDialog no empty state (WCAG)`

**Change:** `mcp-catalog.tsx` — removida a segunda instância de `<AddServerDialog />` do empty state. Substituída por texto instrucional apontando para o botão "+ Add Server" no header.

---

### WR-03 — `ConnectAgentDialog` sem empty state quando `agents.length === 0` ✅ FIXED

**Commit:** `fix(04): adiciona empty state em ConnectAgentDialog quando não há agentes`

**Change:** `connect-agent-dialog.tsx` — adicionado ternário dentro do `ScrollArea`: quando `agents.length === 0`, renderiza mensagem "No agents available. Create an agent first." em vez de lista vazia.

---

### WR-04 — `navigator.clipboard` sem null guard e sem `.catch()` ✅ FIXED

**Commit:** `fix(04): adiciona null guard e catch no navigator.clipboard do editor`

**Change:** `agent-editor-client.tsx` — `handleCopy` agora verifica `if (!navigator.clipboard)` e retorna com `toast.error` antes de chamar `.writeText(...)`. A Promise agora tem `.catch(() => { toast.error('Failed to copy to clipboard') })`.

---

### WR-05 — `key={tool.name}` frágil em `ToolsTable` ✅ FIXED

**Commit:** `fix(04): estabiliza key da ToolRow usando índice composto em vez de tool.name`

**Change:** `tools-table.tsx:98` — key alterada de `tool.name` para `` `${tool.name}-${i}` `` com índice composto. Elimina avisos de key duplicada e evita conflito de estado de expansão entre ferramentas com nomes idênticos.

---

## Test Run

```
Test Files  24 passed (24)
     Tests  195 passed (195)
  Duration  17.81s
```

Todos os testes passando após os 6 fixes.

---

_Fixed: 2026-07-21_
_Fixer: Claude (gsd-code-fixer)_
