# Data Model: Rectangles and a Real Clock (M1.1)

All entities are client-side, in memory, and hard-coded for this milestone. Nothing is persisted or sent to the server.

## Label

One of the nine choices a player can press.

| Field         | Type                       | Notes                                    |
| ------------- | -------------------------- | ---------------------------------------- |
| `id`          | `FallacyId` (string union) | Stable id, e.g. `"ad-hominem"`, `"none"` |
| `key`         | `"1"`…`"9"`                | Unique. The key the player presses       |
| `displayName` | string                     | Shown in the legend and the result       |

The fixed list, in key order (spec FR-005):

| Key | `id`                   | `displayName`        |
| --- | ---------------------- | -------------------- |
| 1   | `ad-hominem`           | Ad hominem           |
| 2   | `straw-man`            | Straw man            |
| 3   | `false-dilemma`        | False dilemma        |
| 4   | `slippery-slope`       | Slippery slope       |
| 5   | `appeal-to-authority`  | Appeal to authority  |
| 6   | `hasty-generalization` | Hasty generalization |
| 7   | `circular-reasoning`   | Circular reasoning   |
| 8   | `red-herring`          | Red herring          |
| 9   | `none`                 | No fallacy           |

**Validation**: exactly nine labels, keys `1`–`9` each used once, and exactly one label is `none` (key 9). A unit test asserts this.

Fallacy definitions in prose are not part of this milestone. They arrive with Jev in M1.2 and become data (a Type Object) in M4.2.

## Argument

| Field            | Type        | Notes                                    |
| ---------------- | ----------- | ---------------------------------------- |
| `text`           | string      | One short passage, non-empty             |
| `correctFallacy` | `FallacyId` | The developer's answer key for this text |

One hard-coded instance (FR-012). The developer writes the text and picks its label.

## Round

One timed attempt at one argument.

| Field           | Type                                                  | Notes                                                                                       |
| --------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `argument`      | `Argument`                                            |                                                                                             |
| `startedAt`     | number (ms, `performance.now()` clock)                | Set when the round is created                                                               |
| `durationMs`    | number                                                | From config. Default `8000`                                                                 |
| `remainingMs`   | number                                                | Derived: `max(0, durationMs - (now - startedAt))`. Kept on the round so React can render it |
| `status`        | `"running"` \| `"ended"`                              |                                                                                             |
| `outcome`       | `"correct"` \| `"incorrect"` \| `"timeout"` \| `null` | `null` while running                                                                        |
| `chosenFallacy` | `FallacyId` \| `null`                                 | `null` while running and on timeout                                                         |

A discriminated union (running vs. ended) is a reasonable alternative to nullable fields. It's the developer's call in the build.

### State transitions

```mermaid
stateDiagram-v2
    [*] --> running: createRound(now)
    running --> running: update(now), no input, now < deadline
    running --> ended_correct: press key, at <= deadline, label == correctFallacy
    running --> ended_incorrect: press key, at <= deadline, label != correctFallacy
    running --> ended_timeout: update(now), now >= deadline, no valid press
    ended_correct --> ended_correct: any input (ignored)
    ended_incorrect --> ended_incorrect: any input (ignored)
    ended_timeout --> ended_timeout: any input (ignored)
```

`deadline = startedAt + durationMs`. Inputs are drained before the timeout check (research R3).

## Input event (buffered)

| Field | Type   | Notes                                                                      |
| ----- | ------ | -------------------------------------------------------------------------- |
| `key` | string | The registered label key (`"1"`–`"9"`). `update` still drops any other key |
| `at`  | number | `event.timeStamp`, same clock as `now`                                     |

Repeat events are never buffered: the hotkeys use `requireReset: true` (research R4).

## Config

| Name                | Value  | Notes                                   |
| ------------------- | ------ | --------------------------------------- |
| `ROUND_DURATION_MS` | `8000` | The single source for duration (FR-004) |
