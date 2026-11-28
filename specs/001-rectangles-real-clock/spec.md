# Feature Specification: Rectangles and a Real Clock (M1.1)

**Feature Branch**: `001-rectangles-real-clock`

**Created**: 2026-11-18

**Status**: Draft

**Input**: User description: "Milestone 1.1 from docs/build-plan.md: One argument wrapped in a box, a countdown bar, and keys 1–9 mapped to eight fallacies plus "no fallacy." The answer is checked against a hard-coded key. The countdown runs on elapsed time."

## Clarifications

### Session 2026-11-18

- Q: Which eight fallacies, in which key order? → A: 1 Ad hominem, 2 Straw man, 3 False dilemma, 4 Slippery slope, 5 Appeal to authority, 6 Hasty generalization, 7 Circular reasoning, 8 Red herring, 9 No fallacy.
- Q: How long is the default countdown for one argument? → A: 8 seconds (one config value; tuned from replay data in M5.3).

## User Scenarios & Testing _(mandatory)_

### User Story 1 - Label one argument before time runs out (Priority: P1)

The player opens the game and sees one short argument in a box, a countdown bar, and a legend that maps keys 1–9 to eight fallacies plus "no fallacy." The bar drains as time passes. The player presses a number key to label the argument, and the game immediately shows whether that label matches the answer key, along with the correct answer.

**Why this priority**: This is the whole milestone. It is the smallest playable loop (read, decide, press, see the result) that every later phase builds on.

**Independent Test**: Load the game, press the key for the correct fallacy before the bar empties, and see "correct" plus the right answer. Reload, press a wrong key, and see "incorrect" plus the right answer.

**Acceptance Scenarios**:

1. **Given** the round has started, **When** the player looks at the screen, **Then** they see the argument text inside a box, a full countdown bar, and a legend listing keys 1–9 with their labels (8 fallacies + "no fallacy").
2. **Given** the round is running, **When** the player presses the key matching the answer key, **Then** the countdown stops and the game shows "correct" and names the correct label.
3. **Given** the round is running, **When** the player presses any other key from 1–9, **Then** the countdown stops and the game shows "incorrect," the label the player chose, and the correct label.
4. **Given** the argument's correct answer is "no fallacy," **When** the player presses the "no fallacy" key, **Then** it is judged correct like any other label.

---

### User Story 2 - The countdown runs out (Priority: P1)

If the player doesn't answer in time, the bar reaches empty, the round ends as "time's up," and the correct answer is shown.

**Why this priority**: Without a timeout, the countdown is decoration. It is required for the round to always end.

**Independent Test**: Load the game, press nothing, and confirm the round ends as "time's up" at the configured duration and shows the correct answer.

**Acceptance Scenarios**:

1. **Given** the round is running and no key has been pressed, **When** the configured round duration has elapsed, **Then** the bar is empty, the round ends as "time's up," and the correct label is shown.
2. **Given** the round has ended (answered or timed out), **When** the player presses any of keys 1–9, **Then** nothing changes: the first outcome stands.

---

### User Story 3 - The round lasts the same on any machine (Priority: P2)

The countdown takes the same real-world time whether the display runs at 60, 120, or 144 Hz, or the machine is throttled to a low frame rate.

**Why this priority**: This is the milestone's concept (decoupling game time from frame rate). Stories 1 and 2 can look right on one machine while this is still broken, so it gets its own check.

**Independent Test**: Time the round with no input at normal speed and again under heavy CPU throttling or a capped frame rate. Both runs end within the tolerance in SC-002.

**Acceptance Scenarios**:

1. **Given** the display refreshes at a higher rate than usual, **When** the round runs with no input, **Then** it ends after the configured duration, not sooner.
2. **Given** the screen updates at a reduced frame rate (for example, 30 per second), **When** the round runs with no input, **Then** it ends after the configured duration, not later.
3. **Given** a long gap between screen updates (for example, the tab was briefly in the background), **When** updates resume, **Then** the remaining time reflects the real time that passed.

---

### Edge Cases

- A key outside 1–9 (letters, 0, Space, Enter) is pressed during the round: it is ignored and the countdown keeps running.
- A number key is held down or auto-repeats: only the first press counts.
- Two keys are pressed in very quick succession: only the first one counts.
- The player presses a key at the exact moment time runs out: whichever is processed first decides the outcome, and only one outcome is recorded.
- The tab is hidden during the round: real time keeps passing, so the round may be over when the player returns. That is expected, since game time is real time.
- The number-row keys and the numeric keypad keys 1–9 both work.

## Requirements _(mandatory)_

### Functional Requirements

- **FR-001**: The game MUST show exactly one argument per round, displayed in a visually bounded box.
- **FR-002**: The game MUST show a countdown bar that is full when the round starts and drains in proportion to the time remaining.
- **FR-003**: The countdown MUST be measured from elapsed real time, so the round's length does not depend on the display's refresh rate or the machine's frame rate.
- **FR-004**: The round's duration MUST be a single configured value, not repeated in several places. The default is 8 seconds.
- **FR-005**: Keys 1–8 MUST each map to one fallacy, and key 9 MUST map to "no fallacy." The mapping is: 1 Ad hominem, 2 Straw man, 3 False dilemma, 4 Slippery slope, 5 Appeal to authority, 6 Hasty generalization, 7 Circular reasoning, 8 Red herring, 9 No fallacy.
- **FR-006**: A legend showing each key and its label MUST be visible for the whole round.
- **FR-007**: The first press of a key 1–9 during the round MUST end the round and be checked against the argument's hard-coded correct label.
- **FR-008**: When the round ends, the game MUST show the outcome (correct, incorrect, or time's up), the player's chosen label if any, and the correct label.
- **FR-009**: After the round ends, further key presses MUST NOT change the outcome.
- **FR-010**: Keys other than 1–9 MUST NOT end the round or change the countdown.
- **FR-011**: Visuals MAY be placeholders (plain rectangles and text). No final art or sound is needed.
- **FR-012**: The argument and its correct label MUST be hard-coded for this milestone. Loading arguments from a deck is out of scope.

### Key Entities

- **Argument**: one short passage of text, plus the label it truly carries (one of the eight fallacies or "no fallacy"). One fixed argument for this milestone.
- **Label**: one of nine choices (eight fallacies + "no fallacy"), each with a key 1–9 and a display name.
- **Round**: one timed attempt at one argument. It has a start time, a configured duration, the time remaining, a status (running or ended), and once ended, an outcome (correct, incorrect, or time's up) and the label chosen, if any.

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: A first-time player who sees the screen can label the argument without instructions beyond the on-screen legend.
- **SC-002**: With no input, the round ends within ±100 ms of the configured duration at normal speed, and also when the screen updates only 30 times per second.
- **SC-003**: The difference in round length between a normal run and a throttled run is under 5% of the configured duration.
- **SC-004**: The outcome appears within 100 ms of the deciding key press or of the timer reaching zero.
- **SC-005**: In 100% of test runs, exactly one outcome is recorded per round, including runs with repeated, rapid, or after-the-end key presses.

## Assumptions

- Single player, desktop browser with a physical keyboard. Touch and mobile input are out of scope for this milestone.
- The round starts as soon as the game screen loads. A title screen and "start" button come in Phase 3.
- Replaying means reloading the page. A "play again" control is not required in this milestone.
- No scoring, no Judge (Jev), and no network calls. The Judge arrives in M1.2.
- The milestone's checkpoint (deliberately ticking a fixed amount per frame, predicting the round length at 60 Hz and throttled, then running both) is a learning exercise for the developer, not a shipped behavior. The shipped countdown is the elapsed-time version.
- Per the constitution, the developer writes all feature code and tests. This spec defines what must be true, not who writes it.
