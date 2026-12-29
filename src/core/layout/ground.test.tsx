import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import "~/core/i18n/app";
import { AppFrame } from "./AppFrame";
import { AuthFrame } from "./AuthFrame";
import { LinkPageFrame } from "./LinkPageFrame";

/* ARCHITECTUUR 3.146: every frame stands on the warm paper of E, cards are white. */
describe("The ground of the frames (O.2)", () => {
  it("puts the app, a link page and the sign-in on the paper", () => {
    const { container } = render(
      <MemoryRouter>
        <AppFrame rail={<nav />} topBar={<header />}>
          <p>x</p>
        </AppFrame>
        <LinkPageFrame page="test-link">
          <p>x</p>
        </LinkPageFrame>
        <AuthFrame page="test-auth">
          <p>x</p>
        </AuthFrame>
      </MemoryRouter>,
    );
    const app = container.querySelector('[data-frame="app"]');
    const link = container.querySelector('[data-page="test-link"]');
    const auth = container.querySelector('[data-page="test-auth"]');
    for (const el of [app, link, auth]) {
      expect(el?.className.split(" ")).toContain("bg-surface-ground");
      expect(el?.className.split(" ")).not.toContain("bg-surface-sunken");
    }
  });
});
