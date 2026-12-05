# Coding Standards

**Status:** DRAFT v0.1.0 | **Last reviewed:** 2026-12-05 | **Owner:** the developer

The [constitution](../.specify/memory/constitution.md) wins over this doc. This doc holds the
mechanical conventions the constitution does not state. When a tool enforces a rule, the config is
the source of truth and the prose here only explains why.

Rule format: `ID. MUST / MUST NOT <behavior> because <reason>. Enforced by: <tool> | review-only.`
A rule is testable: a reviewer or tool can answer yes or no from the diff.

---

## 1. Formatting and linting (FMT, LNT)

- **FMT-1.** Prettier MUST own all formatting (quotes, semicolons, wrapping, trailing commas) because
  style debates waste review time and a formatter settles them the same way every time. Enforced by:
  `prettier --check` in `npm run check` and `npm run check:server`.
- **FMT-2.** Strings MUST use double quotes because both configs set `singleQuote: false` and
  `jsxSingleQuote: false` ([`.prettierrc.json`](../.prettierrc.json),
  [`server/.prettierrc`](../server/.prettierrc)). Enforced by: Prettier.
- **FMT-3.** Lint rules MUST NOT police formatting because that duplicates Prettier and causes
  fights. Enforced by: review of lint config changes.
- **LNT-1.** Oxlint with its `unicorn` plugin MUST be the lint layer in both packages
  ([`.oxlintrc.json`](../.oxlintrc.json), [`server/.oxlintrc.json`](../server/.oxlintrc.json))
  because one tool and one rule vocabulary keeps habits consistent. Unicorn runs its correctness
  rules plus `no-array-for-each`, `numeric-separators-style`, `consistent-function-scoping`, and
  `filename-case`. Enforced by: the configs.
- **LNT-2.** A lint error MUST fail the gate because a warning nobody fixes is noise. Enforced by:
  `npm run check` / `npm run check:server` exit codes.

## 2. Control flow (CTL)

- **CTL-1.** Code MUST NOT nest or chain ternaries (`a ? b : c ? d : e`) because each extra level
  doubles the branches a reader holds in their head. Enforced by: oxlint `no-nested-ternary` (both
  packages).
- **CTL-2.** Code MUST NOT use a ternary that only yields booleans (`x ? true : false`) because the
  condition already is the value. Enforced by: oxlint `no-unneeded-ternary` (both packages).

A single ternary is fine for a simple two-way value. When a choice has three or more outcomes, use an
early return, `if/else`, a lookup object, or a small named function.

```ts
// Fine: one level
const label = verdict.isCorrect ? "Sustained" : "Overruled";

// Not allowed: chained
const title =
  phase === "idle"
    ? "Ready"
    : phase === "running"
      ? "Judge is listening"
      : "Ruling";

// Instead: lookup object, when the key is a finite set
const phaseTitleByPhase: Record<RoundPhase, string> = {
  idle: "Ready",
  running: "Judge is listening",
  ended: "Ruling",
};
```

In JSX, render conditionally with `&&` for one branch, or move the choice into a named
component or variable above the `return`.

## 3. Naming (NAM)

- **NAM-1.** Variables, constants, and props MUST be nouns named for the data they hold, with units
  when the value is a measure (`elapsedMs`, `timeLimitMs`, `scorePercent`), because the name is the
  first documentation a reader sees. Enforced by: review-only.
- **NAM-2.** Functions MUST start with a verb that says what they do (`scoreRound`, `fetchVerdict`,
  `drainInputBuffer`) because a call site then reads as a sentence. Enforced by: review-only.
- **NAM-3.** Booleans MUST start with `is`, `has`, `should`, or `can` (`isTimedOut`, `hasVerdict`)
  because the prefix tells the reader it answers yes or no. Enforced by: review-only.
- **NAM-4.** Names MUST NOT use unclear abbreviations (`e`, `cb`, `btn`, `res`, `idx`) because a
  reader should not have to decode them. Enforced by: review-only (oxlint does not implement
  `unicorn/prevent-abbreviations`). Accepted short forms: `id`, `url`, `api`, `ms`, loop `i` in a short loop.
- **NAM-5.** Event handler functions MUST be named `handleX` and the props that receive them `onX`
  (`onSelectFallacy={handleSelectFallacy}`) because the pair shows who owns the event. Enforced by:
  review-only.
- **NAM-6.** Types and components MUST be PascalCase; constants that are true config MAY be
  `UPPER_SNAKE_CASE`. Enforced by: review-only.

| Bad                  | Good                               | Why                      |
| -------------------- | ---------------------------------- | ------------------------ |
| `data`, `tmp`, `val` | `verdictsById`, `remainingMs`      | says what it holds       |
| `round()`            | `startRound()` / `scoreRound()`    | verb says the action     |
| `done`, `flag`       | `isRoundOver`, `hasAnswered`       | reads as a question      |
| `(e) => ...`         | `(event) => ...`                   | no decoding              |
| `click()` prop       | `onSubmit` prop, `handleSubmit` fn | event ownership is clear |

## 4. Files and layout (FIL)

- **FIL-1.** Component files MUST be PascalCase (`RoundPage.tsx`); all other files MUST be
  kebab-case or a single lowercase word (`round-store.ts`, `api-client.ts`, `loop.ts`) because
  consistent names make files findable by guess. Enforced by: oxlint `unicorn/filename-case`
  (kebabCase, server); client is review-only until a PascalCase-aware rule is configured. `src/routes/` follows TanStack Router names
  (`__root.tsx`).
- **FIL-2.** Client code MUST live by role: `src/game/` pure game logic (no React), `src/stores/`
  Zustand stores, `src/lib/` shared clients and helpers, `src/components/<feature>/` UI,
  `src/components/ui/` shadcn output, `src/routes/` routes. Reason: pure logic stays testable
  without a DOM. Enforced by: review-only.
- **FIL-3.** Server code MUST follow Nest modules: one folder per feature with
  `x.module.ts`, `x.controller.ts`, `x.service.ts`. Enforced by: review-only.
- **FIL-4.** Tests MUST sit beside the source: client `name.test.ts(x)`, server unit
  `name.spec.ts`, Playwright specs in `e2e/` because each runner's glob only finds those patterns.
  Enforced by: Vitest and Playwright configs.
- **FIL-5.** Modules MUST use named exports, except React components and route files, which MAY
  use a default export where the tool expects one. Reason: named exports rename consistently and
  grep well. Enforced by: review-only.
- **FIL-6.** A fixed set of named values SHOULD be a TypeScript `enum` with explicit string values
  (`Ended = "ended"`) because one named type reads clearly and string values stay readable in logs
  and replays. Enforced by: review-only.
- **FIL-7.** `src/routeTree.gen.ts` MUST NOT be edited by hand because the router plugin overwrites
  it. Enforced by: oxlint ignore plus regeneration.

## 5. Client/server boundary (BND)

- **BND-1.** Files in `src/` MUST NOT import `@typesafe-ai/sdk` because the API key would ship to the
  browser (constitution V). Enforced by: ESLint `no-restricted-imports` if enabled, otherwise review-only.
- **BND-2.** `TYPESAFE_API_KEY` MUST live only in `server/.env` and MUST NOT have a `VITE_` prefix
  because Vite inlines every `VITE_` variable into the bundle. Enforced by: review-only.
- **BND-3.** Client HTTP MUST go through `src/lib/api-client.ts` because base URL, errors, and
  timeouts then live in one place. Enforced by: review-only.
- **BND-4.** Request and response shapes MUST be typed on both sides and validated at the server
  edge because the client is untrusted input. Enforced by: review-only.
- **BND-5.** Server imports MUST use `.js` suffixes because the server is ESM. Enforced by: `tsc`.

## 6. State ownership (STA)

- **STA-1.** Global async/server state (anything fetched from `/api`) MUST live in TanStack Query
  because it handles caching, retries, and staleness. Enforced by: review-only.
- **STA-2.** Global client state (round phase, score, input buffer) MUST live in a Zustand store in
  `src/stores/`. Enforced by: review-only.
- **STA-3.** Query data MUST NOT be copied into Zustand because two copies drift. Read it with
  `useQuery` where needed, or store only an id. Enforced by: review-only.
- **STA-4.** State used by one component and its children MUST stay in `useState` because lifting it
  global widens what can change it. Enforced by: review-only.
- **STA-5.** Hotkey callbacks MUST only buffer `{ key, at }` and MUST NOT write a store because the
  loop owns state changes. Enforced by: review-only.

Decision test, in order:

1. Did it come from the server, or does it need to be refetched? **TanStack Query.**
2. Do two or more unrelated components, or the game loop, need it? **Zustand.**
3. Otherwise: **`useState`** in the component that owns it.

## 7. Error handling, "Judge absent" (ERR)

- **ERR-1.** A failed or timed-out Jev call MUST resolve to a Judge-absent result, not throw, because
  the round must continue without penalty. Enforced by: JudgeService unit test that stubs a rejection.
- **ERR-2.** The player MUST see a plain "Judge absent" message, never a stack trace or SDK error
  text. Enforced by: client component test.
- **ERR-3.** The server MUST log the failure cause and MUST NOT log the API key or full request
  headers. Enforced by: review-only.
- **ERR-4.** Code MUST NOT swallow errors with an empty `catch` because silent failure is
  undebuggable. Enforced by: lint `no-empty` (client); review-only on server unless oxlint flags it.
- **ERR-5.** Promises MUST be awaited or explicitly handled because a floating promise loses its
  error. Enforced by: oxlint `typescript/no-floating-promises` (server); review-only on client.

## 8. Testing (TST)

- **TST-1.** Tests MUST NOT call the real Jev API because it is slow, costs money, and is
  nondeterministic. Stub at `JudgeService` (server) or at `api-client` (client). Enforced by: review-only.
- **TST-2.** Game logic in `src/game/` MUST be tested as pure functions with injected time
  (pass `now`, not `performance.now()`) because real clocks make tests flaky. Enforced by: review-only.
- **TST-3.** Test names MUST state behavior: `it("ends the round when elapsedMs reaches the limit")`
  because a failing name should explain the bug. Enforced by: review-only.
- **TST-4.** Component tests MUST query by role or visible text (Testing Library), not class names,
  because that is what the player sees. Enforced by: review-only.
- **TST-5.** Coverage MUST stay at or above 85% (constitution IV). Enforced by: Vitest thresholds.

## 9. Escape hatches: `any`, `!`, lint-disable (ESC)

- **ESC-1.** Every lint-disable comment MUST name one rule and carry a reason after `--`
  (`// eslint-disable-next-line unicorn/no-null -- API returns null`) because bare disables hide
  real bugs. Enforced by: `eslint-comments/require-description` if installed (client); review-only on server.
- **ESC-2.** `any` and non-null `!` MUST carry a one-line justification comment (constitution III).
  Prefer `unknown` plus narrowing. Enforced by: `@typescript-eslint/no-explicit-any` (client); oxlint
  `typescript/no-explicit-any` and `typescript/no-non-null-assertion` at `error` (server). The
  justification comment itself is review-only.

---

## 10. Exceptions

- Any rule here may be broken only with a recorded exception. Record it as a row in the feature's
  `plan.md` Complexity Tracking table: Rule ID | Why needed | Simpler alternative rejected because |
  Approved by | Remove by (milestone).
- Only the developer approves. AI may propose an exception, never approve one (constitution I).
- The constitution's "wrong on purpose" milestone carve-out applies to every rule here except BND-1
  and BND-2 (secrets never get a carve-out).
- An unrecorded violation found in review is a blocker.

## 11. Versioning and review

- This doc has its own semver. MAJOR: a rule removed or its meaning reversed. MINOR: a rule added.
  PATCH: wording, links, examples.
- The developer amends by direct edit and commit; the version line changes in the same commit.
  History is the git log.
- Review every two milestones: delete stale rules, rules never cited, and prose for rules a tool now
  enforces; rethink rules that keep getting excepted. A review-only rule broken twice should be
  promoted to a tool.
- Read by the developer and every AI agent (planner, coder, reviewer). Used in the plan's
  Constitution Check and in review. MUST violations are blockers; SHOULD violations are warnings.

---

## Decisions to make

Resolved:

- [x] ID format: `AREA-n` (NAM, STA, ...).
- [x] Ternaries: single ternaries allowed; nested/chained and boolean-only ternaries banned in both
      packages.
- [x] Client moved from ESLint to oxlint with the unicorn plugin; `eslint.config.js` removed.
- [x] `.spec.ts` meaning: server unit tests and Playwright specs; the folder (`server/src` vs `e2e/`)
      disambiguates.
- [x] Exceptions, versioning, and approval: see sections 10 and 11.

Still open:

- [x] Server `any` and `!` are now `error` in oxlint.
- [ ] Server oxlint `suspicious` category is `warn`; confirm whether warnings should fail the gate
      (`--deny-warnings`), per LNT-2.
- [x] Extra unicorn rules enabled: `no-array-for-each`, `numeric-separators-style`,
      `consistent-function-scoping`. Add more one by one as needed.
- [ ] Oxlint cannot require a `-- reason` on disable comments (ESC-1), so that stays review-only.
- [ ] `tsconfig.app.json` has no `strict`, which conflicts with constitution III.
- [ ] Constitution TODO says coverage is not wired, but both packages enforce 85%. Delete the TODO.
- [ ] CLAUDE.md says `check` runs "Vitest once", but it runs `test:cov`.
- [ ] Remove `--passWithNoTests` from server `test:cov` once the first spec lands.
- [ ] Create `docs/adr/` for "why" records (Zustand vs Query, oxlint on server, export style)?
- [ ] Point to this doc from `CLAUDE.md`, the plan template's Constitution Check, and future
      reviewer agent prompts.
