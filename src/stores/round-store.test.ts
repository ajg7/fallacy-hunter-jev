import { beforeEach, describe, expect, it } from "vitest";
import { ARGUMENT } from "@/game/argument";
import { ROUND_DURATION_MS } from "@/game/config";
import { createRound, Status } from "@/game/round";
import { useRoundStore } from "./round-store";

const initialState = useRoundStore.getState();

describe("useRoundStore", () => {
  beforeEach(() => {
    useRoundStore.setState(initialState, true);
  });

  it("starts with a running round", () => {
    expect(useRoundStore.getState().round.status).toBe(Status.Running);
  });

  it("starts with the hard-coded argument and the full duration", () => {
    const { round } = useRoundStore.getState();
    expect(round.argument).toEqual(ARGUMENT);
    expect(round.durationMs).toBe(ROUND_DURATION_MS);
    expect(round.remainingMs).toBe(ROUND_DURATION_MS);
  });

  it("replaces the round with the one passed to setRound", () => {
    const next = createRound(ARGUMENT, 5000, 3000);
    useRoundStore.getState().setRound(next);
    expect(useRoundStore.getState().round).toBe(next);
  });
});
