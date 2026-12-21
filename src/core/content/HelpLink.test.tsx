// HelpLink (step 1.1, COMPONENTS 4.12): a published article in Uitleg, in a new tab; otherwise nothing.
import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderUi } from "~/test/render";
import { HelpLink } from "./HelpLink";
import { learnTitle } from "./learnIndex";

describe("HelpLink", () => {
  it("links to a published article with its title, in a new tab", () => {
    const title = learnTitle("twijfel");
    expect(title).toBeTruthy();
    renderUi(<HelpLink article="twijfel" />);
    const link = screen.getByRole("link", { name: `Uitleg: ${title}` });
    expect(link.getAttribute("href")).toBe("/blog/twijfel");
    expect(link.getAttribute("target")).toBe("_blank");
  });

  it("shows nothing for an article that does not exist or is a concept", () => {
    const { container } = renderUi(<HelpLink article="bestaat-niet" />);
    expect(container.textContent).toBe("");
  });
});
