import { screen, within } from "@testing-library/react";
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
    expect(primaryAction("pilot")).toEqual({ key: "site.cta.pilot", to: "/contact" });
    expect(primaryAction("open")).toEqual({ key: "site.cta.open", to: "/registreren" });
  });

  it("goes to the pilot sign-up now, with the words of the setting", () => {
    renderUi(<PrimaryCta placement="test" />);
    expect(screen.getByRole("link", { name: "Meld je aan als pilot" })).toHaveAttribute("href", "/contact");
  });

  it("changes every primary action at once when the setting changes", async () => {
    vi.doMock("~/site/config", async (original) => ({ ...(await original<object>()), siteMode: "open" }));
    const { SiteFrame: OpenFrame } = await import("./SiteFrame");
    stubReducedMotion(true);
    renderUi(<OpenFrame>{null}</OpenFrame>);
    const links = screen.getAllByRole("link", { name: "Maak een account", hidden: true });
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
    for (const name of ["Functies", "Prijzen", "Leren", "Veelgestelde vragen", "Contact"]) {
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
    expect(screen.getByRole("link", { name: "Voor bedrijven" })).toHaveAttribute("href", "/voor-bedrijven");
    await user.keyboard("{Escape}");
    expect(audience).toHaveAttribute("aria-expanded", "false");

    const menu = screen.getByRole("button", { name: "Menu" });
    await user.click(menu);
    expect(screen.getByRole("button", { name: "Menu sluiten" })).toHaveAttribute("aria-expanded", "true");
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
