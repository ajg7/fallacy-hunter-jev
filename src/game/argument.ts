import type { FallacyId } from "./fallacies";

export interface Argument {
  text: string;
  correctFallacy: FallacyId;
}

export const ARGUMENT: Argument = {
  text: "Your argument's wrong because you are stupid!",
  correctFallacy: "ad-hominem",
};
