# Fallacy Hunter — Progress

**Plan:** docs/build-plan.md
**Last touched:** 2026-11-27

## Phase 1 — One Argument, One Verdict [in progress]

- [>] 1.1 Rectangles and a real clock — sidekick (T001–T013, T016–T023, T026–T030); autopilot for T014/T024 (`RoundScreen.test.tsx`), T015/T025 (`e2e/round.spec.ts`), and the coverage excludes. Gates green 2026-11-27: check 58 tests, 100% coverage; check:server 0; e2e 4/4. **Open:** T031 throttle check, T032 plan checkpoint (predict, then run), T033 manual run, T035 docs. Checkpoint not yet done.
- [ ] 1.2 The Judge speaks (and the round stalls)

## Scaffolding written by Claude

- Spec Kit v1.4.2 init (`.specify/`, `.claude/skills/speckit-*`) — tooling, phase 1
- Coverage gate: `@vitest/coverage-v8`, 85% thresholds in `vite.config.ts` + `server/vitest.config.ts`, `check` scripts run coverage, `.prettierignore` skips Spec Kit files — tooling, phase 1

- `@tanstack/react-hotkeys@^0.27.5` (beta) installed, user's request — tooling, phase 1
- `vite.config.ts` coverage excludes `src/lib/api-client.ts`, `src/lib/query-client.ts`, `src/routes/**` (logic-free; routes covered by e2e) — M1.1 autopilot
- `src/components/round/RoundScreen.test.tsx`, `e2e/round.spec.ts` — M1.1 autopilot, user's choice

## Findings

- `requireReset: true` is not observable in the UI: the first digit ends the round, and `updateRound` ignores input on ended rounds. Removing it still passes every test. The held-key test checks the observable contract instead.
- Playwright's `Numpad1` sends `key: "End"` (NumLock off). The numpad e2e test dispatches the NumLock-on shape (`key: "1"`, `code: "Numpad1"`).

## Deviations from the plan

- M1.1 key input moves from a hand-written `keydown` listener to TanStack Hotkeys (user's choice, 2026-11-27). Amended: build-plan architecture table, research R2/R4, plan.md wiring and RoundScreen test cases, data-model Input event, tasks T014/T021, constitution stack list, CLAUDE.md. Existing tests unchanged (pure modules).

- Specs move from `docs/specs/M<x.y>.md` to Spec Kit's `specs/NNN-<name>/` (user's choice, 2026-11-18). Progress table and ai-dev-practices §3 amended.

## Carryover

- Constitution v1.1.0 written (uncommitted). Client gate now green (template deleted, coverage 100%).
- M1.2 work done early (Jev endpoint `POST /api/judge/fallacy`, `useJudgeFallacy`, `JudgeService`) is parked in `git stash` as "M1.2 judge WIP" (2026-11-27). Restore with `git stash pop` when M1.2 starts; re-add `<JudgeService round={round} />` to `RoundScreen`.
