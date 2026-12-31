// E1 Startpunt (O.43), inside the shell of the app, with a pretend Supabase. Who sees which lines is checked in the
// database (start_tasks, N194 and N893 and on); here that every line says what to do and its button opens it, that a
// group fails on its own, and that nothing says an outcome or a price.
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import AppLayout from "~/app/AppLayout";
import { resetSessionForTest } from "~/core/auth/session";
import { startOfParty } from "~/core/auth/signIn";
import { setSupabaseForTest } from "~/core/data/supabase";
import { addDays, formatShortDay, today } from "~/core/i18n/format";
import StartPage from "~/modules/start/pages/StartPage";
import { dayPart, startFiguresFrom, startRowsFrom, weekTotals } from "~/modules/start/start";
import { fakeSupabase, membership } from "~/test/fakeSupabase";
import { pickOption } from "~/test/pickOption";

const day = today();
const job = {
  bookingId: "b1",
  projectId: "p1",
  projectName: "Festival Noord",
  name: "Sven de Vries",
  startsOn: addDays(day, 3),
};

const project = { projectId: "p1", projectName: "Festival Noord", startsOn: addDays(day, 3) };
const far = { startsOn: addDays(day, 40) };
const short = (n: number) => formatShortDay(addDays(day, n));

const rows = {
  plan: [
    { kind: "choose", ...project, count: 8, crew: 3, supplierName: "Vlak Crew" },
    { kind: "confirmPlanning", ...project, projectId: "p2", projectName: "Beurs Zuid", count: 6 },
    { kind: "otherTerms", ...project, recipientId: "rc1", name: "Lotte Vos" },
    { kind: "proposal", ...job, bookingId: "b3", name: "Tom Smit" },
  ],
  doc: [
    { kind: "complete", ...job, dossierId: "d1", roles: "Rigger" },
    { kind: "lock", ...job, ...far, bookingId: "b2", name: "Iris Bakker", dossierId: "d2", roles: null },
  ],
  sign: [
    {
      kind: "sign",
      requestId: "s1",
      documentKind: "agreement",
      document: "Opdrachtbevestiging",
      name: "Mila de Boer",
      projectName: "Festival Noord",
      startsOn: null,
    },
    { kind: "sign", requestId: "s3", documentKind: "safety", document: "Veiligheidsregels", name: null, projectName: "Festival Noord", startsOn: null },
    { kind: "agreement", connectionId: "c1", name: "Lars Jansen" },
  ],
  exp: [
    { kind: "holdExpiring", ...project, recipientId: "rc2", name: "Bram Kok", date: addDays(day, 1), days: [addDays(day, 3), addDays(day, 4)] },
    { kind: "certificate", ...job, certificate: "VCA Basis", date: addDays(day, 10) },
    { kind: "intake", ...job, date: addDays(day, 20) },
    { kind: "abroad", ...job, item: "A1-verklaring", date: addDays(day, 5) },
  ],
  other: [
    { kind: "waitDocs", ...job, missing: 2, total: 3 },
    {
      kind: "noSignature",
      requestId: "s2",
      document: "Overeenkomst",
      projectId: "p1",
      projectName: "Festival Noord",
      name: "Mila de Boer",
      since: "2099-06-02T10:00:00Z",
    },
    { kind: "askNoAnswer", ...project, people: 4, suppliers: 1, waiting: 5, open: 7 },
  ],
};

type Groups = Partial<Record<keyof typeof rows, unknown>>;

const figures = {
  running: 2,
  runningOptions: 1,
  openPlaces: 7,
  openProjects: 2,
  dossiersOpen: 4,
  dossiersMine: 2,
  dossiersFirstDay: addDays(day, 3),
  weeks: Array.from({ length: 13 }, (_, i) => ({ startsOn: addDays(day, i * 7), needed: 6, filled: 5, firm: 3 })),
  upcoming: [
    {
      projectId: "p1",
      name: "Festival Noord",
      startsOn: addDays(day, 2),
      endsOn: addDays(day, 4),
      city: "Groningen",
      clientConfirmedAt: "2026-12-01T10:00:00Z",
      planningConfirmedAt: null,
      filled: 21,
      firm: 9,
      total: 31,
      dossiersDone: 2,
      dossiersTotal: 6,
    },
  ],
  urgent: { projectId: "p1", name: "Festival Noord", open: 10, firstDay: addDays(day, 3), names: 8 },
};

function open(groups: Groups = rows, { orgRole = "planner", projects = [{ id: "p1" }] as unknown[], core = true, figs = null as unknown } = {}) {
  const fake = fakeSupabase({
    user: { id: "u1", email: "petra@podium.nl" },
    tables: {
      org_members: [membership("a", "Podium Noord", "company", orgRole)],
      organizations: [{ id: "a", free_dossiers_used: 0 }],
      org_entitlements: core
        ? [
            {
              org_id: "a",
              module_key: "core",
              is_active: true,
              source: "subscription",
              valid_until: null,
            },
          ]
        : [],
    },
    rpc: {
      admin_step: "none",
      project_overview: projects,
      start_overview: figs,
      notification_feed: { items: [], more: false, unread: 0, otherOrgs: [] },
      start_tasks: (args: { p_group: keyof typeof rows }) => {
        const answer = groups[args.p_group] ?? [];
        return answer instanceof Error ? answer : { rows: answer };
      },
    },
  });
  const router = createMemoryRouter(
    [
      {
        Component: AppLayout,
        children: [
          { path: "/start", Component: StartPage },
          { path: "/projecten/nieuw", Component: () => <p>nieuw</p> },
        ],
      },
    ],
    { initialEntries: ["/start"] },
  );
  render(<RouterProvider router={router} />);
  return { ...fake, router, user: userEvent.setup() };
}

const tags = (group: string) => document.querySelectorAll(`[data-start='waiting'] [data-tag='${group}']`).length;
const startCalls = (calls: Array<{ name: string; args: unknown }>) =>
  calls.filter((c) => c.name === "start_tasks").map((c) => (c.args as { p_group: string }).p_group);

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  resetSessionForTest();
  setSupabaseForTest(undefined);
  document.body.innerHTML = "";
  localStorage.clear();
  sessionStorage.clear();
});

describe("E1 Startpunt", () => {
  it("toont de vijf groepen in Wat op je wacht: acht regels, en Alles bekijken voor de rest", async () => {
    const { calls, user } = open();
    expect(await screen.findByRole("heading", { level: 1, name: /Podium Noord\.$/ })).toBeTruthy();
    await waitFor(() => expect(screen.getByText("16 taken")).toBeTruthy());
    expect(document.querySelectorAll("[data-start-row]")).toHaveLength(8);
    await user.click(screen.getByRole("button", { name: "Alles bekijken" }));
    expect([tags("plan"), tags("doc"), tags("sign"), tags("exp"), tags("other")]).toEqual([4, 2, 3, 4, 3]);
    expect(startCalls(calls).sort()).toEqual(["doc", "exp", "other", "plan", "sign"]);
  });

  it("elke regel zegt wat je doet en waarom, en zijn knop opent het", async () => {
    const { user } = open();
    await waitFor(() => expect(screen.getByText("16 taken")).toBeTruthy());
    await user.click(screen.getByRole("button", { name: "Alles bekijken" }));
    const seen = [...document.querySelectorAll("[data-start-row]")].map((li) => {
      const [title, line] = [...li.querySelectorAll("p")].map((p) => (p.firstChild!.nodeType === 3 ? p.firstChild!.textContent : p.textContent));
      const link = li.querySelector("a")!;
      return [title, line ?? "", link.textContent, link.getAttribute("href")];
    });
    const first = `eerste shift ${short(3)}`;
    expect(seen).toEqual([
      ["Kies wie er op Festival Noord komt", `8 namen om uit te kiezen · Vlak Crew stuurde er 3 · ${first}`, "Kiezen", "/projecten/p1/team"],
      ["Bevestig de planning van Beurs Zuid", `Alle 6 plekken zijn gevuld · bevestigen maakt ze vast · ${first}`, "Bevestigen", "/projecten/p2/team"],
      [
        "Lotte Vos wil andere voorwaarden voor deze uitvraag",
        `Anders dan de vaste afspraak · Festival Noord · ${first}`,
        "Antwoorden",
        "/projecten/p1/uitvragen?persoon=rc1",
      ],
      ["Tom Smit stelt andere afspraken voor", `Festival Noord · ${first}`, "Antwoorden", "/projecten/p1/team#voorstellen"],
      ["Rond het dossier met Sven de Vries af", "Eerste shift over 3 dagen · Festival Noord · Rigger", "Afronden", "/dossiers/d1/afronden"],
      ["Leg het dossier met Iris Bakker vast", `Afgerond, nog niet vastgelegd · Festival Noord · eerste shift ${short(40)}`, "Vastleggen", "/dossiers/d2"],
      ["Teken de opdrachtbevestiging van Mila de Boer", "Festival Noord", "Tekenen", "/ondertekenen/document/s1"],
      ["Teken Veiligheidsregels", "Festival Noord", "Tekenen", "/ondertekenen/document/s3"],
      ["Lars Jansen stelt een andere vaste afspraak voor", "", "Antwoorden", "/netwerk/c1"],
      [`De ja van Bram Kok geldt tot ${short(1)}`, `Loopt morgen af · ja op ${short(3)} en ${short(4)} · Festival Noord`, "Inplannen", "/projecten/p1/team"],
      [`VCA Basis van Sven de Vries verloopt op ${short(10)}`, `Festival Noord · ${first}`, "Bekijken", "/projecten/p1/dossiers"],
      [`De intake van Sven de Vries verloopt op ${short(20)}`, `Festival Noord · ${first}`, "Bekijken", "/projecten/p1/dossiers"],
      [`A1-verklaring voor Sven de Vries: indienen voor ${short(5)}`, `Festival Noord · ${first}`, "Bekijken", "/projecten/p1/dossiers#buitenland"],
      ["Het dossier met Sven de Vries wacht op 2 van 3 documenten", "Eerste shift over 3 dagen · Festival Noord", "Bekijken", "/projecten/p1/dossiers"],
      ["Mila de Boer heeft nog niet getekend, sinds di 2 jun", "Overeenkomst · Festival Noord", "Bekijken", "/projecten/p1/dossiers#documenten"],
      ["4 mensen en 1 leverancier gevraagd voor Festival Noord", `Nog geen antwoord · 7 plekken open · ${first}`, "Naar Uitvragen", "/projecten/p1/uitvragen"],
    ]);
    expect(document.body.textContent).not.toMatch(/€|Zelfstandig|Aandachtspunten|Twijfel/);
  });

  it("rood staat er alleen als de eerste shift is geweest", async () => {
    open({ doc: [rows.doc[0], { ...rows.doc[0], bookingId: "b9", startsOn: addDays(day, -1) }] });
    expect((await screen.findByText("De eerste shift is geweest")).className).toContain("text-danger-fg");
    expect(screen.getByText("Eerste shift over 3 dagen").className).not.toContain("danger");
  });

  it("een dossier dat er nog niet is, begint met een knop", async () => {
    open({ doc: [{ ...rows.doc[0], dossierId: null }] });
    expect(await screen.findByRole("button", { name: "Afronden" })).toBeTruthy();
  });

  it("de keuze toont een groep", async () => {
    const { user } = open();
    await screen.findByText("Rond het dossier met Sven de Vries af");
    await pickOption(user, screen.getByRole("combobox", { name: "Welke taken" }), "Loopt af");
    await waitFor(() => expect(tags("plan")).toBe(0));
    expect(tags("exp")).toBe(4);
    expect(screen.getByText("4 taken")).toBeTruthy();
  });

  it("de band en de vier cijfers", async () => {
    open(rows, { figs: figures });
    const banner = await screen.findByRole("region", { name: "Festival Noord heeft nog 10 open plekken." });
    expect(banner.textContent).toContain(`De eerste shift is ${short(3)}. Er staan 8 namen klaar om uit te kiezen.`);
    expect(within(banner).getByRole("link", { name: "Naar Inplannen" }).getAttribute("href")).toBe("/projecten/p1/team");
    const stat = (name: string) => screen.getByRole("link", { name: new RegExp(`^${name}`) }).closest("[data-stat]")!.textContent;
    expect(stat("Lopende projecten")).toContain("waarvan 1 nog een optie");
    expect(stat("Open plekken")).toContain("op 2 projecten, komende 30 dagen");
    expect(stat("Dossiers nog niet rond")).toContain(`2 liggen bij jou, eerste shift ${short(3)}`);
    expect(document.querySelector("[data-stat][href='/ondertekenen']")!.textContent).toContain("2");
  });

  it("staat er niemand klaar, dan gaat de band naar Uitvragen", async () => {
    open(rows, { figs: { ...figures, urgent: { ...figures.urgent, names: 0 } } });
    const banner = await screen.findByRole("region", { name: "Festival Noord heeft nog 10 open plekken." });
    expect(within(banner).getByRole("link", { name: "Naar Uitvragen" }).getAttribute("href")).toBe("/projecten/p1/uitvragen");
  });

  it("is er in 30 dagen niets open, dan is er geen band", async () => {
    open(rows, { figs: { ...figures, openPlaces: 0, openProjects: 0, urgent: null } });
    expect(await screen.findByText("komende 30 dagen")).toBeTruthy();
    expect(document.querySelector("[data-start-banner]")).toBeNull();
  });

  it("Bezetting wisselt van zes weken naar drie maanden, Komende projecten van plekken naar dossiers", async () => {
    const { user } = open(rows, { figs: figures });
    const places = () => document.querySelector("[data-occupancy='places']")!.textContent;
    await waitFor(() => expect(places()).toBe("Plekken36"));
    await pickOption(user, screen.getByRole("combobox", { name: "Welke periode" }), "Komende 3 maanden");
    await waitFor(() => expect(places()).toBe("Plekken78"));
    const upcoming = screen.getByRole("region", { name: "Komende projecten" });
    expect(within(upcoming).getByText("21 van de 31 plekken bezet, waarvan 9 vast")).toBeTruthy();
    expect(within(upcoming).getByText("Voorlopig")).toBeTruthy();
    expect(
      within(upcoming)
        .getByRole("link", { name: /Festival Noord/ })
        .getAttribute("href"),
    ).toBe("/projecten/p1/rollen");
    await pickOption(user, screen.getByRole("combobox", { name: "Wat de balk toont" }), "Dossiers rond");
    expect(await within(upcoming).findByText("2 van de 6 dossiers rond")).toBeTruthy();
  });

  it("mislukt een groep, dan staat dat op zijn plek en tonen de andere wel", async () => {
    open({ ...rows, exp: new Error("down") });
    // The query tries once more, after a second, before it fails.
    await waitFor(() => expect(document.querySelector("[data-group-failed='exp']")?.textContent).toContain("Dit deel kon niet worden geladen."), {
      timeout: 4000,
    });
    expect(await screen.findByText("Rond het dossier met Sven de Vries af")).toBeTruthy();
    expect(tags("exp")).toBe(0);
  });

  it("mislukken de cijfers, dan staat dat er met opnieuw proberen, en blijft de lijst staan", async () => {
    open(rows, { figs: new Error("down") });
    await waitFor(() => expect(document.querySelector("[data-figures-failed]")?.textContent).toContain("Dit deel kon niet worden geladen."), {
      timeout: 4000,
    });
    expect(screen.getByText("Kies wie er op Festival Noord komt")).toBeTruthy();
  });

  it("een medewerker ziet alleen wat hij moet tekenen", async () => {
    const { calls } = open(rows, { orgRole: "employee" });
    expect(await screen.findByText("Hier staat wat jij moet tekenen.")).toBeTruthy();
    expect(await screen.findByText("Teken Veiligheidsregels")).toBeTruthy();
    expect(screen.queryByRole("combobox", { name: "Welke taken" })).toBeNull();
    expect(startCalls(calls)).toEqual(["sign"]);
    expect(screen.queryByRole("link", { name: "Project aanmaken" })).toBeNull();
  });

  it("een projectleider zonder eigen project krijgt niet de eerste stappen van een nieuw bedrijf", async () => {
    open({}, { orgRole: "project_lead", projects: [] });
    expect(await screen.findByText("Hier wacht nu niets.")).toBeTruthy();
    expect(screen.queryByRole("heading", { name: "Zo begin je" })).toBeNull();
  });

  it("leeg, nieuw bedrijf: drie stappen om te beginnen", async () => {
    open({}, { projects: [] });
    expect(await screen.findByRole("heading", { name: "Zo begin je" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Maak een project." }).getAttribute("href")).toBe("/projecten/nieuw");
    expect(screen.getByText("Zet de dagen, shifts en rollen erin.")).toBeTruthy();
    expect(screen.getByRole("link", { name: /Of begin bij je netwerk/ }).getAttribute("href")).toBe("/netwerk");
  });

  it("leeg, alles bij: niets wacht, met de komende projecten ernaast", async () => {
    open({}, { figs: figures });
    expect(await screen.findByText("Hier wacht nu niets.")).toBeTruthy();
    expect(within(await screen.findByRole("region", { name: "Komende projecten" })).getByText("Festival Noord")).toBeTruthy();
    expect(screen.queryByRole("heading", { name: "Zo begin je" })).toBeNull();
  });

  it("Project aanmaken gaat naar E3; na opzeggen staat de knop uit, met de reden", async () => {
    open();
    await waitFor(() => expect(screen.getAllByRole("link", { name: "Project aanmaken" })[0]!.getAttribute("href")).toBe("/projecten/nieuw"));
    document.body.innerHTML = "";
    resetSessionForTest();
    open(rows, { core: false });
    await waitFor(() => expect(screen.getAllByRole("button", { name: "Project aanmaken" })[0]!.hasAttribute("disabled")).toBe(true));
    expect(await screen.findByText("Rond het dossier met Sven de Vries af")).toBeTruthy();
  });

  it("een regel met een uitkomst of van een onbekende soort valt weg", () => {
    const parsed = startRowsFrom({
      rows: [{ kind: "outcome", outcome: "doubt" }, rows.plan[1]],
    });
    expect(parsed).toEqual([rows.plan[1]]);
    expect(startRowsFrom(null)).toEqual([]);
  });
});

describe("E1 de cijfers, de sommen", () => {
  it("de begroeting volgt het uur, de totalen tellen de weken op, en zonder cijfers is er niets", () => {
    expect([dayPart(8), dayPart(12), dayPart(17), dayPart(18)]).toEqual(["morning", "afternoon", "afternoon", "evening"]);
    expect(weekTotals(startFiguresFrom(figures)!.weeks)).toEqual({
      places: 78,
      firm: 39,
      tentative: 26,
      open: 13,
    });
    expect(startFiguresFrom(null)).toBeNull();
  });
});

describe("waar je begint", () => {
  it("een bedrijf op E1, een zzp'er op zijn paspoort, zoals de navigatie", () => {
    expect(startOfParty({ kind: "company" })).toBe("/start");
    expect(startOfParty({ kind: "sole_trader" })).toBe("/paspoort");
    expect(startOfParty(null)).toBe("/start");
  });
});
