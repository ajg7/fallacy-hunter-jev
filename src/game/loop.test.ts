import { afterEach, describe, expect, it, vi } from "vitest";
import { startLoop, type FrameScheduler } from "./loop";

const createFakeScheduler = () => {
  const pending = new Map<number, (now: number) => void>();
  let nextId = 1;

  const scheduler: FrameScheduler = {
    requestFrame: vi.fn((callback: (now: number) => void) => {
      const id = nextId++;
      pending.set(id, callback);
      return id;
    }),
    cancelFrame: vi.fn((id: number) => {
      pending.delete(id);
    }),
  };

  const fire = (now: number) => {
    const callbacks = [...pending.values()];
    pending.clear();
    for (const callback of callbacks) {
      callback(now);
    }
  };

  return { scheduler, fire, pendingCount: () => pending.size };
};

const doNothing = () => {};

afterEach(() => {
  vi.restoreAllMocks();
});

describe("startLoop", () => {
  it("requests one frame on start without calling onFrame yet", () => {
    const { scheduler, pendingCount } = createFakeScheduler();
    const onFrame = vi.fn();

    startLoop(onFrame, scheduler);

    expect(scheduler.requestFrame).toHaveBeenCalledOnce();
    expect(pendingCount()).toBe(1);
    expect(onFrame).not.toHaveBeenCalled();
  });

  it("calls onFrame with the frame timestamp and requests the next frame", () => {
    const { scheduler, fire, pendingCount } = createFakeScheduler();
    const onFrame = vi.fn();

    startLoop(onFrame, scheduler);
    fire(16.67);

    expect(onFrame).toHaveBeenCalledExactlyOnceWith(16.67);
    expect(scheduler.requestFrame).toHaveBeenCalledTimes(2);
    expect(pendingCount()).toBe(1);
  });

  it("passes each frame's timestamp in order", () => {
    const { scheduler, fire } = createFakeScheduler();
    const onFrame = vi.fn();

    startLoop(onFrame, scheduler);
    fire(10);
    fire(20);
    fire(30);

    expect(onFrame.mock.calls).toEqual([[10], [20], [30]]);
  });

  it("cancels the pending frame on stop and never calls onFrame again", () => {
    const { scheduler, fire, pendingCount } = createFakeScheduler();
    const onFrame = vi.fn();

    const stop = startLoop(onFrame, scheduler);
    fire(10);
    stop();
    fire(20);

    expect(scheduler.cancelFrame).toHaveBeenCalledOnce();
    expect(pendingCount()).toBe(0);
    expect(onFrame).toHaveBeenCalledExactlyOnceWith(10);
  });

  it("requests no further frame when stopped from inside onFrame", () => {
    const { scheduler, fire, pendingCount } = createFakeScheduler();
    let stop = doNothing;
    const onFrame = vi.fn(() => stop());

    stop = startLoop(onFrame, scheduler);
    fire(10);
    fire(20);

    expect(pendingCount()).toBe(0);
    expect(onFrame).toHaveBeenCalledOnce();
  });

  it("uses requestAnimationFrame and cancelAnimationFrame by default", () => {
    const request = vi
      .spyOn(window, "requestAnimationFrame")
      .mockReturnValue(42);
    const cancel = vi
      .spyOn(window, "cancelAnimationFrame")
      .mockImplementation(() => {});

    const stop = startLoop(vi.fn());
    stop();

    expect(request).toHaveBeenCalledOnce();
    expect(cancel).toHaveBeenCalledExactlyOnceWith(42);
  });
});
