---
description: "Task list for M1.1 Rectangles and a Real Clock"
---

# Tasks: Rectangles and a Real Clock (M1.1)

**Input**: Design documents from `/specs/001-rectangles-real-clock/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/ui.md, quickstart.md

**Tests**: Included. Constitution Principle IV requires tests that encode acceptance criteria, written first and seen to fail. The test cases are listed in plan.md under "Test cases to write first."

**Who does what**: Sidekick mode. The developer writes every feature and test task. Claude reviews and runs the gates (Principle II).

**Organization**: Tasks are grouped by user story so each story can be built and tested on its own.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: The user story the task belongs to (US1, US2, US3)

## Path Conventions

Web app. The React client is at the repo root (`src/`, `e2e/`). `server/` is not touched in M1.1.

---

## Phase 1: Setup

**Purpose**: Clear the template so the new screen and coverage start clean.

- [x] T001 **Developer decision (research R6)**: confirm deleting the template scaffolding. If confirmed, delete `src/components/Counter.tsx`, `src/components/Counter.test.tsx`, `src/stores/counter-store.ts`, `src/stores/counter-store.test.ts`, and `e2e/home.spec.ts`. If not, add each to `coverage.exclude` in `vite.config.ts` with a justifying comment.
- [x] T002 Replace the `Counter` usage in `src/routes/index.tsx` with a temporary placeholder heading so `npm run check` compiles after T001. US1 replaces it with `RoundScreen`.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Data, the round's shape, and the loop. Every story depends on these.

**⚠️ CRITICAL**: No user story work can start until this phase is complete.

### Tests first (write, run, see them fail)

- [x] T003 [P] Write `src/game/fallacies.test.ts`: nine labels; keys `1`–`9` each used once; key 9 is `none`; `fallacyForKey("3")` is False dilemma; `fallacyForKey("0")` and `fallacyForKey("a")` are `undefined`. Checks the rules on data-model.md `Label.id`, `Label.key`, `Label.displayName`.
- [x] T004 [P] Write `src/game/loop.test.ts` with a fake `FrameScheduler`: firing a frame calls `onFrame(now)` and requests the next frame; the stop function cancels the pending frame and no more `onFrame` calls happen; with no scheduler passed, it uses `window.requestAnimationFrame` (spy).
- [x] T005 [P] Write the `createRound` cases in `src/game/round.test.ts`: a new round is `running`, `remainingMs` equals the duration, `outcome` and `chosenFallacy` are `null`.
- [x] T006 [P] Write `src/stores/round-store.test.ts`: the initial state holds a round; `setRound` replaces it.

### Implementation

- [x] T007 [P] Create `src/game/config.ts` exporting `ROUND_DURATION_MS` (data-model.md Config `ROUND_DURATION_MS`).
- [x] T008 [P] Create `src/game/fallacies.ts`: the `FallacyId` union, the `Label` interface, `FALLACY_OPTIONS` in key order, and `fallacyForKey(key)` (data-model.md `Label.id`, `Label.key`, `Label.displayName`). Makes T003 pass.
- [x] T009 [P] Create `src/game/argument.ts`: the `Argument` interface and one hard-coded `ARGUMENT`. The developer writes the text and picks its label (data-model.md `Argument.text`, `Argument.correctFallacy`).
- [x] T010 Create `src/game/round.ts`: `KeyInput`, `Outcome`, and the `Round` type with `createRound(argument, now, durationMs)` (data-model.md `Round.argument`, `Round.startedAt`, `Round.durationMs`, `Round.remainingMs`, `Round.status`, `Round.outcome`, `Round.chosenFallacy`; `KeyInput` is the data-model.md Input event `key`, `at`). Stub `update` to return the round unchanged. Makes T005 pass. Depends on T007–T009.
- [x] T011 [P] Create `src/game/loop.ts`: the `FrameScheduler` interface and `startLoop(onFrame, scheduler?)` returning a stop function (research R1, R2). Makes T004 pass.
- [x] T012 Create `src/stores/round-store.ts`: a Zustand store with `round` and `setRound`, initialized with `createRound(ARGUMENT, performance.now(), ROUND_DURATION_MS)`. Makes T006 pass. Depends on T010.

**Checkpoint**: `npx vitest run src/game src/stores` passes. Nothing is on screen yet.

---

## Phase 3: User Story 1 - Label one argument before time runs out (Priority: P1) 🎯 MVP

**Goal**: Argument, bar and legend on screen. The first 1–9 press ends the round and shows Correct or Incorrect plus the answer.

**Independent Test**: Load `/`, press the correct digit, and see "Correct". Reload, press a wrong digit, and see "Incorrect", your choice, and the answer.

### Tests first

- [x] T013 [P] [US1] Add press cases to `src/game/round.test.ts`: correct key → `ended`/`correct` with `chosenFallacy` set; wrong key → `incorrect` with the wrong label; key 9 on a test argument whose label is `none` → `correct`; non-digit keys (`"a"`, `" "`, `"0"`) are ignored and the round stays `running`; two inputs in one update → only the first counts; `update` at `start + 3000` with no input → `remainingMs` 5000.
- [x] T014 [P] [US1] Write `src/components/round/RoundScreen.test.tsx`: renders the argument (`getByTestId("argument")`), a progressbar named "Time remaining", and a list named "Fallacies" with nine items in key order; pressing the correct key shows "Correct" and "Answer: …" in `role="status"`; a wrong key shows "Incorrect", "You chose: …" and "Answer: …"; a held key (second `keydown` with `repeat: true`) adds no input. Press keys with `userEvent.keyboard` or `fireEvent.keyDown(document, …)`. Both reach TanStack Hotkeys in jsdom. Per contracts/ui.md.
- [x] T015 [P] [US1] Write `e2e/round.spec.ts` (with `page.clock.install()` before `goto`): the page shows argument, bar and legend; pressing the correct digit → "Correct"; `Numpad` digit works like the number row.

### Implementation

- [x] T016 [US1] Implement input handling in `update` in `src/game/round.ts`: refresh `remainingMs` from `now`, then take the first input whose `key` maps via `fallacyForKey`, and end the round as correct or incorrect against `argument.correctFallacy` (data-model.md `Round.status`, `Round.outcome`, `Round.chosenFallacy`, `Round.remainingMs`; Input event `key`). Makes T013 pass.
- [x] T017 [P] [US1] Create `src/components/round/ArgumentBox.tsx`: the bordered box with `data-testid="argument"` (contracts/ui.md "Argument box").
- [x] T018 [P] [US1] Create `src/components/round/FallacyOptionsList.tsx`: an `aria-label="Fallacies"` list rendered from `FALLACY_OPTIONS` (contracts/ui.md "Key legend").
- [x] T019 [P] [US1] Create `src/components/round/CountdownBar.tsx`: a `role="progressbar"` named "Time remaining" with `aria-valuemin`, `aria-valuemax`, `aria-valuenow` and a width of remaining / duration (contracts/ui.md "Countdown bar"; data-model.md `Round.remainingMs`, `Round.durationMs`).
- [x] T020 [P] [US1] Create `src/components/round/RoundResult.tsx`: a `role="status"` region, empty while running; when ended, it shows the outcome text, "You chose: …" when there is a `chosenFallacy`, and "Answer: …" (contracts/ui.md "Result").
- [x] T021 [US1] Create `src/components/round/RoundScreen.tsx`: compose T017–T020 from the store. On mount, reset the store's round and `startLoop` with a frame callback that drains the buffer into `update` and writes the result with `setRound`. Register keys `1`–`9` with `useHotkeys` from `@tanstack/react-hotkeys` (`requireReset: true`); each callback only buffers `{ key: label.key, at: event.timeStamp }` (research R4). Stop the loop when the round ends. On unmount, stop the loop (the hook unregisters itself). Depends on T011, T012, T016–T020. Makes T014 pass.
- [x] T022 [US1] Render `<RoundScreen />` in `src/routes/index.tsx` in place of the T002 placeholder. Makes T015 pass.

**Checkpoint**: US1 works in `npm run dev` and its tests pass. The bar drains, but nothing happens yet when it empties.

---

## Phase 4: User Story 2 - The countdown runs out (Priority: P1)

**Goal**: With no press, the round ends at 8 s as "Time's up" and shows the answer. Presses after the end do nothing.

**Independent Test**: Load `/`, press nothing, and after 8 s see "Time's up" and the answer. Press digits afterward and confirm the result doesn't change.

### Tests first

- [x] T023 [P] [US2] Add timeout cases to `src/game/round.test.ts`: no input, `update` at `start + 8000` → `ended`/`timeout`, `remainingMs` 0, `chosenFallacy` `null`; a single `update` at `start + 20000` → `timeout` and `remainingMs` 0, not negative; `update` on an ended round with new inputs returns an unchanged round.
- [x] T024 [P] [US2] Add to `src/components/round/RoundScreen.test.tsx`: advancing time 8 s shows "Time's up" and "Answer: …"; pressing a digit after the end leaves the result unchanged; after unmount, no frame is requested.
- [x] T025 [P] [US2] Add to `e2e/round.spec.ts`: `page.clock.runFor(8000)` → "Time's up"; a later digit press doesn't change it.

### Implementation

- [x] T026 [US2] Extend `update` in `src/game/round.ts`: return ended rounds unchanged; when `now >= startedAt + durationMs` and no input won, end as `timeout` with `remainingMs` clamped to 0 (data-model.md `Round.remainingMs`, `Round.status`, `Round.outcome`). Makes T023 pass.
- [x] T027 [US2] Make sure `RoundResult` renders the "Time's up" outcome without a "You chose" line in `src/components/round/RoundResult.tsx`. Makes T024 and T025 pass.

**Checkpoint**: US1 and US2 both pass. Every round now ends exactly once.

---

## Phase 5: User Story 3 - The round lasts the same on any machine (Priority: P2)

**Goal**: The round's length doesn't depend on frame rate, and a press made before the deadline counts even if it is handled after it.

**Independent Test**: The frame-rate unit test passes, and the manual throttle check in quickstart.md §3 gives about 8 s throttled and unthrottled.

### Tests first

- [x] T028 [P] [US3] Add a frame-rate independence test to `src/game/round.test.ts`: drive `update` from the start with steps of 6.94 ms, 16.67 ms and 33.33 ms. In each run, the first `ended` frame is within one step of 8000 ms, and all three runs agree within 5% (SC-002, SC-003).
- [x] T029 [P] [US3] Add deadline-boundary tests to `src/game/round.test.ts` (research R3): a press with `at` ≤ deadline, handled in a frame after the deadline, counts as the press; a press with `at` > deadline → `timeout` (data-model.md Input event `at`).

### Implementation

- [x] T030 [US3] Adjust `update` in `src/game/round.ts` so presses are judged by `at` against `startedAt + durationMs` and inputs are drained before the timeout check. Make no changes if T028 and T029 already pass. Seeing them pass without a change is the proof that the earlier design was frame-rate independent.
- [ ] T031 [US3] Run the manual throttle check (quickstart.md §3) and record both round lengths in `.claude/build-progress/fallacy-hunter.md`.

**Checkpoint**: All three stories pass.

---

## Phase 6: Polish & the Milestone Checkpoint

- [ ] T032 **Plan checkpoint (predict, then run)**, per quickstart.md §4 and build-plan M1.1: on a throwaway change, make the countdown tick a fixed amount per frame; write predictions for 60 Hz, your monitor's rate, and 30 fps in `.claude/build-progress/fallacy-hunter.md`; run each; record the actual results; revert.
- [ ] T033 Do the quickstart.md §2 manual run (every row) in `npm run dev`.
- [x] T034 Run the gate: `npm run check`, `npm run check:server`, `npm run test:e2e`. All must exit 0 and coverage must be ≥ 85% on every metric. Claude reviews the code (Principle II) and the output is shown.
- [ ] T035 [P] Update `CLAUDE.md` (drop the "template scaffolding" line if T001 deleted it) and mark M1.1 done in the `docs/build-plan.md` progress table and `.claude/build-progress/fallacy-hunter.md`.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: none. T001 needs the developer's decision.
- **Foundational (Phase 2)**: after Setup. Blocks every story.
- **US1 (Phase 3)**: after Foundational.
- **US2 (Phase 4)**: after Foundational. Its screen and e2e tests reuse `RoundScreen` from US1 (T021), so in practice it comes after US1. Its `round.ts` work (T023, T026) does not need US1.
- **US3 (Phase 5)**: after US1 and US2, because it tests the press and timeout paths together.
- **Polish (Phase 6)**: after all stories.

### Within Each Story

- Write tests, run them, and see them fail before implementing (Principle IV).
- `round.ts` logic before components. Components before `RoundScreen`. `RoundScreen` before the route.

### Parallel Opportunities

- Phase 2: the tests T003–T006 together, then T007, T008, T009 and T011 together.
- US1: the tests T013–T015 together; the components T017–T020 together.
- US2: the tests T023–T025 together.
- US3: T028 and T029 together.

---

## Parallel Example: User Story 1

```text
# Tests first, together:
T013 press cases in src/game/round.test.ts
T014 src/components/round/RoundScreen.test.tsx
T015 e2e/round.spec.ts

# Then the four presentational components, together:
T017 ArgumentBox.tsx   T018 FallacyOptionsList.tsx   T019 CountdownBar.tsx   T020 RoundResult.tsx
```

---

## Implementation Strategy

### MVP first (US1)

1. Phase 1 → Phase 2.
2. Phase 3 (US1). Stop and check: press a key, see the result.

### Incremental

1. Add US2 → the round always ends.
2. Add US3 → proof of frame-rate independence.
3. Phase 6 → the checkpoint and the gate. M1.1 is done only when T034's output is shown.

---

## Notes

- `round.ts` stays pure (`now` is a parameter). That is what makes T028 possible without a browser.
- Only the loop's frame callback calls `setRound` (Principle VI). If a test or component writes to the store any other way, that is a review finding.
- Commit when the developer chooses (Principle I).
