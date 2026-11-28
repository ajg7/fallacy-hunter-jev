import { describe, expect, it } from "vitest";
import { FALLACY_OPTIONS, fallacyForKey } from "./fallacies";

const EXPECTED = [
  { key: "1", id: "ad-hominem", displayName: "Ad hominem" },
  { key: "2", id: "straw-man", displayName: "Straw man" },
  { key: "3", id: "false-dilemma", displayName: "False dilemma" },
  { key: "4", id: "slippery-slope", displayName: "Slippery slope" },
  { key: "5", id: "appeal-to-authority", displayName: "Appeal to authority" },
  { key: "6", id: "hasty-generalization", displayName: "Hasty generalization" },
  { key: "7", id: "circular-reasoning", displayName: "Circular reasoning" },
  { key: "8", id: "red-herring", displayName: "Red herring" },
  { key: "9", id: "none", displayName: "No fallacy" },
];

describe("FALLACY_OPTIONS", () => {
  it("has nine fallacies", () => {
    expect(FALLACY_OPTIONS).toHaveLength(9);
  });

  it("uses keys 1 to 9 once each, in key order", () => {
    expect(FALLACY_OPTIONS.map((fallacy) => fallacy.key)).toEqual([
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9",
    ]);
  });

  it("has exactly one none fallacy, on key 9", () => {
    const none = FALLACY_OPTIONS.filter((fallacy) => fallacy.id === "none");
    expect(none).toHaveLength(1);
    expect(none[0]?.key).toBe("9");
  });

  it("matches the data model's id and display name for every key", () => {
    expect(FALLACY_OPTIONS).toEqual(EXPECTED);
  });
});

describe("fallacyForKey", () => {
  it.each(EXPECTED)("maps key $key to $id", (expected) => {
    expect(fallacyForKey(expected.key)).toEqual(expected);
  });

  it("maps key 3 to False dilemma", () => {
    expect(fallacyForKey("3")?.displayName).toBe("False dilemma");
  });

  it.each(["0", "a", " ", "10", ""])(
    "returns undefined for the non-fallacy key %j",
    (key) => {
      expect(fallacyForKey(key)).toBeUndefined();
    },
  );
});
