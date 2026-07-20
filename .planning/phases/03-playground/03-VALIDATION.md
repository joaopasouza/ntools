---
phase: 3
slug: playground
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-07-20
---

# Phase 3 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest 4.x |
| **Config file** | `vitest.config.ts` (root) |
| **Quick run command** | `vitest run --reporter=verbose` |
| **Full suite command** | `vitest run` |
| **Estimated runtime** | ~15 seconds |

---

## Sampling Rate

- **After every task commit:** Run `vitest run --reporter=verbose`
- **After every plan wave:** Run `vitest run`
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 15 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 03-xx-01 | streaming | 1 | PLAY-01 | — | N/A | unit | `vitest run --reporter=verbose src/__tests__/use-streaming-simulation.test.ts` | ❌ W0 | ⬜ pending |
| 03-xx-02 | streaming | 1 | PLAY-02 | — | N/A | unit | `vitest run --reporter=verbose src/__tests__/use-streaming-simulation.test.ts` | ❌ W0 | ⬜ pending |
| 03-xx-03 | trace | 2 | PLAY-03 | — | N/A | unit | `vitest run --reporter=verbose src/__tests__/trace-step-card.test.tsx` | ❌ W0 | ⬜ pending |
| 03-xx-04 | streaming | 1 | PLAY-04 | — | N/A | unit | `vitest run --reporter=verbose src/__tests__/use-streaming-simulation.test.ts` | ❌ W0 | ⬜ pending |
| 03-xx-05 | metrics | 2 | PLAY-05 | — | N/A | unit | `vitest run --reporter=verbose src/__tests__/metrics-panel.test.tsx` | ❌ W0 | ⬜ pending |
| 03-xx-06 | store | 1 | PLAY-06 | — | N/A | unit | `vitest run --reporter=verbose src/__tests__/use-playground-store.test.ts` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `src/__tests__/use-streaming-simulation.test.ts` — stubs for PLAY-01, PLAY-02, PLAY-04
- [ ] `src/__tests__/trace-step-card.test.tsx` — stubs for PLAY-03
- [ ] `src/__tests__/metrics-panel.test.tsx` — stubs for PLAY-05
- [ ] `src/__tests__/use-playground-store.test.ts` — store shape, all actions (PLAY-06)

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Character-by-character streaming visible in browser | PLAY-01, PLAY-02 | Visual timing — unit tests mock timers | Open playground, send message, observe character-level reveal |
| Trace steps appear progressively during stream | PLAY-03, PLAY-04 | Progressive reveal is visual/temporal | Send message, watch trace panel populate step-by-step |
| Panel resize via drag works correctly | — | resize behavior is browser-only | Drag resizable panel handle, verify chat+trace proportions |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 15s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
