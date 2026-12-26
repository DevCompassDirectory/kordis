// Prose (A17 8, D3): the site keeps the size of an article; a document inside the app is set in the running text
// of the app, with headings no larger than the head of its card (rules 5 and 11 of the pages).
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Prose } from "./Prose";

const classesOf = (size?: "site" | "app") => {
  const { container } = render(
    <Prose size={size}>
      <h2>1. Partijen</h2>
      <p>Tekst</p>
    </Prose>,
  );
  const prose = container.querySelector<HTMLElement>("[data-prose]")!;
  return { size: prose.dataset.prose, classes: prose.className.split(" ") };
};

describe("Prose", () => {
  it("keeps the size of the site by default", () => {
    const { size, classes } = classesOf();
    expect(size).toBe("site");
    expect(classes).toEqual(
      expect.arrayContaining([
        "text-[17px]",
        "leading-[1.7]",
        "[&_h2]:text-[26px]",
      ]),
    );
  });

  it("sets a document in the app at 14px/22, with a heading of 14px/20 and a subheading of 13px/20", () => {
    const { size, classes } = classesOf("app");
    expect(size).toBe("app");
    expect(classes).toEqual(
      expect.arrayContaining([
        "text-[14px]",
        "leading-[22px]",
        "[&_p+p]:mt-3",
        "[&_h2]:mt-6",
        "[&_h2]:mb-1.5",
        "[&_h2]:text-[14px]",
        "[&_h2]:leading-5",
        "[&_h2]:font-semibold",
        "[&_h3]:text-[13px]",
        "[&_h3]:leading-5",
        "[&_h3]:font-semibold",
        "[&_code]:text-[13px]",
        "[&_table]:text-[13px]",
      ]),
    );
    // Nothing of the size of an article, and no running text of 15px.
    expect(classes.filter((c) => /text-\[(15|17|19|26)px\]/.test(c))).toEqual(
      [],
    );
  });
});
