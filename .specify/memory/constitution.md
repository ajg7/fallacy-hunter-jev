<!--
Sync Impact Report
- Version change: 1.0.0 → 1.1.0 (MINOR: new principle added)
- Added principle: I. The Developer Directs, AI Assists (placed first because it governs the rest)
- Renumbered principles (content unchanged):
  I. Human-Authored Features, AI-Installed and AI-Reviewed → II.
  II. Readable, Low-Cognitive-Load Code → III.
  III. Tested to 85% Coverage (NON-NEGOTIABLE) → IV.
  IV. Jev Stays on the Server → V.
  V. Responsive, Deterministic Game Core → VI.
- Updated cross-references to the renumbered principles in the DoD and Governance sections.
- Added sections: Technology Stack & Constraints; Development Workflow & Definition of Done;
  Governance
- Removed sections: none
- Templates: plan/spec/tasks templates read this file at runtime; not modified by this command.
- Follow-up TODOs:
  - Coverage enforcement is not wired yet: the client has no coverage provider, and the server's
    `test:cov` has no 85% threshold. Until it is, Principle IV is checked by running coverage
    manually.
-->

# Fallacy Hunter Constitution

Fallacy Hunter is a fun way to assess propositions and arguments with Jev (TypeSafe): the
assessment is whether an argument commits a logical fallacy, and which one.

## Core Principles

### I. The Developer Directs, AI Assists

- The developer sets the goals, scope, priorities, and design decisions. AI agents assist: they
  propose, explain, recommend, and review, but they do not decide.
- AI agents MUST NOT change scope, re-plan, reorder milestones, or amend the build plan, a spec,
  or this constitution without the developer's explicit approval. When the plan looks wrong, they
  flag it and wait.
- When a decision is the developer's to make, AI agents ask, giving a recommendation and its
  reasoning, and then follow the answer.
- AI agents MAY disagree and say why. The developer's decision stands, and a decision that
  deviates from the plan is recorded in the progress file.
- Actions that change shared state or leave the machine (commits, pushes, installs, publishing)
  happen only when the developer directs them.

Rationale: this is the developer's project and the developer's learning. An assistant that
steers takes both away, however good its suggestions are.

### II. Human-Authored Features, AI-Installed and AI-Reviewed

- The developer writes all feature code and all tests.
- AI agents MAY install and configure dependencies and write config, tooling, and scaffolding.
- AI agents MUST review the developer's code against established best practices for React,
  NestJS, and TypeScript, pointing at the line and naming the problem.
- AI agents MUST NOT write feature code or tests unless the developer explicitly asks for that
  specific piece. If they do, that piece is recorded as AI-written in the progress file.

Rationale: the project exists to build the developer's skill. Reviews keep quality high
without taking away the practice.

### III. Readable, Low-Cognitive-Load Code

- Code MUST be readable by someone new to the file. Names say what a thing is or does, each
  module has one purpose, and control flow is shallow (no nested or redundant ternaries, early
  returns over deep nesting).
- TypeScript MUST stay strict. `any`, non-null assertions, and disabled lint rules each need a
  comment that justifies them.
- Code MUST pass the configured typecheck, lint (ESLint on the client, oxlint on the server),
  and Prettier with zero errors.
- Prefer the simplest design that meets the current spec (YAGNI). Abstractions are added when a
  second real use appears, or when the build plan names the pattern for that milestone.
- Boundaries that let the code grow are kept: client state in Zustand stores, server state via
  TanStack Query, HTTP only through `src/lib/api-client.ts`, and server logic in Nest
  services behind controllers.

Rationale: maintainability, scalability, and readability come from keeping the next reader's
load low, not from extra layers.

### IV. Tested to 85% Coverage (NON-NEGOTIABLE)

- Every feature MUST have automated tests that encode its acceptance criteria.
- Line, branch, function, and statement coverage MUST each be at least 85%, measured
  separately for the client (`src/`) and the server (`server/src/`). Generated files
  (`src/routeTree.gen.ts`), entry points, and template scaffolding may be excluded, and each
  exclusion is listed in the coverage config.
- Tests are written before the implementation and seen to fail first (proof first).
- Tests MUST NOT call the real Jev API. Jev is stubbed at the `JudgeService` boundary or replayed
  from logged answers.

Rationale: coverage is a floor that keeps untested paths visible. The acceptance-criteria tests
are what prove that the feature works.

### V. Jev Stays on the Server

- `@typesafe-ai/sdk` is a server-only dependency. It MUST NOT be imported in `src/`.
- `TYPESAFE_API_KEY` lives only in `server/.env`. It MUST NOT have a `VITE_` prefix, be committed,
  or be sent to the client.
- The client reaches Jev only through `/api/...` endpoints.
- A failed or timed-out Jev call MUST surface as "Judge absent": never a crash, and never a
  penalty to the player.

Rationale: a key in the browser is a leaked key, and the game has to keep working when the
Judge doesn't answer.

### VI. Responsive, Deterministic Game Core

- Game time MUST be measured from elapsed time (`performance.now()` deltas in a
  `requestAnimationFrame` loop), never frame counts.
- Jev verdicts arrive as request-tagged events on a client queue, and the loop's update step
  drains it. Only the update step mutates game state, and stale verdicts are dropped.
- Scoring MUST be a pure function of saved Jev answers plus thresholds from config, so sessions
  can be replayed and re-scored without calling Jev.

Rationale: the game must not depend on the machine's refresh rate or on network latency, and
scores must be reproducible.

## Technology Stack & Constraints

- Client: React + TypeScript + Vite at the repo root, with TanStack Router (file-based;
  `routeTree.gen.ts` is generated and never hand-edited), TanStack Query, Zustand, TanStack Hotkeys
  (keyboard input), shadcn/ui, Vitest + Testing Library, and Playwright for e2e.
- Server: NestJS in `server/` with its own package, oxlint, and Vitest, all routes under `/api`.
- Both packages are ESM, so server imports use `.js` suffixes.
- `docs/build-plan.md` is the source of truth for scope and order. Features outside its slice
  ("Not in the slice") need a plan amendment first.

## Development Workflow & Definition of Done

Each milestone follows: spec (`/speckit-specify`, then clarify, plan, tasks) → failing tests or a
written prediction → the developer builds → gate → AI review → the plan's checkpoint.
`/speckit-implement` is not used, because the developer writes the code.

A feature is **Done** only when all of the following hold, and the command output is shown:

1. **It runs successfully:** the client and server start without errors, and the feature's flow
   completes with no runtime errors in the console or server log.
2. **It is tested:** `npm run check` and `npm run check:server` pass, `npm run test:e2e` passes
   when a UI flow changed, and coverage is at least 85% per Principle IV.
3. **The feature works:** every acceptance criterion in the spec is demonstrated by a passing test
   or a shown run.

A claim of "done" or "working" without command output does not count.

## Governance

- This constitution supersedes other practice notes. `CLAUDE.md` and `docs/ai-dev-practices.md`
  give day-to-day guidance and MUST NOT contradict it. If they do, one of them is fixed on
  purpose.
- Milestones in the build plan that are marked "wrong on purpose" (for example, M1.2's blocking
  await, M2.1's naive callback, M3.1's flag swamp, and M4.1's copied fallacy details) are
  sanctioned, temporary exceptions to Principles III and VI. Each exception is removed by the
  milestone that follows it in the plan.
- Amendments are made with `/speckit-constitution`, approved by the developer, and versioned with
  semantic versioning: MAJOR for removing or redefining a principle, MINOR for adding a principle or
  section, PATCH for clarifications.
- Every AI review and `/speckit-analyze` run checks compliance with these principles.

**Version**: 1.1.0 | **Ratified**: 2026-11-18 | **Last Amended**: 2026-11-18
