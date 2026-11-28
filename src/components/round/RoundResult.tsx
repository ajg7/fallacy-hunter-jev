import type { FC } from "react";
import { FALLACY_OPTIONS, type FallacyId } from "@/game/fallacies";
import { Outcome, Status, type Round } from "@/game/round";

interface RoundResultProps {
  round: Round;
}

const OUTCOME_TEXT: Record<Outcome, string> = {
  [Outcome.Correct]: "Correct",
  [Outcome.Incorrect]: "Incorrect",
  [Outcome.Timeout]: "Time's up",
};

const displayNameFor = (id: FallacyId) =>
  FALLACY_OPTIONS.find((fallacy) => fallacy.id === id)?.displayName;

const RoundResult: FC<RoundResultProps> = ({ round }) => {
  const { status, outcome, chosenFallacy, argument } = round;

  return (
    <div role="status">
      {status === Status.Ended && outcome && (
        <>
          <p>{OUTCOME_TEXT[outcome]}</p>
          {chosenFallacy && <p>You chose: {displayNameFor(chosenFallacy)}</p>}
          <p>Answer: {displayNameFor(argument.correctFallacy)}</p>
        </>
      )}
    </div>
  );
};

export default RoundResult;
