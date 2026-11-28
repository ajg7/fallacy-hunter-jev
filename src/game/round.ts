import type { Argument } from "./argument";
import { fallacyForKey, type FallacyId } from "./fallacies";

export enum Outcome {
  Correct = "correct",
  Incorrect = "incorrect",
  Timeout = "timeout",
}
export interface KeyInput {
  key: string;
  at: number;
}
export enum Status {
  Running = "running",
  Ended = "ended",
}
export interface Round {
  argument: Argument;
  startedAt: number;
  durationMs: number;
  remainingMs: number;
  status: Status;
  outcome?: Outcome;
  chosenFallacy?: FallacyId;
}

export const createRound = (
  argument: Argument,
  now: number,
  durationMs: number,
): Round => {
  return {
    argument,
    startedAt: now,
    durationMs,
    remainingMs: durationMs,
    status: Status.Running,
  };
};

export const updateRound = (
  round: Round,
  now: number,
  input: readonly KeyInput[],
): Round => {
  const { status, startedAt, durationMs } = round;
  if (status === Status.Ended) return round;
  const deadline = startedAt + durationMs;
  const remainingMs = Math.max(0, deadline - now);
  for (const { key, at } of input) {
    const fallacy = fallacyForKey(key);
    if (at > deadline || !fallacy) continue;
    return {
      ...round,
      remainingMs,
      status: Status.Ended,
      outcome:
        fallacy.id === round.argument.correctFallacy
          ? Outcome.Correct
          : Outcome.Incorrect,
      chosenFallacy: fallacy.id,
    };
  }
  if (now >= deadline)
    return {
      ...round,
      status: Status.Ended,
      outcome: Outcome.Timeout,
      remainingMs: 0,
    };
  return { ...round, remainingMs };
};
