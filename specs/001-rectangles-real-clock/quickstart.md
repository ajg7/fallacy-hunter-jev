# Quickstart: Validating M1.1

How to prove the milestone works. Contracts: [contracts/ui.md](contracts/ui.md). Entities and transitions: [data-model.md](data-model.md).

## Prerequisites

- `npm install` done at the repo root.
- Playwright's browser installed once: `npx playwright install chromium`.
- No server or Jev key needed. M1.1 makes no network calls.

## 1. Automated gate

```bash
npm run check        # typecheck, ESLint, Prettier, Vitest + coverage (85% on every metric)
npm run check:server # unchanged by M1.1, but the DoD requires it green
npm run test:e2e     # round flow in a real browser with a faked clock
```

Expected: all three exit 0, and the coverage table shows no metric under 85%.

Run single pieces while building:

```bash
npx vitest run src/game/round.test.ts
npx playwright test e2e/round.spec.ts
```

## 2. Manual run

```bash
npm run dev   # open the printed URL
```

| Do                                   | Expect                                                                       |
| ------------------------------------ | ---------------------------------------------------------------------------- |
| Load the page                        | Argument in a box, full bar, legend 1–9. The bar starts draining immediately |
| Press the correct key                | Bar stops. "Correct" and the answer are shown                                |
| Reload, press a wrong key            | "Incorrect", what you chose, and the answer                                  |
| Reload, press nothing                | Bar empties in about 8 s. "Time's up" and the answer                         |
| Reload, press `a`, Space, `0`        | Nothing happens. The bar keeps draining                                      |
| After any ending, press more numbers | The result doesn't change                                                    |
| Reload, switch tabs for 10 s, return | "Time's up". Real time passed while you were away                            |
| Numpad digit (Num Lock on)           | Same as the number-row digit                                                 |

## 3. Throttle check (SC-002, SC-003)

1. DevTools → Performance → CPU: 6× slowdown (or 20×). Reload, press nothing, and time the round with a stopwatch, or read `performance.now()` deltas logged at start and end.
2. Repeat without throttling.
3. Expected: both runs are about 8 s, within 5% of each other.

## 4. The plan's checkpoint (predict, then run)

This is the developer's exercise from `docs/build-plan.md` M1.1, done on a throwaway change, not shipped:

1. Temporarily make the countdown subtract a fixed amount per frame, sized so the round is 8 s at 60 Hz.
2. **Write down predictions first:** the round length at 60 Hz, at your monitor's real refresh rate, and when capped or throttled to 30 fps.
3. Run each and record the actual lengths next to the predictions.
4. Revert to the elapsed-time version and re-run step 3 to confirm it's back to about 8 s.

Record the predictions and results in `.claude/build-progress/fallacy-hunter.md`.
