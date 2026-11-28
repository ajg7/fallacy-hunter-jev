# Research: Rectangles and a Real Clock (M1.1)

No open questions in the Technical Context. Each entry records a design decision and what was rejected.

## R1. How the countdown measures time

- **Decision**: The round stores its `startedAt` timestamp and `durationMs`. Time remaining is computed each update as `durationMs - (now - startedAt)`, clamped at 0. `now` comes from `performance.now()` (and the rAF callback's timestamp, which uses the same clock).
- **Rationale**: Deriving remaining time from two timestamps means frame rate cannot affect it. Even a long gap between frames (a background tab) produces the right answer on the next frame (spec US3 scenario 3). It is also trivially testable: pass in numbers.
- **Alternatives considered**:
  - Subtract a fixed amount per frame. This is the milestone's deliberate wall (the checkpoint). Rejected for the shipped version.
  - Accumulate `delta` each frame (`remaining -= now - lastFrame`). It's correct too, but it adds state (`lastFrame`) and can drift if a frame is skipped or clamped. Start-plus-duration is simpler.
  - `Date.now()`. It's not monotonic: system clock changes can make it jump. `performance.now()` is.
  - `setInterval`/`setTimeout`. They're throttled in background tabs and not synced to painting. The plan names rAF.

## R2. Where the loop lives and who mutates state

- **Decision**: A plain-TS loop module (`src/game/loop.ts`) runs `requestAnimationFrame`. Each frame it calls one `update(now)` step. Key presses don't change state directly. The hotkey callbacks (research R4) push `{ key, at: event.timeStamp }` onto an input buffer, and `update` drains it. `update` is the only code that writes the round into the Zustand store. React only reads the store.
- **Rationale**: Constitution VI says "only the update step mutates game state." Buffering input now means M2's event queue for verdicts slots in beside it, not as a rewrite.
- **Alternatives considered**: Updating the store inside the React keydown handler is simpler today, but it breaks Principle VI and sets up the exact M2.1 bug the plan wants learned later, in that milestone, on purpose.

## R3. Key press at the deadline (spec edge case)

- **Decision**: Each buffered press carries `event.timeStamp`, which uses the same clock as `performance.now()`. In `update`, a press counts if `at <= startedAt + durationMs`, even if the frame that processes it runs after the deadline. Inputs are drained before the timeout check.
- **Rationale**: The player's press is judged by when they pressed, not when the next frame happened. This makes the outcome independent of frame rate too, which is the whole milestone.
- **Alternatives considered**: "Whichever is processed first wins" (the spec's fallback wording). It's frame-rate dependent at the boundary. Recording press time is the stricter version of the same rule and still yields exactly one outcome.

## R4. Reading keys 1–9 from both the number row and the numpad

- **Decision**: Register keys `1`–`9` with TanStack Hotkeys (`useHotkeys` from `@tanstack/react-hotkeys`), one definition per `FALLACY_OPTIONS` entry, with `requireReset: true`. The callback receives the native `KeyboardEvent`, so the buffered input is `{ key: label.key, at: event.timeStamp }`.
- **Rationale**: The hotkey `"1"` matches both Digit1 and Numpad1 (Num Lock on), and `requireReset` fires once per press, so held keys don't repeat. Both were verified in jsdom (`fireEvent` and `userEvent.keyboard`) on 2026-11-27. Registration and cleanup come from the hook, so `RoundScreen` has no listener bookkeeping. `update` still drops non-label keys, so `round.ts` stays correct for any `KeyInput`.
- **Risk**: the library is beta (0.x); `package.json` constrains it to `^0.27.5`, which for 0.x allows only 0.27 patches. If it breaks, the fallback is a plain `keydown` listener that checks `event.key` and `event.repeat`.
- **Alternatives considered**: A hand-written `keydown` listener (the previous decision: `event.key` plus an `event.repeat` check), `event.code` (doubles the mapping), and the deprecated `keyCode`.

## R5. Testing time without waiting real seconds

- **Decision**:
  - **Unit** (Vitest): `round.ts` is pure (`now` is a parameter), so tests pass explicit timestamps. SC-002 and SC-003 are proven by driving `update` with simulated frame intervals (about 7 ms for 144 Hz, 16.7 ms for 60 Hz, 33.3 ms for 30 fps, plus one 2000 ms gap) and asserting that the round ends at the same time each way.
  - **Loop** (Vitest): `startLoop` accepts an injectable scheduler (`requestFrame`/`cancelFrame`), so tests step frames by hand. `vi.useFakeTimers()` also fakes `requestAnimationFrame` and `performance` in jsdom, so it's a workable alternative.
  - **E2E** (Playwright): `page.clock.install()` fakes `performance.now` and `requestAnimationFrame`, so `page.clock.runFor(8000)` drives a full timeout in milliseconds of real time.
- **Rationale**: Principle IV wants acceptance criteria as tests and 85% coverage. Real-time waits make tests slow and flaky.
- **Alternatives considered**: Real 8 s waits in e2e (slow, flaky), and CDP CPU throttling in Playwright (Chromium-only and noisy). Throttling stays in the manual checkpoint, where it belongs.

## R6. The template scaffolding

- **Decision (proposed; the developer confirms)**: M1.1 replaces the home route's content, so `Counter`, `counter-store`, their tests, and `e2e/home.spec.ts` are deleted in this milestone, and `e2e/round.spec.ts` replaces the home e2e test.
- **Rationale**: CLAUDE.md calls them template scaffolding. Removing them clears the coverage failure the progress file lists as carryover, without a new coverage exclusion.
- **Alternatives considered**: Keeping them and excluding them from coverage. That keeps dead code and adds an exclusion that has to be justified.

## R7. Rendering

- **Decision**: Plain React components styled with Tailwind divs: a bordered box for the argument, and a bar whose width is `remaining / duration` as a percentage. No canvas.
- **Rationale**: The spec allows placeholders (FR-011). DOM elements are queryable by Testing Library and Playwright, which canvas is not.
- **Alternatives considered**: Canvas, which the plan allows ("React (or a canvas)"). Defer until art arrives in M3.1, if ever.
