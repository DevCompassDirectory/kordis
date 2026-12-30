import { describe, expect, it } from "vitest";
import { suggestions } from "./FaqSearch";
import { matches, normalize } from "./search";

describe("the search on Veelgestelde vragen", () => {
  it("ignores case, accents and extra spaces, and wants every word", () => {
    expect(normalize("  Beëindigen   AGENDA ")).toBe("beeindigen agenda");
    expect(matches("agenda koppel", "Hoe koppel ik mijn agenda?")).toBe(true);
    expect(matches("agenda xyz", "Hoe koppel ik mijn agenda?")).toBe(false);
    expect(matches("", "wat dan ook")).toBe(true);
  });

  it("splits the words to try on commas", () => {
    expect(suggestions("uitvraag, agenda ,, certificaat")).toEqual(["uitvraag", "agenda", "certificaat"]);
  });
});
