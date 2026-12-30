import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import "~/core/i18n/app";
import { AccountMenu } from "./AccountMenu";

describe("AccountMenu (O.39)", () => {
  it("shows your name, then Instellingen, Account, Licht or Donker, a line and Uitloggen", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <AccountMenu name="Ilse Verhoef" settingsHref="/instellingen" onSignOut={() => undefined} />
      </MemoryRouter>,
    );
    await user.click(screen.getByRole("button", { name: "Je account" }));
    const menu = screen.getByRole("menu", { name: "Ingelogd als Ilse Verhoef" });
    const items = within(menu)
      .getAllByRole("menuitem")
      .map((item) => item.textContent);
    expect(items.slice(0, 2)).toEqual(["Instellingen", "Account"]);
    expect(["Licht", "Donker"]).toContain(items[2]);
    expect(items[3]).toBe("Uitloggen");
    expect(within(menu).getByRole("separator").nextElementSibling).toBe(within(menu).getByRole("menuitem", { name: "Uitloggen" }));
  });
});
