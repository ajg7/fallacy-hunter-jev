import type { FC } from "react";

interface CountdownBarProps {
  remainingMs: number;
  durationMs: number;
}

const CountdownBar: FC<CountdownBarProps> = ({ remainingMs, durationMs }) => {
  return (
    <div
      role="progressbar"
      aria-valuemax={durationMs}
      aria-valuenow={Math.round(remainingMs)}
      aria-label="Time remaining"
      aria-valuemin={0}
      className="bg-muted h-2 w-full"
    >
      <div
        className={"bg-primary h-full"}
        style={{ width: `${(remainingMs / durationMs) * 100}%` }}
      />
    </div>
  );
};

export default CountdownBar;
