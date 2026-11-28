export interface FrameScheduler {
  requestFrame: (runOnNextFrame: (now: number) => void) => number;
  cancelFrame: (id: number) => void;
}

const browserScheduler: FrameScheduler = {
  requestFrame: (runOnNextFrame) =>
    window.requestAnimationFrame(runOnNextFrame),
  cancelFrame: (id) => window.cancelAnimationFrame(id),
};

export const startLoop = (
  onFrame: (now: number) => void,
  scheduler: FrameScheduler = browserScheduler,
): (() => void) => {
  let stopped = false;

  const tick = (now: number) => {
    onFrame(now);
    if (!stopped) frameId = scheduler.requestFrame(tick);
  };

  let frameId = scheduler.requestFrame(tick);

  return () => {
    stopped = true;
    scheduler.cancelFrame(frameId);
  };
};
