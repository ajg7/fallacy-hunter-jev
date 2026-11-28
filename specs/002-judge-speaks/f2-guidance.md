# F2 guidance: make M1.2 actually stall

**Problem.** In the stash `M1.2 judge WIP`, the client fires `useJudgeFallacy().mutate` from a `useEffect` in `JudgeService.tsx`. That runs outside the loop, so the countdown and input never wait. M1.2's wall ("the round stalls; log the longest stall") never shows up, and M2.1 (a naive `.then` that writes the store) has nothing to fix.

**Goal (plan M1.2).** `await` the verdict _inside the round flow_. While a call is in flight, frames stop advancing, so the countdown freezes and input isn't processed. Log the longest stall.

## Keep from the stash

- Server: `POST /api/judge/fallacy`, the Nest `JudgeService`, `server/src/judge/fallacies.ts`, and the `app.module.ts` change. These match the plan.
- `src/lib/mutations/use-judge-fallacy.ts`: keep only the plain `judgeFallacy(argument): Promise<FallacyVerdict>` and the `FallacyVerdict` type. Consider moving both to `src/lib/judge-api.ts`, because the loop calls the function directly and doesn't need a hook.
- `src/lib/queries/judge-keys.ts`: nothing would use it anymore. Delete it, or keep it for M2.x.

## Delete / don't carry over

- The `useEffect` + `mutate` in `JudgeService.tsx` and the `useJudgeFallacy` hook, which is the non-blocking path.
- Scope creep: `"ARGUMENT 1 / 8"` (multi-argument sessions come later) and `<p>Score</p>` (scoring is Phase 4+).
- Rename the component to `JudgeVerdictPanel.tsx` (`src/components/round/`). It should be purely presentational and take props only.

## Files and signatures

`src/game/loop.ts`: let a frame be async, and don't schedule the next one until it settles.

```ts
export type FrameHandler = (now: number) => void | Promise<void>;
export const startLoop = (onFrame: FrameHandler, scheduler?: FrameScheduler): (() => void);
```

Insertion point: in `tick`, `await onFrame(now)` before `scheduler.requestFrame(tick)`. Also check `stopped` after the await.

`src/game/round.ts`: the round carries the verdict and the stall stats.

```ts
export interface Round { /* existing */ verdict?: FallacyVerdict; longestStallMs: number }
export const withVerdict = (round: Round, verdict: FallacyVerdict, stallMs: number): Round;
```

`updateRound` stays pure and synchronous. It doesn't need to change.

`src/components/round/RoundPage.tsx`: the effect that today calls `startLoop((now) => { ... })`. Make that frame callback `async`. On the first frame where `current.verdict` is undefined:

```ts
const before = performance.now();
const verdict = await judgeFallacy(current.argument.text); // the wall
current = withVerdict(current, verdict, performance.now() - before);
```

Then drain `pressedRef`, call `updateRound`, then `setRound`. Log with `console.info("[judge] stall", ms, "longest", current.longestStallMs)`. Render `<JudgeVerdictPanel verdict={round.verdict} pending={!round.verdict} />`.

`src/components/round/JudgeVerdictPanel.tsx`

```ts
interface JudgeVerdictPanelProps {
  verdict?: FallacyVerdict;
  pending: boolean;
}
const JudgeVerdictPanel: FC<JudgeVerdictPanelProps>;
```

It shows "Judge deliberating...", the winner, the full probability spread (one row per fallacy plus "none", not `${object}`), and the confidence.

**What the player sees (predict this before running).** The bar freezes for the length of the call. The countdown is computed from `startedAt`, so when the loop resumes it _jumps_. Keys pressed during the stall are buffered with their `event.timeStamp`, and they count when the next frame drains them. For a sharper wall, you could start the round (`createRound`) only after the verdict resolves. Either way the stall comes from the `await`.

## Tests to write first

`src/game/loop.test.ts`

1. With an async `onFrame` that returns a pending promise, no second frame is requested until it resolves.
2. Stopping while a frame is awaiting means no frame is requested after it resolves.

`src/game/round.test.ts` 3. `withVerdict` attaches the verdict and sets `longestStallMs` to the max of the old and new values.

`src/components/round/RoundPage.test.tsx` (mock `judgeFallacy` with a deferred promise) 4. While the verdict is pending, advancing the fake timers leaves `aria-valuenow` unchanged and the panel shows "Judge deliberating...". 5. A key pressed while pending shows no result until the verdict resolves. 6. After it resolves, the panel shows the winner, every probability, and the confidence. 7. `judgeFallacy` is called exactly once per round. 8. A rejected verdict doesn't crash the page. A minimal "Judge absent" is fine; M2.2 formalizes it.

`JudgeVerdictPanel.test.tsx` 9. It renders the pending state, then one row per probability entry.

## Alternative (developer's call)

Amend `docs/build-plan.md` M1.2 to drop the stall and keep the stash's useEffect approach. The cost:

- M1.2 loses its wall and its "longest stall" evidence.
- M2.1's premise ("stop awaiting, fire and `.then`") becomes a no-op. The stash is already fire-and-forget, but its result lives in TanStack Query state instead of the store, so the stale-verdict bug in M2.1 also needs rewriting.
- M2.2's contrast (queue drained by the loop vs. callbacks) gets weaker, because there's no before-state that hurt.

## Cross-package invariant

The ids in `server/src/judge/fallacies.ts` must match `src/game/fallacies.ts` (`FallacyId`, plus `"none"`) until M4.2 unifies them. A mismatch silently breaks `probabilities: Record<FallacyId, number>`. Add a server spec that asserts the id list (or keep both lists side by side in review).
