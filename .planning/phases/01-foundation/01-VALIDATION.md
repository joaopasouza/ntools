---
phase: 1
slug: foundation
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-07-17
---

# Phase 1 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest + React Testing Library |
| **Config file** | `vitest.config.mts` (Wave 0 gap — must be created) |
| **Quick run command** | `npx vitest run` |
| **Full suite command** | `npx vitest run --coverage` |
| **Estimated runtime** | ~5 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npx vitest run`
- **After every plan wave:** Run `npx vitest run --coverage`
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 5 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 01-01-01 | 01 | 1 | SHELL-01 | — | N/A | unit | `npx vitest run src/__tests__/agent-grid.test.tsx` | ❌ W0 | ⬜ pending |
| 01-01-02 | 01 | 1 | SHELL-01 | — | N/A | unit | `npx vitest run src/__tests__/agent-card.test.tsx` | ❌ W0 | ⬜ pending |
| 01-01-03 | 01 | 1 | SHELL-01 | — | N/A | unit | `npx vitest run src/__tests__/mock-agents.test.ts` | ❌ W0 | ⬜ pending |
| 01-01-04 | 01 | 1 | SHELL-01 | — | N/A | unit | `npx vitest run src/__tests__/use-agent-store.test.ts` | ❌ W0 | ⬜ pending |
| 01-02-01 | 01 | 1 | SHELL-02 | — | N/A | unit | `npx vitest run src/__tests__/app-sidebar.test.tsx` | ❌ W0 | ⬜ pending |
| 01-03-01 | 01 | 2 | SHELL-03 | — | N/A | manual | Visual inspection in browser (hard refresh, no FOUC) | Manual only | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `src/__tests__/agent-grid.test.tsx` — stubs for SHELL-01 (card rendering)
- [ ] `src/__tests__/agent-card.test.tsx` — stubs for SHELL-01 (card content)
- [ ] `src/__tests__/mock-agents.test.ts` — stubs for SHELL-01 (data contract)
- [ ] `src/__tests__/use-agent-store.test.ts` — stubs for SHELL-01 (store seeding)
- [ ] `src/__tests__/app-sidebar.test.tsx` — stubs for SHELL-02 (active state)
- [ ] `vitest.config.mts` — framework config (Wave 0 creates this)
- [ ] Framework install: `npm install -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom`

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| No FOUC — dark mode on initial load | SHELL-03 | Visual flash cannot be captured by unit tests or headless runners | Hard-refresh `localhost:3000` — no white flash should appear; `<html>` must have `class="dark"` before paint |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 5s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
