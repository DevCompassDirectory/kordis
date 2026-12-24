import { act, fireEvent, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { stubReducedMotion } from "~/test/browser";
import { renderUi } from "~/test/render";
import { siteNavigation } from "./navigation";
import { PrimaryCta, primaryAction } from "./PrimaryCta";
import { SiteFrame } from "./SiteFrame";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.doUnmock("~/site/config");
  vi.resetModules();
  localStorage.clear();
  delete document.documentElement.dataset.theme;
});

describe("PrimaryCta", () => {
  it("follows the setting: the pilot sign-up during the pilot, registering after", () => {
    expect(primaryAction("pilot")).toEqual({
      key: "site.cta.pilot",
      to: "/pilot",
    });
    expect(primaryAction("open")).toEqual({
      key: "site.cta.open",
      to: "/registreren",
    });
  });

  it("goes to the pilot sign-up now, with the words of the setting", () => {
    renderUi(<PrimaryCta placement="test" />);
    expect(screen.getByRole("link", { name: "Meld je aan als pilot" })).toHaveAttribute("href", "/pilot");
  });

  it("changes every primary action at once when the setting changes", async () => {
    vi.doMock("~/site/config", async (original) => ({
      ...(await original<object>()),
      siteMode: "open",
    }));
    const { SiteFrame: OpenFrame } = await import("./SiteFrame");
    stubReducedMotion(true);
    renderUi(<OpenFrame>{null}</OpenFrame>);
    const links = screen.getAllByRole("link", {
      name: "Maak een account",
      hidden: true,
    });
    expect(links.length).toBeGreaterThanOrEqual(2);
    for (const link of links) expect(link).toHaveAttribute("href", "/registreren");
    expect(screen.queryByText("Meld je aan als pilot")).toBeNull();
  });
});

describe("SiteFrame", () => {
  it("has the links of the header, the five legal pages, and one main", () => {
    stubReducedMotion(true);
    renderUi(
      <SiteFrame>
        <p>inhoud</p>
      </SiteFrame>,
    );
    expect(screen.getByRole("main")).toHaveTextContent("inhoud");
    const header = screen.getAllByRole("navigation", { name: "Hoofdmenu" })[0]!;
    expect(within(header).getByRole("button", { name: "Functies" })).toBeInTheDocument();
    for (const name of ["Prijzen", "Backstage", "Veelgestelde vragen", "Contact"]) {
      expect(within(header).getByRole("link", { name })).toBeInTheDocument();
    }
    const legal = screen.getByRole("navigation", { name: "Juridisch" });
    expect(within(legal).getAllByRole("link")).toHaveLength(5);
    expect(screen.getByRole("link", { name: "Kordis, naar de voorpagina" })).toHaveAttribute("href", "/");
  });

  it("puts the blog in the menu only from three posts", () => {
    expect(siteNavigation(2).some((item) => item.key === "site.nav.blog")).toBe(false);
    expect(siteNavigation(3).some((item) => item.key === "site.nav.blog")).toBe(true);
  });

  it("opens Voor wie and the menu with the keyboard, and Escape shuts them", async () => {
    stubReducedMotion(true);
    const { user } = renderUi(<SiteFrame>{null}</SiteFrame>);
    const audience = screen.getByRole("button", { name: "Voor wie" });
    expect(audience).toHaveAttribute("aria-expanded", "false");
    audience.focus();
    await user.keyboard("{Enter}");
    expect(audience).toHaveAttribute("aria-expanded", "true");
    expect(screen.getAllByRole("link", { name: /Voor bedrijven/ })[0]).toHaveAttribute("href", "/voor-bedrijven");
    await user.keyboard("{Escape}");
    expect(audience).toHaveAttribute("aria-expanded", "false");

    const menu = screen.getByRole("button", { name: "Menu" });
    await user.click(menu);
    expect(screen.getByRole("button", { name: "Menu sluiten" })).toHaveAttribute("aria-expanded", "true");
  });

  it("starts with the link Naar de inhoud, to the main part of the page (V.18)", async () => {
    stubReducedMotion(true);
    const { user } = renderUi(<SiteFrame>{null}</SiteFrame>);
    await user.tab();
    const skip = screen.getByRole("link", { name: "Naar de inhoud" });
    expect(skip).toHaveFocus();
    expect(skip).toHaveAttribute("href", "#inhoud");
    expect(screen.getByRole("main")).toHaveAttribute("id", "inhoud");
  });

  it("gives the focus back to the button after Escape, and closes a menu when the focus leaves it (V.18)", async () => {
    stubReducedMotion(true);
    const { user } = renderUi(
      <SiteFrame>
        <button type="button">verder</button>
      </SiteFrame>,
    );
    const audience = screen.getByRole("button", { name: "Voor wie" });
    await user.click(audience);
    screen.getAllByRole("link", { name: /Voor bedrijven/ })[0]!.focus();
    await user.keyboard("{Escape}");
    expect(audience).toHaveAttribute("aria-expanded", "false");
    expect(audience).toHaveFocus();

    await user.click(audience);
    expect(audience).toHaveAttribute("aria-expanded", "true");
    const link = screen.getAllByRole("link", { name: /Voor bedrijven/ })[0]!;
    act(() => {
      fireEvent.focusOut(link, { relatedTarget: screen.getByRole("button", { name: "verder" }) });
    });
    expect(audience).toHaveAttribute("aria-expanded", "false");
  });

  it("opens the large menu of Functies, with the overview and every function linked to its part", async () => {
    stubReducedMotion(true);
    const { user, container } = renderUi(<SiteFrame>{null}</SiteFrame>);
    const button = screen.getByRole("button", { name: "Functies" });
    button.focus();
    await user.keyboard("{Enter}");
    expect(button).toHaveAttribute("aria-expanded", "true");
    const menu = container.querySelector<HTMLElement>("[data-menu=features]")!;
    expect(within(menu).getByRole("link", { name: /Alle functies/ })).toHaveAttribute("href", "/functies");
    const core = menu.querySelector<HTMLElement>("[data-menu-module=core]")!;
    const planning = menu.querySelector<HTMLElement>("[data-menu-module=planning]")!;
    expect(within(core).getByRole("link", { name: "Mensen en dossiers" })).toHaveAttribute("href", "/functies/mensen-en-dossiers");
    expect(within(planning).getByRole("link", { name: "Planning" })).toHaveAttribute("href", "/functies/planning");
    const anchored = (box: HTMLElement) =>
      within(box)
        .getAllByRole("link")
        .filter((link) => link.getAttribute("href")!.includes("#"));
    expect(anchored(core)).toHaveLength(12);
    expect(anchored(planning)).toHaveLength(10);
    expect(within(planning).getByText("Hier werken we aan")).toBeInTheDocument();
    const later = within(menu)
      .getAllByRole("link")
      .filter((link) => link.getAttribute("href")!.startsWith("/functies#"));
    expect(later).toHaveLength(6);
    expect(menu.textContent).not.toMatch(/€|\d{4}/);
    await user.keyboard("{Escape}");
    expect(button).toHaveAttribute("aria-expanded", "false");
  });

  it("gives every page under Voor wie an icon and a short line", async () => {
    stubReducedMotion(true);
    const { user } = renderUi(<SiteFrame>{null}</SiteFrame>);
    await user.click(screen.getByRole("button", { name: "Voor wie" }));
    const link = screen.getAllByRole("link", { name: /Voor bedrijven/ })[0]!;
    expect(link.querySelector("svg")).not.toBeNull();
    expect(link).toHaveTextContent("Zzp'ers inhuren en per project vastleggen.");
  });

  it("switches the theme and remembers it under kordis-theme", async () => {
    stubReducedMotion(true);
    const { user } = renderUi(<SiteFrame>{null}</SiteFrame>);
    await user.click(screen.getByRole("button", { name: "Wissel tussen licht en donker" }));
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(localStorage.getItem("kordis-theme")).toBe("dark");
    await user.click(screen.getByRole("button", { name: "Wissel tussen licht en donker" }));
    expect(localStorage.getItem("kordis-theme")).toBe("light");
  });
});
