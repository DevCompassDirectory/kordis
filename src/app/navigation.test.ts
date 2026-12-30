// The check of step 0.6: the navigation per kind of company matches COMPONENTS 5.4.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import app from "~/core/i18n/locales/nl/app.json";
import type { ActiveParty } from "~/core/auth/activeParty";
import { paths } from "~/core/routing/paths";
import { buildNavigation, builtPages, startOf, visibleNavigation } from "./navigation";

const party = (extra: Partial<ActiveParty>): ActiveParty => ({
  orgId: "o1",
  name: "Stagelight BV",
  kind: "company",
  canHostProjects: true,
  role: "owner",
  entitlements: ["core"],
  ...extra,
});

const labels = (p: ActiveParty) => buildNavigation(p).map((item) => [item.group, app[item.labelKey.slice(4) as keyof typeof app]] as const);

const everyone = [
  ["everyone", "Berichten"],
  ["everyone", "Te ondertekenen"],
  ["footer", "Instellingen"],
] as const;

describe("the navigation per kind of company (O.38, COMPONENTS 5.4)", () => {
  it("a company: no Uitvragen (a tab of the project) and no Meldingen (behind the bell)", () => {
    expect(labels(party({}))).toEqual([
      ["home", "Startpunt"],
      ...["Projecten", "Planbord", "Agenda"].map((l) => ["plan", l]),
      ...["Netwerk", "Dossiers"].map((l) => ["people", l]),
      ["everyone", "Paspoort"],
      ...everyone,
    ]);
  });

  it("a sole trader: the passport is the start until his Startpunt is built, Voorwaarden under Voor jou", () => {
    const p = party({ kind: "sole_trader", canHostProjects: false, entitlements: [] });
    expect(labels(p)).toEqual([
      ["home", "Paspoort"],
      ...["Uitvragen", "Klussen", "Agenda", "Opdrachtgevers"].map((l) => ["work", l]),
      ["everyone", "Voorwaarden"],
      ...everyone,
    ]);
    expect(buildNavigation(p).find((i) => i.icon === "terms")?.route).toBe("ownTerms");
    expect(buildNavigation(p).find((i) => i.labelKey === "app.nav.inquiries")?.route).toBe("myInquiries");
  });

  it("a sole trader who hires gets the group Inhuren in the same navigation", () => {
    const p = party({ kind: "sole_trader", canHostProjects: true, entitlements: [] });
    expect(labels(p)).toEqual([
      ["home", "Paspoort"],
      ...["Uitvragen", "Klussen", "Agenda", "Opdrachtgevers"].map((l) => ["work", l]),
      ...["Projecten", "Planbord", "Netwerk", "Dossiers"].map((l) => ["hire", l]),
      ["everyone", "Voorwaarden"],
      ...everyone,
    ]);
    // One Uitvragen, not two.
    expect(buildNavigation(p).filter((i) => i.icon === "inquiries")).toHaveLength(1);
  });

  it("follows the role (E00 1)", () => {
    const work = (role: ActiveParty["role"]) =>
      labels(party({ role }))
        .filter(([g]) => g !== "everyone" && g !== "footer")
        .map(([, l]) => l);
    expect(work("planner")).toEqual(["Startpunt", "Projecten", "Planbord", "Agenda", "Netwerk", "Dossiers"]);
    expect(work("project_lead")).toEqual(["Startpunt", "Projecten", "Agenda", "Netwerk", "Dossiers"]);
    expect(work("employee")).toEqual(["Startpunt", "Agenda"]);
    expect(work("crew")).toEqual(["Startpunt", "Agenda"]);
  });

  it("the group Mijn mensen: Crew and Aanvragen for owner and planner, once Crew leveren was on (H4 10)", () => {
    const crew = (p: ActiveParty) =>
      labels(p)
        .filter(([g]) => g === "mine")
        .map(([, l]) => l);
    expect(crew(party({}))).toEqual([]);
    expect(crew(party({ canSupplyCrew: true, crewSupplySince: null }))).toEqual([]);
    const since = "2026-12-20T10:00:00+00:00";
    expect(crew(party({ canSupplyCrew: true, crewSupplySince: since }))).toEqual(["Crew", "Aanvragen"]);
    expect(crew(party({ role: "planner", canSupplyCrew: true, crewSupplySince: since }))).toEqual(["Crew", "Aanvragen"]);
    // Turned off: the group stays; the pages say it is off.
    expect(crew(party({ canSupplyCrew: false, crewSupplySince: since }))).toEqual(["Crew", "Aanvragen"]);
    for (const role of ["project_lead", "employee", "crew"] as const) expect(crew(party({ role, canSupplyCrew: true, crewSupplySince: since }))).toEqual([]);
    // A sole trader who hires himself has the rights of the owner (E00 1).
    expect(crew(party({ kind: "sole_trader", canHostProjects: true, canSupplyCrew: true, crewSupplySince: since }))).toEqual(["Crew", "Aanvragen"]);
    // After Plannen and Mensen, before Voor jou.
    expect(buildNavigation(party({ crewSupplySince: since })).map((i) => i.group)).toEqual([
      "home",
      "plan",
      "plan",
      "plan",
      "people",
      "people",
      "mine",
      "mine",
      "everyone",
      "everyone",
      "everyone",
      "footer",
    ]);
    expect(visibleNavigation(party({ crewSupplySince: since })).map((i) => i.route)).toContain("crewRequests");
  });

  it("has no group Modules during the pilot, and never the word organisatie for a sole trader", () => {
    for (const p of [party({}), party({ kind: "sole_trader", canHostProjects: true })]) {
      expect(buildNavigation(p).some((i) => (i.group as string) === "modules")).toBe(false);
    }
    expect(Object.values(app).some((t) => /organisatie/i.test(t))).toBe(false);
  });

  it("shows a part once its page exists, and every built page has a route", () => {
    // In the order of the navigation: only the parts whose page is built.
    expect(visibleNavigation(party({})).map((i) => i.route)).toEqual(
      buildNavigation(party({}))
        .map((i) => i.route)
        .filter((k) => builtPages.has(k)),
    );
    expect(visibleNavigation(party({})).map((i) => i.route)).toEqual([
      "start",
      "projects",
      "planBoard",
      "agenda",
      "network",
      "dossiers",
      "passport",
      "messages",
      "signing",
      "settings",
    ]);
    for (const p of [party({}), party({ kind: "sole_trader", canHostProjects: true })]) {
      expect(buildNavigation(p).some((i) => i.route === "inquiries" || i.route === "notifications")).toBe(false);
      expect(buildNavigation(p).at(-1)?.route).toBe("settings");
    }
    expect(visibleNavigation(party({ kind: "sole_trader" })).map((i) => i.route)).toContain("clients");
    expect(visibleNavigation(party({ kind: "sole_trader" })).map((i) => i.route)).toContain("myInquiries");
    const routes = readFileSync(new URL("../routes.ts", import.meta.url), "utf8");
    for (const key of builtPages) {
      expect(paths[key].kind).toBe("app");
      expect(routes).toContain(`routePath("${key}")`);
    }
  });

  it("Berichten for every role, before Te ondertekenen, with the number of conversations with something unread (J8 2, P.14)", () => {
    for (const role of ["owner", "planner", "project_lead", "employee", "crew"] as const) {
      const nav = buildNavigation(party({ role }));
      const at = nav.findIndex((i) => i.route === "messages");
      expect(at).toBeGreaterThan(-1);
      expect(nav[at + 1]?.route).toBe("signing");
      expect(nav[at]?.counter).toBe("messages");
    }
    expect(buildNavigation(party({ kind: "sole_trader", canHostProjects: false })).some((i) => i.route === "messages")).toBe(true);
    expect(builtPages.has("messages")).toBe(true);
  });

  it("Planbord under Plannen right after Projecten, for owner and planner only (J5 2, P.15)", () => {
    for (const role of ["owner", "planner"] as const) {
      const nav = buildNavigation(party({ role }));
      const at = nav.findIndex((i) => i.route === "planBoard");
      expect(nav[at - 1]?.route).toBe("projects");
      expect(nav[at]?.group).toBe("plan");
      expect(nav[at]?.permission).toBe("planning.board");
    }
    for (const role of ["project_lead", "employee", "crew"] as const) expect(buildNavigation(party({ role })).some((i) => i.route === "planBoard")).toBe(false);
    // A sole trader who hosts projects sees it after his Projecten; one who does not, never.
    expect(buildNavigation(party({ kind: "sole_trader", canHostProjects: true })).map((i) => i.route)).toContain("planBoard");
    expect(buildNavigation(party({ kind: "sole_trader", canHostProjects: false })).some((i) => i.route === "planBoard")).toBe(false);
    expect(builtPages.has("planBoard")).toBe(true);
  });

  it("starts a company on E1, a sole trader on the passport once it is built", () => {
    expect(startOf({ kind: "company" })).toBe("start");
    expect(startOf({ kind: "sole_trader" })).toBe("passport");
    expect(startOf({ kind: "sole_trader" }, new Set(["start"]))).toBe("start");
  });
});

describe("the active part of the menu (O.38)", () => {
  it("is the longest that matches, so Voorwaarden does not light up Paspoort", async () => {
    const { activePath } = await import("./AppRail");
    expect(activePath(["/paspoort", "/paspoort/voorwaarden"], "/paspoort/voorwaarden")).toBe("/paspoort/voorwaarden");
    expect(activePath(["/paspoort", "/paspoort/voorwaarden"], "/paspoort")).toBe("/paspoort");
    expect(activePath(["/projecten"], "/projecten/p1/uitvragen")).toBe("/projecten");
    expect(activePath(["/projecten"], "/start")).toBeUndefined();
  });
});
