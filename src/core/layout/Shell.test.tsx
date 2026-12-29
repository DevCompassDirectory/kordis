import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";
import "~/core/i18n/app";
import { AccountMenu } from "./AccountMenu";
import { AppFrame } from "./AppFrame";
import { PageShell } from "./PageShell";
import { Rail } from "./Rail";
import { TopBar } from "./TopBar";

const rail = (
  <Rail
    home="/start"
    switcher={null}
    groups={[
      {
        key: "work",
        label: "Werk",
        items: [
          {
            label: "Projecten",
            icon: null,
            href: "/projecten",
            active: true,
            count: 3,
          },
        ],
      },
    ]}
    footer={[]}
    collapsed={false}
    onToggle={() => undefined}
  />
);

function frame(
  title: string,
  onSignOut = () => undefined,
  path = "/projecten/p1",
  section = { label: "Projecten", href: "/projecten" },
) {
  const user = userEvent.setup();
  render(
    <MemoryRouter initialEntries={[path]}>
      <AppFrame
        rail={rail}
        topBar={
          <TopBar
            section={section}
            newActions={[
              { label: "Project aanmaken", href: "/projecten/nieuw" },
            ]}
            account={
              <AccountMenu
                name="Pascal Meers"
                settingsHref="/instellingen"
                onSignOut={onSignOut}
              />
            }
          />
        }
      >
        <PageShell title={title} primaryAction={null}>
          <p>inhoud</p>
        </PageShell>
      </AppFrame>
    </MemoryRouter>,
  );
  return user;
}

describe("The shell (D.5, ARCHITECTUUR 3.114)", () => {
  it("shows the path: the part of the menu, then the title the page sets", () => {
    frame("Andre Rieu");
    const path = screen.getByRole("navigation", { name: "Waar je bent" });
    expect(
      within(path)
        .getByRole("link", { name: "Projecten" })
        .getAttribute("href"),
    ).toBe("/projecten");
    expect(
      within(path).getByText("Andre Rieu").getAttribute("aria-current"),
    ).toBe("page");
  });

  it("shows only the part when the page is the part itself", () => {
    frame("Projecten");
    const path = screen.getByRole("navigation", { name: "Waar je bent" });
    expect(within(path).queryByRole("link")).toBeNull();
    expect(
      within(path).getByText("Projecten").getAttribute("aria-current"),
    ).toBe("page");
  });

  it("shows only the part on the page of the part itself, also when its title says it in other words", () => {
    frame("Werk-paspoort", undefined, "/paspoort", {
      label: "Paspoort",
      href: "/paspoort",
    });
    const path = screen.getByRole("navigation", { name: "Waar je bent" });
    expect(path).toHaveTextContent("Paspoort");
    expect(path).not.toHaveTextContent("Werk-paspoort");
    expect(within(path).queryByRole("link")).toBeNull();
    expect(
      within(path).getByText("Paspoort").getAttribute("aria-current"),
    ).toBe("page");
  });

  it("gives the button for the menu the edge of the + button", () => {
    frame("Projecten");
    const open = screen.getByRole("button", { name: "Menu openen" });
    const plus = screen.getByRole("button", { name: "Nieuw" });
    for (const name of [
      "border",
      "border-border-subtle",
      "bg-surface",
      "size-8",
      "rounded-md",
    ]) {
      expect(open.className.split(" ")).toContain(name);
      expect(plus.className.split(" ")).toContain(name);
    }
  });

  it("opens the + with what the role may make", async () => {
    const user = frame("Projecten");
    await user.click(screen.getByRole("button", { name: "Nieuw" }));
    expect(
      screen.getByRole("menuitem", { name: "Project aanmaken" }),
    ).toBeTruthy();
  });

  it("opens the menu on a phone, closes it with Escape, and gives the focus back to the button", async () => {
    const user = frame("Projecten");
    const open = screen.getByRole("button", { name: "Menu openen" });
    expect(
      document.querySelector("[data-menu]")?.getAttribute("data-menu"),
    ).toBe("closed");
    await user.click(open);
    expect(
      document.querySelector("[data-menu]")?.getAttribute("data-menu"),
    ).toBe("open");
    expect(
      document.querySelector("[data-menu]")!.contains(document.activeElement),
    ).toBe(true);
    await user.keyboard("{Escape}");
    expect(
      document.querySelector("[data-menu]")?.getAttribute("data-menu"),
    ).toBe("closed");
    expect(open).toHaveFocus();
  });

  it("signs out from the menu of your account", async () => {
    const out = vi.fn();
    const user = frame("Projecten", out);
    await user.click(screen.getByRole("button", { name: "Je account" }));
    expect(screen.getByRole("menuitem", { name: "Instellingen" })).toBeTruthy();
    await user.click(screen.getByRole("menuitem", { name: "Uitloggen" }));
    expect(out).toHaveBeenCalledOnce();
  });

  it("says in the menu of your account who is signed in, with a line above Uitloggen", async () => {
    const user = frame("Projecten");
    await user.click(screen.getByRole("button", { name: "Je account" }));
    const menu = screen.getByRole("menu", {
      name: "Ingelogd als Pascal Meers",
    });
    expect(within(menu).getAllByRole("menuitem")[0]).toHaveTextContent(
      "Instellingen",
    );
    expect(within(menu).getByRole("separator").nextElementSibling).toBe(
      screen.getByRole("menuitem", { name: "Uitloggen" }),
    );
  });

  it("shows a count in the rail as a purple badge (O.6)", () => {
    frame("Projecten");
    const item = document.querySelector("[data-rail-item]")!;
    expect(item.textContent).toContain("3");
    expect(item.querySelector(".bg-interactive")).toBeTruthy();
  });
});
