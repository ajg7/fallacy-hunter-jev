import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ARGUMENT } from "@/game/argument";
import { ROUND_DURATION_MS } from "@/game/config";
import { FALLACY_OPTIONS } from "@/game/fallacies";
import RoundScreen from "./RoundScreen";

const FRAME_MS = 16;

const displayNameFor = (id: string) =>
  FALLACY_OPTIONS.find((fallacy) => fallacy.id === id)?.displayName ?? "";

const correctKey =
  FALLACY_OPTIONS.find(({ id }) => id === ARGUMENT.correctFallacy)?.key ?? "";
const wrongOption = FALLACY_OPTIONS.find(
  ({ id }) => id !== ARGUMENT.correctFallacy,
);
const wrongKey = wrongOption?.key ?? "";

const advance = (ms: number) => {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
};

const press = (key: string, repeat = false) => {
  act(() => {
    fireEvent.keyDown(document, { key, code: `Digit${key}`, repeat });
    fireEvent.keyUp(document, { key, code: `Digit${key}` });
  });
};

const status = () => screen.getByRole("status");

beforeEach(() => {
  vi.useFakeTimers({
    now: 0,
    toFake: [
      "Date",
      "performance",
      "requestAnimationFrame",
      "cancelAnimationFrame",
      "setTimeout",
      "clearTimeout",
    ],
  });
});

afterEach(() => {
  vi.useRealTimers();
});

describe("RoundScreen", () => {
  it("renders the argument, the countdown bar and the legend in key order", () => {
    render(<RoundScreen />);

    expect(screen.getByTestId("argument")).toHaveTextContent(ARGUMENT.text);

    const bar = screen.getByRole("progressbar", { name: "Time remaining" });
    expect(bar).toHaveAttribute("aria-valuemin", "0");
    expect(bar).toHaveAttribute("aria-valuemax", String(ROUND_DURATION_MS));

    const items = within(
      screen.getByRole("list", { name: "Fallacies" }),
    ).getAllByRole("listitem");
    expect(items.map((item) => item.textContent)).toEqual(
      FALLACY_OPTIONS.map(({ key, displayName }) => `${key} ${displayName}`),
    );
    expect(status()).toBeEmptyDOMElement();
  });

  it("drains the bar on elapsed time", () => {
    render(<RoundScreen />);
    advance(3000);

    const bar = screen.getByRole("progressbar", { name: "Time remaining" });
    const remaining = Number(bar.getAttribute("aria-valuenow"));
    expect(remaining).toBeLessThanOrEqual(ROUND_DURATION_MS - 3000 + FRAME_MS);
    expect(remaining).toBeGreaterThanOrEqual(
      ROUND_DURATION_MS - 3000 - FRAME_MS,
    );
  });

  it("shows Correct and the answer when the correct key is pressed", () => {
    render(<RoundScreen />);
    advance(500);
    press(correctKey);
    advance(FRAME_MS);

    expect(status()).toHaveTextContent("Correct");
    expect(status()).toHaveTextContent(
      `Answer: ${displayNameFor(ARGUMENT.correctFallacy)}`,
    );
  });

  it("shows Incorrect, the choice and the answer when a wrong key is pressed", () => {
    render(<RoundScreen />);
    advance(500);
    press(wrongKey);
    advance(FRAME_MS);

    expect(status()).toHaveTextContent("Incorrect");
    expect(status()).toHaveTextContent(
      `You chose: ${wrongOption?.displayName}`,
    );
    expect(status()).toHaveTextContent(
      `Answer: ${displayNameFor(ARGUMENT.correctFallacy)}`,
    );
  });

  it("keeps the first press's result while the key is held", () => {
    render(<RoundScreen />);
    advance(500);
    act(() => {
      fireEvent.keyDown(document, { key: wrongKey, code: `Digit${wrongKey}` });
    });
    advance(FRAME_MS);
    for (let i = 0; i < 3; i++) {
      act(() => {
        fireEvent.keyDown(document, {
          key: wrongKey,
          code: `Digit${wrongKey}`,
          repeat: true,
        });
      });
      advance(FRAME_MS);
    }

    expect(status()).toHaveTextContent("Incorrect");
    expect(status()).toHaveTextContent(
      `You chose: ${wrongOption?.displayName}`,
    );
  });

  it("ignores non-fallacy keys", () => {
    render(<RoundScreen />);
    press("a");
    press("0");
    advance(FRAME_MS * 3);

    expect(status()).toBeEmptyDOMElement();
  });

  it("shows Time's up and the answer after the duration with no press", () => {
    render(<RoundScreen />);
    advance(ROUND_DURATION_MS + FRAME_MS);

    expect(status()).toHaveTextContent("Time's up");
    expect(status()).not.toHaveTextContent("You chose");
    expect(status()).toHaveTextContent(
      `Answer: ${displayNameFor(ARGUMENT.correctFallacy)}`,
    );
  });

  it("ignores presses after the round ends", () => {
    render(<RoundScreen />);
    advance(ROUND_DURATION_MS + FRAME_MS);
    press(correctKey);
    advance(FRAME_MS * 3);

    expect(status()).toHaveTextContent("Time's up");
    expect(status()).not.toHaveTextContent("Correct");
  });

  it("requests no frame after unmount", () => {
    const { unmount } = render(<RoundScreen />);
    advance(FRAME_MS);
    unmount();
    const request = vi.spyOn(window, "requestAnimationFrame");
    advance(FRAME_MS * 5);

    expect(request).not.toHaveBeenCalled();
  });
});
