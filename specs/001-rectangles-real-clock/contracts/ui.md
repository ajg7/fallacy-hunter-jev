# UI Contract: Round Screen (M1.1)

M1.1 has no HTTP endpoints. Its only external interface is the screen and the keyboard. Unit, component and e2e tests target this contract, so it names the accessible roles and test ids that tests query.

## Route

- `/` shows the round screen. The round starts when the screen mounts.

## Elements

| Element       | How tests find it                                      | Content / behavior                                                                                                                   |
| ------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| Argument box  | `getByTestId("argument")`                              | The argument text, inside a visibly bordered box                                                                                     |
| Countdown bar | `getByRole("progressbar", { name: "Time remaining" })` | `aria-valuemin=0`, `aria-valuemax={durationMs}`, `aria-valuenow={remainingMs}` rounded. Visual width = remaining / duration          |
| Key legend    | `getByRole("list", { name: "Fallacies" })`             | Nine items in key order, each showing the key and display name, e.g. "1 Ad hominem"                                                  |
| Result        | `getByRole("status")`                                  | Empty while running. When ended: "Correct", "Incorrect" or "Time's up", plus "You chose: …" (when a key was pressed) and "Answer: …" |

The `status` role makes the result an ARIA live region, so screen readers announce it.

## Keyboard

| Input                                       | While running                           | After the round ends |
| ------------------------------------------- | --------------------------------------- | -------------------- |
| `1`–`9` (number row or numpad), first press | Ends the round. Checked against the key | Ignored              |
| `1`–`9` held (auto-repeat)                  | Only the first press counts             | Ignored              |
| Any other key                               | Ignored, the countdown keeps going      | Ignored              |

## Timing guarantees (from the spec)

- With no input, the round ends at `durationMs` ± 100 ms regardless of frame rate (SC-002).
- The result appears on the first frame after the deciding press or the deadline (SC-004).
