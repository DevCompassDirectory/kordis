import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import app from "~/core/i18n/locales/nl/app.json";
import askAnswer from "~/core/i18n/locales/nl/askAnswer.json";
import planBoard from "~/core/i18n/locales/nl/planBoard.json";
import project from "~/core/i18n/locales/nl/project.json";
import site from "~/core/i18n/locales/nl/site.json";
import team from "~/core/i18n/locales/nl/team.json";
import { stubReducedMotion } from "~/test/browser";
import { renderUi } from "~/test/render";
import { AppExample } from "./AppExample";
import { MiniBoard } from "./MiniBoard";
import { SiteWindow } from "./SiteWindow";
import { TeamWindow } from "./TeamWindow";

describe("the windows of the app on the site (B.8, O.15)", () => {
  it("is an image with a label, or hidden when the text next to it says the same, and always says Voorbeeld", () => {
    const { container } = renderUi(
      <>
        <TeamWindow />
        <TeamWindow decorative />
        <SiteWindow title="Festival Zuid">
          <p>werkvlak</p>
        </SiteWindow>
      </>,
    );
    const windows = [...container.querySelectorAll<HTMLElement>("[data-window]")];
    expect(windows).toHaveLength(3);
    for (const window of windows) {
      const labelled = window.getAttribute("role") === "img" && Boolean(window.getAttribute("aria-label"));
      expect(labelled || window.getAttribute("aria-hidden") === "true").toBe(true);
      expect(window.querySelector("[data-example-label]")).toHaveTextContent("Voorbeeld");
    }
    expect(screen.getByRole("img", { name: "Voorbeeld van Inplannen in Kordis" })).toBe(windows[0]);
  });

  it("puts every example from the app in a window, out of reach of the keyboard", () => {
    stubReducedMotion(true);
    for (const name of ["project-dossiers", "question", "outcomes", "passport", "terms", "foreign"] as const) {
      const { container, unmount } = renderUi(<AppExample name={name} />);
      expect(container.querySelector("[data-example] [data-window]")).not.toBeNull();
      expect(container.querySelector("[data-example] [inert]")).not.toBeNull();
      unmount();
    }
    const { container } = renderUi(<AppExample name="project-dossiers" />);
    expect(screen.getByRole("img", { name: "Voorbeeld van de dossiers van een project in Kordis" })).toBeInTheDocument();
    expect(container.querySelector("[data-current]")?.textContent).toBe("Dossiers");
  });

  it("draws Inplannen of Festival Zuid: the side bar, the tab, three shifts and Wie kan", () => {
    const { container } = renderUi(<TeamWindow />);
    expect(container.querySelector("[data-mini-side] [data-current]")).toHaveTextContent("Projecten");
    expect([...container.querySelectorAll("[data-current]")].map((node) => node.textContent)).toContain("Inplannen");
    expect(container.querySelectorAll("[data-shift]")).toHaveLength(3);
    expect(container.querySelectorAll("[data-slot=open]")).toHaveLength(1);
    expect(container.querySelector("[data-slot=open]")).toHaveTextContent("Open plek");
    expect(container.querySelector("[data-shift]")).toHaveTextContent("4 van 4");
    const who = container.querySelector<HTMLElement>("[data-who-can]")!;
    expect(who).toHaveTextContent("Wie kan");
    expect(within(who).getByText("ja op vr, za · vast tot di 12 jan")).toBeInTheDocument();
    expect(within(who).getByText("via Alexandra Vlad · ja op za")).toBeInTheDocument();
    expect(within(who).getByText("Nog geen antwoord")).toBeInTheDocument();
  });

  it("draws the board of a week that scrolls sideways, with Twee keer ingepland not in red", () => {
    const { container } = renderUi(<MiniBoard />);
    expect(screen.getByRole("region", { name: "Voorbeeld van het Planbord, schuif opzij voor de hele week" })).toHaveAttribute("tabindex", "0");
    expect(container.querySelectorAll("[data-board-row]")).toHaveLength(6);
    const double = container.querySelector<HTMLElement>("[data-bar=double]")!;
    expect(double).toHaveTextContent("Festival Zuid");
    expect(double.className).not.toMatch(/alert|danger|red/);
    expect(container.querySelector("[data-board-legend]")).toHaveTextContent("VastVoorlopigOpen plekTwee keer ingepland");
  });

  it("uses the same words as the app where the app has them (ARCHITECTUUR)", () => {
    const same: Array<[keyof typeof site, string]> = [
      ["example.nav.start", app["nav.start"]],
      ["example.nav.projects", app["nav.projects"]],
      ["example.nav.board", app["nav.planBoard"]],
      ["example.nav.agenda", app["nav.agenda"]],
      ["example.nav.network", app["nav.network"]],
      ["example.nav.dossiers", app["nav.dossiers"]],
      ["example.tab.setup", project["steps.setup"]],
      ["example.tab.ask", project["steps.ask"]],
      ["example.tab.team", project["steps.team"]],
      ["example.state.open", team["place.open"]],
      ["example.noAnswer", askAnswer["state.open"]],
      ["example.via", planBoard["row.supplier"]],
    ];
    for (const [key, word] of same) expect(site[key], key).toBe(word);
  });
});
