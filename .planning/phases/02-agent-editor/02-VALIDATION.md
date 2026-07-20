---
phase: 02
slug: agent-editor
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-07-17
---

# Phase 02 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest ^4.1.10 + @testing-library/react ^16.3.2 |
| **Config file** | `vitest.config.mts` |
| **Quick run command** | `npm test -- --reporter=verbose` |
| **Full suite command** | `npm test` |
| **Estimated runtime** | ~5 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npm test`
- **After every plan wave:** Run `npm test`
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 5 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 02-xx-01 | TBD | 0 | EDITOR-02, EDITOR-04 | — | N/A | unit | `npm test -- yaml-parser` | ❌ W0 | ⬜ pending |
| 02-xx-02 | TBD | 0 | EDITOR-06 | — | N/A | unit | `npm test -- dirty-flag` | ❌ W0 | ⬜ pending |
| 02-xx-03 | TBD | 0 | EDITOR-03 | — | N/A | unit | `npm test -- live-preview-card` | ❌ W0 | ⬜ pending |
| 02-xx-04 | TBD | 0 | EDITOR-05 | — | N/A | unit | `npm test -- use-agent-store` | ❌ W0 (modify) | ⬜ pending |
| 02-xx-05 | TBD | 1 | EDITOR-01 | — | N/A | unit (render mock) | `npm test -- use-agent-store` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `src/__tests__/yaml-parser.test.ts` — funções puras `parseYaml`, `convertContent` (EDITOR-02, EDITOR-04)
- [ ] `src/__tests__/dirty-flag.test.ts` — lógica de comparação isDirty (EDITOR-06)
- [ ] `src/__tests__/live-preview-card.test.tsx` — render de LivePreviewCard (EDITOR-03)
- [ ] `src/__tests__/use-agent-store.test.ts` — MODIFICAR: adicionar teste para `updateAgent` (EDITOR-05)
- [ ] Mock de `@uiw/react-codemirror` em setup ou por arquivo de teste — usar `<textarea>` simples via `vi.mock()`

---

## CodeMirror Test Note

`@uiw/react-codemirror` usa DOM APIs não disponíveis no jsdom. Padrão correto:
1. Mockar o módulo em `vi.mock()` com um `<textarea>` simples
2. Testar lógica de parse, toggle, e dirty flag em **funções puras** extraídas do componente
3. Testar `LivePreviewCard` e `ErrorBanner` diretamente (sem CodeMirror)

---

## Security Notes

Protótipo sem backend, sem autenticação, sem dados sensíveis reais. Aplica ASVS L1 básico — sem ameaças críticas nesta fase.
