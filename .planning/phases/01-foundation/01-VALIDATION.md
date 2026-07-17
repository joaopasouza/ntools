---
phase: 1
slug: foundation
status: draft
nyquist_compliant: true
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
| 01-01-T1 | 01-01 | 1 | SHELL-03 | T-01-SC | Package legitimacy verified | human | Security gate — human review | Manual | ⬜ pending |
| 01-01-T2 | 01-01 | 1 | SHELL-03 | — | N/A | unit | `npm run dev` exits 0 + `npx vitest run` exits 0 | ❌ W0 | ⬜ pending |
| 01-01-T3 | 01-01 | 1 | SHELL-03 | — | N/A | manual | Hard refresh `localhost:3000` — no FOUC, `<html class="dark">` present | Manual | ⬜ pending |
| 01-02-T1 | 01-02 | 2 | SHELL-01 | — | N/A | unit | `npx vitest run src/__tests__/mock-agents.test.ts src/__tests__/use-agent-store.test.ts` | ❌ W0 | ⬜ pending |
| 01-02-T2 | 01-02 | 2 | SHELL-01 | — | N/A | unit | `npx vitest run src/__tests__/mock-agents.test.ts` | ❌ W0 | ⬜ pending |
| 01-03-T1 | 01-03 | 2 | SHELL-02 | — | N/A | unit | `npx vitest run src/__tests__/app-sidebar.test.tsx` | ❌ W0 | ⬜ pending |
| 01-03-T2 | 01-03 | 2 | SHELL-02 | — | N/A | unit | `npx vitest run src/__tests__/app-sidebar.test.tsx` | ❌ W0 | ⬜ pending |
| 01-04-T1 | 01-04 | 3 | SHELL-01 | — | N/A | unit | `npx vitest run src/__tests__/agent-grid.test.tsx src/__tests__/agent-card.test.tsx` | ❌ W0 | ⬜ pending |
| 01-04-T2 | 01-04 | 3 | SHELL-01 | — | N/A | unit | `npx vitest run src/__tests__/agent-grid.test.tsx` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

Tests are created inline by TDD tasks in Plans 01-02, 01-03, 01-04 — no separate Wave 0 plan is needed. The test files below are created as part of plan execution:

- [ ] `src/__tests__/mock-agents.test.ts` — created in Plan 01-02 T1 (SHELL-01 data contract)
- [ ] `src/__tests__/use-agent-store.test.ts` — created in Plan 01-02 T2 (SHELL-01 store seeding)
- [ ] `src/__tests__/app-sidebar.test.tsx` — created in Plan 01-03 T1 (SHELL-02 active state)
- [ ] `src/__tests__/agent-grid.test.tsx` — created in Plan 01-04 T1 (SHELL-01 card rendering)
- [ ] `src/__tests__/agent-card.test.tsx` — created in Plan 01-04 T1 (SHELL-01 card content)
- [ ] `vitest.config.mts` — created in Plan 01-01 T2 (scaffold task)
- [ ] Framework install: `npm install -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom` (Plan 01-01 T2)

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
