import { useEffect, useRef, type FC } from "react";
import ArgumentBox from "./ArgumentBox";
import CountdownBar from "./CountdownBar";
import FallacyOptionsList from "./FallacyOptionsList";
import RoundResult from "./RoundResult";
import { useRoundStore } from "@/stores/round-store";
import { FALLACY_OPTIONS } from "@/game/fallacies";
import { createRound, Status, updateRound, type KeyInput } from "@/game/round";
import { ARGUMENT } from "@/game/argument";
import { ROUND_DURATION_MS } from "@/game/config";
import { useHotkeys } from "@tanstack/react-hotkeys";
import { startLoop } from "@/game/loop";

const RoundScreen: FC = () => {
  const round = useRoundStore((state) => state.round);
  const setRound = useRoundStore((state) => state.setRound);
  const pressedRef = useRef<KeyInput[]>([]);

  useHotkeys(
    FALLACY_OPTIONS.map(({ key }) => ({
      hotkey: key,
      callback: (event: KeyboardEvent) => {
        pressedRef.current.push({ key, at: event.timeStamp });
      },
    })),
    { requireReset: true },
  );

  useEffect(() => {
    let current = createRound(ARGUMENT, performance.now(), ROUND_DURATION_MS);
    pressedRef.current = [];
    setRound(current);

    const stop = startLoop((now) => {
      const inputs = pressedRef.current;
      pressedRef.current = [];
      current = updateRound(current, now, inputs);
      setRound(current);
      if (current.status === Status.Ended) stop();
    });

    return stop;
  }, [setRound]);

  return (
    <div className="flex flex-col gap-4">
      <ArgumentBox text={round.argument.text} />
      <CountdownBar
        remainingMs={round.remainingMs}
        durationMs={round.durationMs}
      />
      <FallacyOptionsList fallacies={FALLACY_OPTIONS} />
      <RoundResult round={round} />
    </div>
  );
};

export default RoundScreen;
