# Implementation Plan: Rectangles and a Real Clock (M1.1)

**Branch**: `001-rectangles-real-clock` (Spec Kit feature id; work is currently on `main`) | **Date**: 2026-11-18 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/001-rectangles-real-clock/spec.md`

**Mode**: Sidekick. The developer writes all feature code and tests. This plan names files, signatures, and test cases; it contains no implementation bodies.

## Summary

One hard-coded argument in a box, an 8-second countdown bar, and keys 1–9 mapped to eight fallacies plus "no fallacy." The first valid key press ends the round and is checked against a hard-coded key; otherwise the round times out. The technical point of the milestone is that the countdown is computed from elapsed time (`performance.now()` timestamps inside a `requestAnimationFrame` loop), so its length is independent of frame rate. Game logic is a pure module; a small loop module drives it and is the only writer to a Zustand store that React renders from.

## Technical Context

**Language/Version**: TypeScript ~6.0 (strict), React 19, ESM

**Primary Dependencies**: Vite 8, TanStack Router (file-based), Zustand 5, Tailwind 4, TanStack Hotkeys (`@tanstack/react-hotkeys` 0.27, beta) for key input (research R4).

**Storage**: N/A (in-memory, hard-coded data)

**Testing**: Vitest 5 + Testing Library (jsdom) with v8 coverage at 85%; Playwright (Chromium) with `page.clock` for e2e

**Target Platform**: Desktop browser with a physical keyboard

**Project Type**: Web application (React client at repo root + NestJS API in `server/`); M1.1 touches the client only

**Performance Goals**: Countdown accurate to ±100 ms of 8 s at any frame rate from 30 to 144 fps (SC-002); result shown on the next frame after the deciding event (SC-004)

**Constraints**: Only the loop's update step mutates game state (Principle VI); no network calls; no new deps

**Scale/Scope**: One screen, one argument, nine labels

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

| Principle                          | Check                                                                                                                                                                                                 | Status                         |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| I. Developer directs               | Both open decisions (fallacy list, duration) were the developer's answers. Template deletion (R6) is **proposed**, awaiting the developer's confirmation.                                             | PASS (pending R6 confirmation) |
| II. Human-authored features        | The plan gives files, signatures, and test cases only. Claude writes no feature code or tests.                                                                                                        | PASS                           |
| III. Readable, low-load code       | One purpose per module (`round.ts` logic, `loop.ts` timing, `fallacies.ts` data, components render). Strict TS, no new lint exemptions. Store, components, and routes follow the existing boundaries. | PASS                           |
| IV. 85% coverage, proof first      | Pure core and injectable scheduler make all branches unit-testable. The test list below is written before the code. Template deletion removes the current coverage failure.                           | PASS                           |
| V. Jev on the server               | No Jev, no SDK import, no network.                                                                                                                                                                    | PASS (N/A)                     |
| VI. Responsive, deterministic core | Elapsed-time countdown in a rAF loop. Input is buffered and drained in update, which is the sole state writer.                                                                                        | PASS                           |

**Post-design re-check (after Phase 1)**: still PASS. The data model and UI contract add no state writers beyond `update`, and no dependencies.

## Project Structure

### Documentation (this feature)

```text
specs/001-rectangles-real-clock/
├── plan.md              # This file
├── research.md          # Phase 0: design decisions R1–R7
├── data-model.md        # Phase 1: Label, Argument, Round, input event, config
├── quickstart.md        # Phase 1: how to validate, incl. the checkpoint
├── contracts/
│   └── ui.md            # Phase 1: screen elements, roles, keyboard behavior
├── checklists/
│   └── requirements.md  # Spec quality checklist
└── tasks.md             # Phase 2 (/speckit-tasks), not created yet
```

### Source Code (repository root)

```text
src/
├── game/                          # NEW: plain TS, no React
│   ├── config.ts                  # ROUND_DURATION_MS = 8000
│   ├── fallacies.ts                  # FallacyId type, FALLACY_OPTIONS array, fallacyForKey()
│   ├── fallacies.test.ts
│   ├── argument.ts                # the one hard-coded Argument
│   ├── round.ts                   # pure: createRound, update, (helpers)
│   ├── round.test.ts
│   ├── loop.ts                    # startLoop(): rAF driver with injectable scheduler
│   └── loop.test.ts
├── stores/
│   ├── round-store.ts             # NEW: Zustand store holding the current Round
│   ├── round-store.test.ts
│   ├── counter-store.ts           # DELETE (template, R6)
│   └── counter-store.test.ts      # DELETE
├── components/
│   ├── round/                     # NEW
│   │   ├── ArgumentBox.tsx
│   │   ├── CountdownBar.tsx
│   │   ├── FallacyOptionsList.tsx
│   │   ├── RoundResult.tsx
│   │   ├── RoundScreen.tsx        # composes the above; starts/stops the loop
│   │   └── RoundScreen.test.tsx   # (plus small tests per component as needed)
│   ├── Counter.tsx                # DELETE (template, R6)
│   └── Counter.test.tsx           # DELETE
└── routes/
    └── index.tsx                  # EDIT: render <RoundScreen /> instead of Counter

e2e/
├── round.spec.ts                  # NEW
└── home.spec.ts                   # DELETE (tested the Counter)
```

**Structure Decision**: Client-only change inside the existing web-app layout. Game logic goes in a new `src/game/` folder so it stays framework-free and testable without React, which is the "plain-TS module outside React" the build plan specifies. `server/` is untouched.

## Signatures (developer implements)

Shapes only; names are suggestions the developer may change in the build.

```ts
// src/game/config.ts
export const ROUND_DURATION_MS: number;

// src/game/fallacies.ts
export type FallacyId =
  | "ad-hominem"
  | "straw-man"
  | "false-dilemma"
  | "slippery-slope"
  | "appeal-to-authority"
  | "hasty-generalization"
  | "circular-reasoning"
  | "red-herring"
  | "none";
export interface Label {
  id: FallacyId;
  key: string;
  displayName: string;
}
export const FALLACY_OPTIONS: readonly Label[];
export function fallacyForKey(key: string): Label | undefined;

// src/game/argument.ts
export interface Argument {
  text: string;
  correctFallacy: FallacyId;
}
export const ARGUMENT: Argument;

// src/game/round.ts
export interface KeyInput {
  key: string;
  at: number;
}
export type Outcome = "correct" | "incorrect" | "timeout";
export interface Round {
  /* fields per data-model.md */
}
export function createRound(
  argument: Argument,
  now: number,
  durationMs: number,
): Round;
export function update(
  round: Round,
  now: number,
  inputs: readonly KeyInput[],
): Round;

// src/game/loop.ts
export interface FrameScheduler {
  requestFrame(cb: (now: number) => void): number;
  cancelFrame(id: number): void;
}
export function startLoop(
  onFrame: (now: number) => void,
  scheduler?: FrameScheduler,
): () => void; // returns stop

// src/stores/round-store.ts
// state: { round: Round }; action: setRound(round). Written only from the loop's update step.
```

`RoundScreen` wiring, in words: on mount, create the round and `startLoop` with a frame callback that calls `update(round, now, drainedInputs)` and writes the result to the store. Register the nine label keys with `useHotkeys` from `@tanstack/react-hotkeys` (one definition per `FALLACY_OPTIONS` entry, `requireReset: true` so a held key fires once). Each callback only pushes `{ key: label.key, at: event.timeStamp }` to a local input buffer; it never writes the store. The hook unregisters on unmount. On unmount, stop the loop. Stop the loop once the round has ended.

## Test cases to write first (proof first)

**`fallacies.test.ts`**

- Nine labels; keys `1`–`9` each used once; key 9 is `none`.
- `fallacyForKey("3")` is False dilemma; `fallacyForKey("0")`, `fallacyForKey("a")` are `undefined`.

**`round.test.ts`** (all with explicit timestamps)

- New round: `status` running, `remainingMs` = duration, `outcome` null.
- `update` at `start + 3000`, no input: `remainingMs` = 5000, still running.
- Correct key before the deadline: ended, `correct`, `chosenFallacy` set.
- Wrong key: ended, `incorrect`, `chosenFallacy` is the wrong label.
- Key 9 when the answer is `none`: `correct`. (Use a test argument whose label is `none`.)
- No input, `update` at `start + 8000`: ended, `timeout`, `remainingMs` 0, `chosenFallacy` null.
- One `update` far past the deadline (`start + 20000`, a background tab): `timeout`, `remainingMs` 0, not negative.
- Non-digit key (`"a"`, `" "`, `"0"`): ignored, still running.
- Two inputs in one update: only the first counts.
- Press with `at` ≤ deadline processed in a frame after the deadline: counts as the press, not a timeout (R3).
- Press with `at` > deadline: timeout.
- `update` on an ended round with new inputs: returned round is unchanged.
- **Frame-rate independence (SC-002/003):** drive `update` from start with steps of 6.94 ms, 16.67 ms, and 33.33 ms. In each run, the first frame where status is `ended` is within one step of 8000 ms, and all three agree within 5%.

**`loop.test.ts`** (fake scheduler that stores the callback and lets the test fire frames)

- `startLoop` requests a frame; firing it calls `onFrame` with the timestamp and requests the next.
- The returned stop function cancels the pending frame; no further `onFrame` calls.
- Default scheduler is `window.requestAnimationFrame` (spy) when none is passed.

**`round-store.test.ts`**

- Initial state holds a running round; `setRound` replaces it.

**`RoundScreen.test.tsx`** (Testing Library + `userEvent`, `vi.useFakeTimers()` or injected scheduler)

- Renders argument text, a progressbar named "Time remaining", and a list "Fallacies" with nine items.
- Pressing the correct key shows "Correct" and the answer in the `status` region.
- Pressing a wrong key shows "Incorrect", "You chose: …" and "Answer: …".
- Advancing time 8 s shows "Time's up".
- Pressing a key after the end doesn't change the result.
- Holding a key (a `keydown` with `repeat: true` after the first) doesn't produce a second input.
- Unmounting stops the loop (no frame requested after unmount).

**`e2e/round.spec.ts`** (Playwright, `page.clock.install()` before `goto`)

- Page loads with argument, bar, legend.
- Press the correct digit → "Correct".
- Reload, `page.clock.runFor(8000)` → "Time's up".
- Numpad digit (`Numpad1` etc.) works like the number row.

## Gate for "done"

Per the constitution's Definition of Done and [quickstart.md](quickstart.md): `npm run check`, `npm run check:server`, and `npm run test:e2e` all green with output shown; coverage ≥ 85% on every metric; the manual run and throttle check pass; the build plan's checkpoint (predict, then run the frame-counted version) recorded in the progress file.

## Open item for the developer

- **R6 — delete the template scaffolding** (`Counter`, `counter-store`, their tests, `e2e/home.spec.ts`)? Recommended: yes. It's replaced by the round screen and it's the cause of the current coverage failure. The alternative is to keep it and add a justified coverage exclusion.

## Complexity Tracking

No constitution violations to justify.
