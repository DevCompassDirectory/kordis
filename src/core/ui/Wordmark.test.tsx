// The wordmark (DESIGN-SITE 3, O.5): the sign of homepage E and the word Kordis, linking to Home.
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { Wordmark } from "./Wordmark";

describe("Wordmark", () => {
  it("links to the given address with the label of site.brand.home", () => {
    render(
      <MemoryRouter>
        <Wordmark to="/" />
      </MemoryRouter>,
    );
    const link = screen.getByRole("link");
    expect(link.getAttribute("href")).toBe("/");
    expect(link.getAttribute("aria-label")).toBe("Kordis, naar de voorpagina");
    expect(link.textContent).toBe("Kordis");
  });

  it("draws the sign as a purple square with a K in lines, hidden from screen readers", () => {
    const { container } = render(
      <MemoryRouter>
        <Wordmark to="/" />
      </MemoryRouter>,
    );
    const sign = container.querySelector("svg[data-sign]");
    expect(sign?.getAttribute("aria-hidden")).toBe("true");
    expect(sign?.querySelector("rect")?.getAttribute("class")).toContain("fill-interactive");
    expect(sign?.querySelector("path")?.getAttribute("class")).toContain("stroke-on-interactive");
  });
});
