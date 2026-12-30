import { act, fireEvent, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { stubReducedMotion } from "~/test/browser";
import { renderUi } from "~/test/render";
import { footerNavigation, sheetNavigation, siteNavigation } from "./navigation";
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
    // The header of E has no primary action (B.4): two places on a page change together.
    const { PrimaryCta: OpenCta } = await import("./PrimaryCta");
    stubReducedMotion(true);
    renderUi(
      <>
        <OpenCta placement="home-intro" />
        <OpenCta placement="home-end" />
      </>,
    );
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
  it("has the four links of the header and Inloggen, the switch, and no primary action", () => {
    stubReducedMotion(true);
    renderUi(
      <SiteFrame>
        <p>inhoud</p>
      </SiteFrame>,
    );
    expect(screen.getByRole("main")).toHaveTextContent("inhoud");
    const header = screen.getAllByRole("navigation", { name: "Hoofdmenu" })[0]!;
    expect(within(header).queryByRole("link", { name: "Zo werkt het" })).toBeNull();
    expect(within(header).getByRole("button", { name: "Functies" })).toBeInTheDocument();
    expect(within(header).getByRole("button", { name: "Voor wie" })).toBeInTheDocument();
    expect(within(header).getByRole("link", { name: "Prijzen" })).toHaveAttribute("href", "/prijzen");
    expect(within(header).getAllByRole("link", { name: "Inloggen" })[0]).toHaveAttribute("href", "/inloggen");
    expect(within(header).getByRole("button", { name: "Wissel tussen licht en donker" })).toBeInTheDocument();
    expect(within(header).getByRole("link", { name: "Backstage" })).toHaveAttribute("href", "/blog");
    for (const name of ["Veelgestelde vragen", "Contact"]) expect(within(header).queryByRole("link", { name })).toBeNull();
    expect(document.querySelector("header [data-cta]")).toBeNull();
    expect(screen.getByRole("banner")).not.toHaveClass("sticky");
    expect(screen.getAllByRole("link", { name: "Kordis, naar de voorpagina" })[0]).toHaveAttribute("href", "/");
  });

  it("has a footer of four columns with the anchors of Home, Voor wie and all five legal pages", () => {
    stubReducedMotion(true);
    renderUi(<SiteFrame>{null}</SiteFrame>);
    const footer = screen.getByRole("contentinfo");
    expect(within(footer).getByText("Planning en afspraken voor de evenementensector.")).toBeInTheDocument();
    const kordis = within(footer).getByRole("navigation", { name: "Kordis" });
    const routes = Object.fromEntries(
      within(kordis)
        .getAllByRole("link")
        .map((link) => [link.textContent, link.getAttribute("href")]),
    );
    expect(routes).toMatchObject({
      "Zo werkt het": "/#hoe",
      Planbord: "/#planbord",
      "Het dossier": "/#dossier",
      "De pilot": "/#pilot",
      Prijzen: "/prijzen",
      "Veelgestelde vragen": "/veelgestelde-vragen",
      Contact: "/contact",
    });
    expect(within(within(footer).getByRole("navigation", { name: "Voor wie" })).getAllByRole("link")).toHaveLength(3);
    const legal = within(footer).getByRole("navigation", { name: "Juridisch" });
    expect(
      within(legal)
        .getAllByRole("link")
        .map((link) => link.textContent),
    ).toEqual(["Voorwaarden", "Privacy", "Impressum", "Verwerkersovereenkomst", "Cookies"]);
    expect(footer).toHaveTextContent("Kordis is een handelsnaam van Meers EventSupport.");
  });

  it("names the link to #pilot after the setting, and puts Backstage in the header, the sheet and the footer only from three articles", () => {
    const pilot = (mode: "pilot" | "open") => footerNavigation(0, mode)[0]!.children.find((link) => link.to === "/#pilot")!.key;
    expect(pilot("pilot")).toBe("site.footer.pilot");
    expect(pilot("open")).toBe("site.footer.pilot.open");
    expect(sheetNavigation(2).some((item) => item.key === "site.nav.blog")).toBe(false);
    expect(sheetNavigation(3).some((item) => item.key === "site.nav.blog")).toBe(true);
    expect(siteNavigation(2).some((item) => item.key === "site.nav.blog")).toBe(false);
    expect(siteNavigation(3).map((item) => item.key)).toEqual(["site.nav.features", "site.nav.audience", "site.nav.pricing", "site.nav.blog"]);
    expect(sheetNavigation(3).filter((item) => item.key === "site.nav.blog")).toHaveLength(1);
    expect(footerNavigation(3)[0]!.children.some((link) => link.key === "site.nav.blog")).toBe(true);
    expect(footerNavigation(2)[0]!.children.some((link) => link.key === "site.nav.blog")).toBe(false);
  });

  it("opens the sheet Menu; Escape closes it and gives the focus back, a link closes it", async () => {
    stubReducedMotion(true);
    const { user } = renderUi(<SiteFrame>{null}</SiteFrame>);
    const menu = screen.getByRole("button", { name: "Menu" });
    await user.click(menu);
    expect(screen.getByRole("button", { name: "Menu sluiten" })).toHaveAttribute("aria-expanded", "true");
    const sheet = document.querySelector<HTMLElement>("[data-sheet]")!;
    expect(sheet).not.toHaveAttribute("hidden");
    for (const name of ["Zo werkt het", "Voor bedrijven", "Veelgestelde vragen", "Contact"])
      expect(within(sheet).getByRole("link", { name })).toBeInTheDocument();
    within(sheet).getByRole("link", { name: "Contact" }).focus();
    await user.keyboard("{Escape}");
    expect(menu).toHaveAttribute("aria-expanded", "false");
    expect(menu).toHaveFocus();

    await user.click(menu);
    await user.click(within(sheet).getByRole("link", { name: "Veelgestelde vragen" }));
    expect(menu).toHaveAttribute("aria-expanded", "false");
    expect(sheet).toHaveAttribute("hidden");
  });

  it("opens Voor wie with the keyboard as a small sheet of three plain links, and Escape shuts it", async () => {
    stubReducedMotion(true);
    const { user } = renderUi(<SiteFrame>{null}</SiteFrame>);
    const audience = screen.getByRole("button", { name: "Voor wie" });
    audience.focus();
    await user.keyboard("{Enter}");
    expect(audience).toHaveAttribute("aria-expanded", "true");
    const link = screen.getAllByRole("link", { name: "Voor bedrijven" })[0]!;
    expect(link).toHaveAttribute("href", "/voor-bedrijven");
    expect(link.querySelector("svg")).toBeNull();
    link.focus();
    await user.keyboard("{Escape}");
    expect(audience).toHaveAttribute("aria-expanded", "false");
    expect(audience).toHaveFocus();
  });

  it("opens Functies as a small sheet with Zo werkt het, Alle functies and the pages of the modules, and a link shuts it", async () => {
    stubReducedMotion(true);
    const { user } = renderUi(<SiteFrame>{null}</SiteFrame>);
    const features = screen.getByRole("button", { name: "Functies" });
    await user.click(features);
    expect(features).toHaveAttribute("aria-expanded", "true");
    const sheet = document.getElementById(features.getAttribute("aria-controls")!)!;
    expect(
      within(sheet)
        .getAllByRole("link")
        .map((link) => [link.textContent, link.getAttribute("href")]),
    ).toEqual([
      ["Zo werkt het", "/#hoe"],
      ["Alle functies", "/functies"],
      ["Mensen en dossiers", "/functies/mensen-en-dossiers"],
      ["Planning", "/functies/planning"],
    ]);
    await user.click(within(sheet).getByRole("link", { name: "Planning" }));
    expect(features).toHaveAttribute("aria-expanded", "false");
  });

  it("starts with the link Naar de inhoud, to main, where the opening of the page stands", async () => {
    stubReducedMotion(true);
    const { user } = renderUi(
      <SiteFrame>
        <section>
          <h1>Van een vraag aan je ploeg tot een rond project.</h1>
        </section>
      </SiteFrame>,
    );
    await user.tab();
    const skip = screen.getByRole("link", { name: "Naar de inhoud" });
    expect(skip).toHaveFocus();
    expect(skip).toHaveAttribute("href", "#inhoud");
    const main = screen.getByRole("main");
    expect(main).toHaveAttribute("id", "inhoud");
    expect(within(main).getByRole("heading", { level: 1 })).toBeInTheDocument();
    expect(within(screen.getByRole("banner")).queryByRole("heading", { level: 1 })).toBeNull();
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

describe("Terug naar boven", () => {
  it("is not there at the top, comes after three quarters of a screen, and takes you back to the content", async () => {
    stubReducedMotion(true);
    let y = 0;
    const scrollTo = vi.fn();
    vi.stubGlobal("scrollTo", scrollTo);
    // At once, and with no frame left waiting, as when the browser has drawn it.
    vi.stubGlobal("requestAnimationFrame", (run: FrameRequestCallback) => {
      run(0);
      return 0;
    });
    Object.defineProperty(window, "scrollY", { configurable: true, get: () => y });
    Object.defineProperty(window, "innerHeight", { configurable: true, get: () => 800 });
    const { user, container } = renderUi(<SiteFrame>{null}</SiteFrame>);
    const scroll = (to: number) => {
      y = to;
      act(() => void fireEvent.scroll(window));
    };
    expect(container.querySelector("[data-back-to-top]")).toBeNull();
    scroll(500);
    expect(container.querySelector("[data-back-to-top]")).toBeNull();
    scroll(700);
    await user.click(screen.getByRole("button", { name: "Terug naar boven" }));
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "auto" });
    expect(document.activeElement).toBe(screen.getByRole("main"));
    scroll(0);
    expect(container.querySelector("[data-back-to-top]")).toBeNull();
    delete (window as { scrollY?: number }).scrollY;
    delete (window as { innerHeight?: number }).innerHeight;
  });
});

describe("the pages of logging in (O.30)", () => {
  it("puts the Planbord beside the page, as decoration that a keyboard and a screen reader skip", async () => {
    const { AuthAside } = await import("./AuthAside");
    const { container } = renderUi(<AuthAside />);
    const aside = container.querySelector("[data-auth-aside]")!;
    expect(aside).toHaveTextContent("Planning en afspraken voor de evenementensector.");
    const board = aside.querySelector("[data-board]")!;
    expect(board.getAttribute("aria-hidden")).toBe("true");
    expect(aside.querySelector("[tabindex], a, button")).toBeNull();
    expect(aside.querySelector("[data-board-legend]")).toBeNull();
    expect(aside.className).toMatch(/hidden/);
  });
});
