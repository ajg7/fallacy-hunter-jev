import type { FallacyOptions } from "@/game/fallacies";
import type { FC } from "react";
import { Button } from "../ui/button";

interface FallacyOptionsListProps {
  fallacies: readonly FallacyOptions[];
}

const FallacyOptionsList: FC<FallacyOptionsListProps> = ({ fallacies }) => {
  return (
    <ul aria-label="Fallacies" className="flex flex-wrap justify-center gap-4">
      {fallacies.map(({ displayName, key }) => (
        <li key={key}>
          <Button>{`${key} ${displayName}`}</Button>
        </li>
      ))}
    </ul>
  );
};

export default FallacyOptionsList;
