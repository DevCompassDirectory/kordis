// A date in a sentence never breaks at its hyphen (rule 8 of the pages): each date gets a span of its own, the
// text stays the same.
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { wholeDates } from "./wholeDates";

describe("wholeDates", () => {
  it("wraps each date in a span that does not break, and keeps the text", () => {
    const sentence =
      "Getekend op 24-12-2026, geldig van 11-01-2027 tot en met 18-01-2027.";
    const { container } = render(<p>{wholeDates(sentence)}</p>);
    const spans = [...container.querySelectorAll("span.whitespace-nowrap")];
    expect(spans.map((span) => span.textContent)).toEqual([
      "24-12-2026",
      "11-01-2027",
      "18-01-2027",
    ]);
    expect(container.textContent).toBe(sentence);
  });

  it("leaves a sentence without a date as it is", () => {
    expect(wholeDates("Nog niet getekend.")).toEqual(["Nog niet getekend."]);
  });
});
