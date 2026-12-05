# Fallacy Hunter — Progress

**Plan:** docs/build-plan.md
**Last touched:** 2026-11-28

## Phase 1 — One Argument, One Verdict [in progress]

- [x] 1.1 Rectangles and a real clock — sidekick (T001–T013, T016–T023, T026–T030); autopilot for T014/T024 (`RoundPage.test.tsx`), T015/T025 (`e2e/round.spec.ts`), and the coverage excludes. Gates green 2026-11-27: check 58 tests, 100% coverage; check:server 0; e2e 4/4. T032 checkpoint and T035 done 2026-12-05.
  - **T031 throttle check (2026-11-28), passed.** Headless Chromium via Playwright, CDP `Emulation.setCPUThrottlingRate`, no input, time measured from the argument rendering to "Time's up" in the status region (performance.now). Target 8000 ms.

    | Build   | Throttle | Measured fps | Round length | vs 8000 ms |
    | ------- | -------- | ------------ | ------------ | ---------- |
    | preview | none     | 60           | 8007 ms      | +7         |
    | preview | 4×       | 58           | 8001 ms      | +1         |
    | preview | 6×       | 53           | 8074 ms      | +74        |
    | preview | 20×      | 5            | 8001 ms      | +1         |
    | dev     | none     | 58           | 8006 ms      | +6         |
    | dev     | 4×       | 36           | 7999 ms      | -1         |
    | dev     | 6×       | 13           | 7954 ms      | -46        |
    | dev     | 20×      | 2            | 10675 ms     | +2675      |

    SC-002 (±100 ms, normal and ≥30 fps): met in every run at or above 30 fps. SC-003 (<5% = 400 ms between normal and throttled): worst in-spec gap 74 ms (0.9%). The dev 20× run is far outside the spec's 30 fps case: frames there were up to 7.5 s apart, so "Time's up" can only paint on the first frame after the deadline. That's expected for an elapsed-time loop; the clock itself didn't drift.

  - **T033 manual run (2026-11-28), passed 8/8.** Driven with Playwright against `npm run dev`.
    1. Load: argument "Your argument's wrong because you are stupid!", bar max 8000 and draining (7974 → 7457 over 500 ms), legend 1–9, status empty. Pass.
    2. Correct key `1`: "Correct", "You chose: Ad hominem", "Answer: Ad hominem". Bar froze (7633 at +100 ms and +1100 ms). Pass.
    3. Wrong key `2`: "Incorrect", "You chose: Straw man", "Answer: Ad hominem". Bar froze. Pass.
    4. No input: "Time's up" + answer after 8146 ms wall time (includes load), bar 0. Pass.
    5. `a`, Space, `0`: status stays empty, bar keeps draining (7444 → 6928). Pass.
    6. More digits after Correct, Incorrect and Time's up: result text unchanged each time. Pass.
    7. Tab away 10 s (page frozen via CDP `Page.setWebLifecycleState` with another tab in front): on return, "Time's up", bar 0. Pass.
    8. Numpad `1` with Num Lock on (CDP key event `key: "1"`, `code: "Numpad1"`, location 3): "Correct", same as the number row. Pass.
  - **M1.1 checkpoint (T032), done 2026-12-05.** Run by Claude at the developer's request: headless Chromium, `npm run dev`, throwaway fixed step `round.remainingMs - 8000 / 480` in `updateRound` (timeout keyed to `remainingMs <= 0`), reverted afterward. Predictions were written before the first run. Headless Chromium locks rAF at 60 Hz, so 144 and 30 were simulated with a timer shim, which on Windows undershot its nominal rates.

    | Frame rate               | Predicted | Actual (fps measured) | Frames |
    | ------------------------ | --------- | --------------------- | ------ |
    | 60 Hz (native)           | 8.0 s     | 8.17 s (58.8 fps)     | 480    |
    | 144 Hz target (shim)     | 3.3 s     | 4.44 s (108.4 fps)    | 481    |
    | 30 fps target (shim)     | 16 s      | 18.03 s (26.7 fps)    | 481    |
    | After revert, native     | 8.0 s     | 7.96 s (58.3 fps)     | 464    |
    | After revert, 144 target | 8.0 s     | 7.96 s (139.8 fps)    | 1112   |
    | After revert, 30 target  | 8.0 s     | 7.99 s (27.7 fps)     | 221    |

    The model held: a fixed step takes exactly 480 frames at any rate, so length = 480 / actual fps (4.44 s at 108 fps, 18.0 s at 26.7 fps). My absolute predictions for 144 and 30 missed only because the shim didn't reach those rates, not because the model was wrong. After the revert the round is about 8 s at every rate (within 45 ms), with frame counts from 221 to 1112.

- [x] 1.1 done (T035).

- [ ] 1.2 The Judge speaks (and the round stalls)

## Scaffolding written by Claude

- Spec Kit v1.4.2 init (`.specify/`, `.claude/skills/speckit-*`) — tooling, phase 1
- Coverage gate: `@vitest/coverage-v8`, 85% thresholds in `vite.config.ts` + `server/vitest.config.ts`, `check` scripts run coverage, `.prettierignore` skips Spec Kit files — tooling, phase 1

- `@tanstack/react-hotkeys@^0.27.5` (beta) installed, user's request — tooling, phase 1
- `vite.config.ts` coverage excludes `src/lib/api-client.ts`, `src/lib/query-client.ts`, `src/routes/**` (logic-free; routes covered by e2e) — M1.1 autopilot
- `src/components/round/RoundPage.test.tsx`, `e2e/round.spec.ts` — M1.1 autopilot, user's choice

## Findings

- `requireReset: true` is not observable in the UI: the first digit ends the round, and `updateRound` ignores input on ended rounds. Removing it still passes every test. The held-key test checks the observable contract instead.
- Playwright's `Numpad1` sends `key: "End"` (NumLock off). The numpad e2e test dispatches the NumLock-on shape (`key: "1"`, `code: "Numpad1"`).

## Deviations from the plan

- M1.1 key input moves from a hand-written `keydown` listener to TanStack Hotkeys (user's choice, 2026-11-27). Amended: build-plan architecture table, research R2/R4, plan.md wiring and RoundPage test cases, data-model Input event, tasks T014/T021, constitution stack list, CLAUDE.md. Existing tests unchanged (pure modules).

- Renames (user's choice, 2026-11-28): the round screen component and its test were renamed to `RoundPage` (`src/components/round/RoundPage.tsx`, `RoundPage.test.tsx`); the stashed client `JudgeService.tsx` becomes `JudgeVerdictPanel` on pop, so it no longer collides with the Nest `JudgeService`.

- Specs move from `docs/specs/M<x.y>.md` to Spec Kit's `specs/NNN-<name>/` (user's choice, 2026-11-18). Progress table and ai-dev-practices §3 amended.

## Carryover

- Constitution v1.1.0 written (uncommitted). Client gate now green (template deleted, coverage 100%).
- M1.2 work done early (Jev endpoint `POST /api/judge/fallacy`, `useJudgeFallacy`, client `JudgeService` component) is parked in `git stash` as "M1.2 judge WIP" (2026-11-27). Restore with `git stash pop` when M1.2 starts; on pop, rename `src/components/round/JudgeService.tsx` to `JudgeVerdictPanel.tsx` (component `JudgeVerdictPanel`) and re-add `<JudgeVerdictPanel round={round} />` to `RoundPage`.
