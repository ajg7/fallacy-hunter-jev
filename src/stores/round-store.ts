import { ARGUMENT } from "@/game/argument";
import { ROUND_DURATION_MS } from "@/game/config";
import { createRound, type Round } from "@/game/round";
import { create } from "zustand";

interface RoundState {
  round: Round;
  setRound: (round: Round) => void;
}

export const useRoundStore = create<RoundState>()((set) => ({
  round: createRound(ARGUMENT, performance.now(), ROUND_DURATION_MS),
  setRound: (round) => set({ round }),
}));
