export type FallacyKey = "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9";

export type FallacyId =
  | "ad-hominem"
  | "straw-man"
  | "false-dilemma"
  | "slippery-slope"
  | "appeal-to-authority"
  | "hasty-generalization"
  | "circular-reasoning"
  | "red-herring"
  | "none";

export interface FallacyOptions {
  id: FallacyId;
  key: FallacyKey;
  displayName: string;
}

export const FALLACY_OPTIONS: readonly FallacyOptions[] = [
  {
    id: "ad-hominem",
    key: "1",
    displayName: "Ad hominem",
  },
  {
    id: "straw-man",
    key: "2",
    displayName: "Straw man",
  },
  {
    id: "false-dilemma",
    key: "3",
    displayName: "False dilemma",
  },
  {
    id: "slippery-slope",
    key: "4",
    displayName: "Slippery slope",
  },
  {
    id: "appeal-to-authority",
    key: "5",
    displayName: "Appeal to authority",
  },
  {
    id: "hasty-generalization",
    key: "6",
    displayName: "Hasty generalization",
  },
  {
    id: "circular-reasoning",
    key: "7",
    displayName: "Circular reasoning",
  },
  {
    id: "red-herring",
    key: "8",
    displayName: "Red herring",
  },
  {
    id: "none",
    key: "9",
    displayName: "No fallacy",
  },
];
export const fallacyForKey = (
  fallacyKey: string,
): FallacyOptions | undefined => {
  return FALLACY_OPTIONS.find(({ key }) => key === fallacyKey);
};
