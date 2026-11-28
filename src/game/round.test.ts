import { describe, expect, it } from "vitest";
import { createRound, updateRound, type KeyInput, type Round } from "./round";
import type { Argument } from "./argument";

const START = 1000;
const DURATION = 8000;
const DEADLINE = START + DURATION;

const ARGUMENT = {
  text: "Either we ban cars downtown or the city chokes on smog.",
  correctFallacy: "false-dilemma",
} as const;

const NO_FALLACY_ARGUMENT = {
  text: "The store closes at nine, so we should leave by eight-thirty.",
  correctFallacy: "none",
} as const;

const onKeyPress = (key: string, at: number): KeyInput => ({ key, at });

const newRound = (argument: Argument = ARGUMENT): Round =>
  createRound(argument, START, DURATION);

describe("createRound", () => {
  it("starts running", () => {
    expect(newRound().status).toBe("running");
  });

  it("starts with the full duration remaining", () => {
    expect(newRound().remainingMs).toBe(DURATION);
  });

  it("starts with no outcome and no chosen fallacy", () => {
    const round = newRound();
    expect(round.outcome).toBeUndefined();
    expect(round.chosenFallacy).toBeUndefined();
  });
});

describe("updateRound: key presses", () => {
  it("ends as correct when the correct key is pressed", () => {
    const round = updateRound(newRound(), START + 1000, [
      onKeyPress("3", START + 900),
    ]);
    expect(round.status).toBe("ended");
    expect(round.outcome).toBe("correct");
    expect(round.chosenFallacy).toBe("false-dilemma");
  });

  it("ends as incorrect with the wrong fallacy when a wrong key is pressed", () => {
    const round = updateRound(newRound(), START + 1000, [
      onKeyPress("1", START + 900),
    ]);
    expect(round.status).toBe("ended");
    expect(round.outcome).toBe("incorrect");
    expect(round.chosenFallacy).toBe("ad-hominem");
  });

  it("counts key 9 as correct when the answer is none", () => {
    const round = updateRound(newRound(NO_FALLACY_ARGUMENT), START + 1000, [
      onKeyPress("9", START + 900),
    ]);
    expect(round.outcome).toBe("correct");
    expect(round.chosenFallacy).toBe("none");
  });

  it.each(["a", " ", "0"])("ignores the non-fallacy key %j", (key) => {
    const round = updateRound(newRound(), START + 1000, [
      onKeyPress(key, START + 900),
    ]);
    expect(round.status).toBe("running");
    expect(round.outcome).toBeUndefined();
    expect(round.chosenFallacy).toBeUndefined();
  });

  it("counts only the first of two inputs in one updateRound", () => {
    const round = updateRound(newRound(), START + 1000, [
      onKeyPress("1", START + 800),
      onKeyPress("3", START + 900),
    ]);
    expect(round.outcome).toBe("incorrect");
    expect(round.chosenFallacy).toBe("ad-hominem");
  });

  it("refreshes remainingMs from now when there is no input", () => {
    const round = updateRound(newRound(), START + 3000, []);
    expect(round.status).toBe("running");
    expect(round.remainingMs).toBe(5000);
  });
});

describe("updateRound: timeout", () => {
  it("ends as timeout at the deadline with no input", () => {
    const round = updateRound(newRound(), DEADLINE, []);
    expect(round.status).toBe("ended");
    expect(round.outcome).toBe("timeout");
    expect(round.remainingMs).toBe(0);
    expect(round.chosenFallacy).toBeUndefined();
  });

  it("clamps remainingMs to 0 on one updateRound far past the deadline", () => {
    const round = updateRound(newRound(), START + 20000, []);
    expect(round.outcome).toBe("timeout");
    expect(round.remainingMs).toBe(0);
  });

  it("returns an ended round unchanged when new inputs arrive", () => {
    const ended = updateRound(newRound(), START + 1000, [
      onKeyPress("3", START + 900),
    ]);
    const after = updateRound(ended, START + 5000, [
      onKeyPress("1", START + 4900),
    ]);
    expect(after).toEqual(ended);
  });
});

describe("updateRound: frame-rate independence", () => {
  const firstEndedAt = (stepMs: number): number => {
    let round = newRound();
    let now = START;
    while (round.status === "running") {
      now += stepMs;
      round = updateRound(round, now, []);
    }
    return now - START;
  };

  const steps = [6.94, 16.67, 33.33];

  it.each(steps)(
    "ends within one step of 8000 ms at %d ms per frame",
    (step) => {
      expect(Math.abs(firstEndedAt(step) - DURATION)).toBeLessThanOrEqual(step);
    },
  );

  it("gives the same round length within 5% at every frame rate", () => {
    const lengths = steps.map(firstEndedAt);
    expect(Math.max(...lengths) / Math.min(...lengths)).toBeLessThanOrEqual(
      1.05,
    );
  });
});

describe("updateRound: deadline boundary", () => {
  it("counts a onKeyPress made before the deadline but handled after it", () => {
    const round = updateRound(newRound(), DEADLINE + 20, [
      onKeyPress("3", DEADLINE - 10),
    ]);
    expect(round.outcome).toBe("correct");
    expect(round.chosenFallacy).toBe("false-dilemma");
  });

  it("counts a onKeyPress exactly at the deadline", () => {
    const round = updateRound(newRound(), DEADLINE + 20, [
      onKeyPress("3", DEADLINE),
    ]);
    expect(round.outcome).toBe("correct");
  });

  it("times out when the onKeyPress came after the deadline", () => {
    const round = updateRound(newRound(), DEADLINE + 20, [
      onKeyPress("3", DEADLINE + 1),
    ]);
    expect(round.outcome).toBe("timeout");
    expect(round.chosenFallacy).toBeUndefined();
  });
});
