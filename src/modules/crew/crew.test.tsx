// Afspraken met crew-leveranciers (J10, step P.12, ARCHITECTUUR 3.107), inside the shell of the app with a pretend
// Supabase and pretend edge functions. That a project lead gets nothing from the database (crew_agreement_price,
// supplier_overview, crew_agreement_detail) is checked in supabase/tests; here: no tab and no page for him, no price
// in any row, the price only in the panel of an agreement, the form starts empty, and the second tab only with
// Crew leveren aan. Today is 25 December 2026 in the rows below.
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement } from "react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import AppLayout from "~/app/AppLayout";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import { ToastProvider } from "~/core/ui";
import { CrewAgreementForm } from "~/modules/crew/components/CrewAgreementForm";
import { checkCrewDraft, draftToInput, emptyCrewDraft } from "~/modules/crew/crewAgreementSchema";
import { crewFailure, proposalBody, surchargesFromColumns } from "~/modules/crew/crewAgreements";
import CrewAgreementsPage from "~/modules/crew/pages/CrewAgreementsPage";
import NetworkPage from "~/modules/network/pages/NetworkPage";
import { fakeSupabase, membership } from "~/test/fakeSupabase";
import { chosenOption } from "~/test/pickOption";

const row = (over: Record<string, unknown>) => ({
  id: "sc1",
  side: "hiring_org",
  state: "active",
  otherOrgId: "s",
  name: "Crew Compagnie",
  city: "Zwolle",
  inviteEmail: null,
  createdAt: "2026-12-01T09:00:00+00:00",
  acceptedAt: "2026-12-02T09:00:00+00:00",
  endedAt: null,
  endedByName: null,
  agreement: { id: "a1", word: "confirmed", lastDay: "2027-06-30", roles: 2 },
  lastRequestAt: null,
  remindedToday: false,
  ...over,
});

const overview = [
  row({}),
  row({ id: "sc2", state: "invited", name: "Podiumploeg", city: null, inviteEmail: "plan@podiumploeg.nl", acceptedAt: null, agreement: { word: "none" }, remindedToday: true }),
  row({ id: "sc3", side: "supplier", state: "invited", name: "Festival Noord", agreement: { word: "none" } }),
];

const detail = (over: Record<string, unknown> = {}) => ({
  id: "a1",
  connectionId: "sc1",
  state: "confirmed",
  validFrom: "2027-01-01",
  validUntil: "2027-06-30",
  lastDay: "2027-06-30",
  supersedesId: null,
  note: "Zoals besproken",
  surcharges: { surcharge_evening_pct: 125 },
  turn: "hiring_org",
  confirmedAt: "2026-12-20T10:00:00+00:00",
  confirmedByName: "Sanne Crew",
  answeredAt: null,
  answeredByName: null,
  endedFrom: null,
  endedAt: null,
  endedByName: null,
  rates: [{ workRoleId: "r1", name: "Stagehand", archived: false, certificates: [], rateCents: 3500, rateUnit: "hour", hoursPerDay: null }],
  proposals: [{ id: "p1", side: "hiring_org", byName: "Petra Podium", at: "2026-12-19T10:00:00+00:00", proposal: { validFrom: "2027-01-01", validUntil: "2027-06-30", note: "Zoals besproken", surcharges: { surcharge_evening_pct: 125 }, rates: [{ workRoleId: "r1", rateCents: 3500, rateUnit: "hour", hoursPerDay: null }] } }],
  earlier: [],
  side: "hiring_org",
  connectionState: "active",
  otherName: "Crew Compagnie",
  ...over,
});

function open(path: string, role: "owner" | "planner" | "project_lead", options: { supplies?: boolean; agreement?: unknown; rows?: unknown[]; closed?: boolean } = {}) {
  const member = membership("a", "Podium Noord", "company", role);
  const fake = fakeSupabase({
    user: { id: "u1", email: "petra@podium.nl" },
    tables: {
      org_members: [{ ...member, organizations: { ...member.organizations, can_supply_crew: options.supplies === true } }],
      organizations: [{ id: "a", free_dossiers_used: 0 }],
      org_entitlements: options.closed ? [] : [{ org_id: "a", module_key: "core", is_active: true, source: "pilot", valid_until: "2099-12-31" }],
    },
    rpc: {
      admin_step: "none",
      network_overview: [],
      supplier_overview: role === "project_lead" ? null : (options.rows ?? overview),
      crew_agreement_detail: options.agreement ?? detail(),
      work_roles_overview: [{ id: "r1", name: "Stagehand", example_key: null, certificates: [], used_on: 0, has_answers: false }],
    },
  });
  const router = createMemoryRouter(
    [
      {
        Component: AppLayout,
        children: [
          { path: "/netwerk", Component: NetworkPage },
          { path: "/netwerk/afspraken", Component: CrewAgreementsPage },
        ],
      },
    ],
    { initialEntries: [path] },
  );
  render(<RouterProvider router={router} />);
  return { ...fake, router, user: userEvent.setup() };
}

function edge(answer: unknown = { ok: true, data: {} }) {
  const sent: Array<{ name: string; body: unknown }> = [];
  vi.stubEnv("VITE_SUPABASE_URL", "https://proef.supabase.co");
  vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_proef");
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit) => {
      sent.push({ name: url.split("/").pop()!, body: JSON.parse(String(init.body)) });
      return new Response(JSON.stringify(answer));
    }),
  );
  return sent;
}

const euro = /€/;

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  resetSessionForTest();
  setSupabaseForTest(undefined);
  document.body.innerHTML = "";
  localStorage.clear();
  sessionStorage.clear();
});

describe("Afspraken met crew-leveranciers (J10)", () => {
  it("is a tab of Netwerk for the planner, with the rows and never a price in them", async () => {
    open("/netwerk/afspraken", "planner", { rows: overview.filter((r) => r.side === "hiring_org") });
    await screen.findByText("Crew Compagnie");
    expect(screen.getByRole("link", { name: "Afspraken met crew-leveranciers" }).getAttribute("href")).toBe("/netwerk/afspraken");
    expect(screen.getAllByText("Bevestigd tot en met 30-06-2027").length).toBeGreaterThan(0);
    expect(screen.getByText("2 rollen met een prijs")).toBeTruthy();
    expect(screen.getAllByText("Uitgenodigd op 01-12-2026").length).toBeGreaterThan(0);
    expect((await screen.findAllByRole("button", { name: "Leverancier toevoegen" })).length).toBeGreaterThan(0);
    expect(document.querySelector("[data-page='crew-agreements']")!.textContent).not.toMatch(euro);
    // Without Crew leveren aan there are no tabs above the list, and the companies that request from you are not here.
    expect(screen.queryByRole("tab", { name: "Mijn opdrachtgevers" })).toBeNull();
    expect(screen.queryByText("Festival Noord")).toBeNull();
  });

  it("ended early it says Beeindigd op, and during a proposal the roles that hold still count", async () => {
    open("/netwerk/afspraken", "planner", {
      rows: [
        row({ agreement: { id: "a1", word: "ended", endedFrom: "2027-01-15", lastDay: "2027-01-14" } }),
        row({ id: "sc4", name: "Bouwploeg", agreement: { id: "a4", word: "proposed", ball: "other", proposedAt: "2026-12-20T10:00:00+00:00", roles: 5 } }),
      ],
    });
    await screen.findByText("Crew Compagnie");
    expect(screen.getAllByText("Beeindigd op 15-01-2027").length).toBeGreaterThan(0);
    expect(screen.getByText("5 rollen met een prijs")).toBeTruthy();
  });

  it("after cancelling there is no Leverancier toevoegen, only the line that says why", async () => {
    open("/netwerk/afspraken", "planner", { rows: [row({})], closed: true });
    await screen.findByText("Crew Compagnie");
    await waitFor(() => expect(screen.getByText(/Een leverancier toevoegen/)).toBeTruthy());
    expect(screen.queryByRole("button", { name: "Leverancier toevoegen" })).toBeNull();
  });

  it("Herinner already went today: the button waits and says so", async () => {
    open("/netwerk/afspraken", "owner");
    await screen.findByText("Podiumploeg");
    const invite = document.querySelector("[data-open-invite='sc2']") as HTMLElement;
    const remind = await waitFor(() => within(invite).getByRole("button", { name: "Herinner", hidden: true }));
    expect((remind as HTMLButtonElement).disabled).toBe(true);
    expect(within(invite).getByText("Vandaag is er al een herinnering verstuurd.")).toBeTruthy();
  });

  it("with Crew leveren aan the second tab shows who added you, to accept or decline", async () => {
    const sent = edge();
    const { user } = open("/netwerk/afspraken?tab=opdrachtgevers", "owner", { supplies: true });
    expect(await screen.findByRole("tab", { name: "Mijn opdrachtgevers" })).toBeTruthy();
    expect(screen.getByText("Festival Noord heeft je toegevoegd als crew-leverancier")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Dit is niet voor ons" }));
    await waitFor(() => expect(sent).toEqual([{ name: "end-crew-supplier", body: { connectionId: "sc3" } }]));
  });

  it("Mijn opdrachtgevers (U.6): Mijn crew zichtbaar works at once through set-crew-visible, with how many zzp'ers consented", async () => {
    const sent = edge();
    const rows = [row({ id: "sc4", side: "supplier", name: "Festival Noord", crewVisible: false, crew: { size: 3, workers: 2, shared: 1 } })];
    const { user } = open("/netwerk/afspraken?tab=opdrachtgevers", "owner", { supplies: true, rows });
    expect(await screen.findByText(/1 van de 2 zzp'ers in je crew stemden in met delen\./)).toBeTruthy();
    await user.click(screen.getByRole("switch", { name: "Mijn crew zichtbaar voor deze opdrachtgever" }));
    await waitFor(() => expect(sent).toEqual([{ name: "set-crew-visible", body: { supplierConnectionId: "sc4", visible: true } }]));
    expect(await screen.findByText("Je crew is zichtbaar voor Festival Noord.")).toBeTruthy();
  });

  it("a project lead gets no tab and no page, and the list is never asked for", async () => {
    const { calls } = open("/netwerk/afspraken", "project_lead");
    expect(await screen.findByText("Dit bestaat niet, of je kunt er niet bij.")).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Afspraken met crew-leveranciers" })).toBeNull();
    expect(calls.some((c) => c.name === "supplier_overview")).toBe(false);
    expect(document.body.textContent).not.toMatch(euro);
  });

  it("the price shows only in the panel of a confirmed agreement, with the evening surcharge", async () => {
    open("/netwerk/afspraken?afspraak=a1", "planner");
    const panel = (await screen.findByText("Afspraak met Crew Compagnie", { selector: "[data-agreement-panel] *" })).closest("[data-agreement-panel]") as HTMLElement;
    expect(await within(panel).findByText("€ 35,00 per uur, zonder btw")).toBeTruthy();
    expect(within(panel).getByText("Avond")).toBeTruthy();
    expect(within(panel).getByText("125 procent van de prijs")).toBeTruthy();
    expect(within(panel).getByRole("button", { name: "Vervangen door een nieuwe afspraak" })).toBeTruthy();
    expect(within(panel).getByRole("button", { name: "Afspraak beeindigen" })).toBeTruthy();
    expect(within(panel).queryByRole("button", { name: "Bevestigen" })).toBeNull();
  });

  it("the panel opens once, the same while loading and loaded, and what ends comes last in the order of the page", async () => {
    open("/netwerk/afspraken?afspraak=a1", "planner");
    const first = await waitFor(() => {
      const dialog = document.querySelector("dialog[open]");
      expect(dialog).toBeTruthy();
      return dialog!;
    });
    const panel = (await screen.findByText("Afspraak met Crew Compagnie", { selector: "[data-agreement-panel] *" })).closest("[data-agreement-panel]") as HTMLElement;
    expect(panel.querySelector("dialog[open]")).toBe(first);
    const names = within(panel)
      .getAllByRole("button")
      .map((b) => b.textContent);
    expect(names.indexOf("Vervangen door een nieuwe afspraak")).toBeLessThan(names.indexOf("Afspraak beeindigen"));
    expect(document.activeElement?.textContent).not.toBe("Afspraak beeindigen");
  });

  it("the supplier answers a proposal of the company: Bevestigen through respond-to-crew-agreement", async () => {
    const sent = edge();
    const { user } = open("/netwerk/afspraken?tab=opdrachtgevers&afspraak=a1", "owner", {
      supplies: true,
      agreement: detail({ state: "proposed", confirmedAt: null, confirmedByName: null, side: "supplier", otherName: "Podium Noord" }),
    });
    const panel = (await screen.findByText("Afspraak met Podium Noord", { selector: "[data-agreement-panel] *" })).closest("[data-agreement-panel]") as HTMLElement;
    expect(within(panel).getAllByText("Bevestigen is genoeg. Er is geen document om te tekenen: dit is een afspraak tussen twee bedrijven en geen dossier.").length).toBeGreaterThan(0);
    await user.click(within(panel).getByRole("button", { name: "Bevestigen" }));
    await user.click(screen.getAllByRole("button", { name: "Bevestigen" }).at(-1)!);
    await waitFor(() => expect(sent).toEqual([{ name: "respond-to-crew-agreement", body: { agreementId: "a1", accept: true } }]));
  });

  it("Netwerk shows the supplier as a business with the word Crew-leverancier, leading to its agreement", async () => {
    open("/netwerk", "planner");
    const link = (await screen.findByText("Crew Compagnie", { selector: "[data-supplier]" })).closest("a")!;
    expect(link.getAttribute("href")).toBe("/netwerk/afspraken?afspraak=a1");
    expect(link.textContent).toContain("Crew-leverancier");
    expect(link.textContent).not.toMatch(euro);
  });
});

describe("Afspraak invullen (J10 5)", () => {
  const wrap = (element: ReactElement) =>
    render(
      <QueryClientProvider client={new QueryClient()}>
        <ToastProvider>{element}</ToastProvider>
      </QueryClientProvider>,
    );

  it("starts empty: no day, no amount, every surcharge on Geen; and asks for at least one price", async () => {
    let submitted = false;
    wrap(
      <CrewAgreementForm
        mode="new"
        otherName="Crew Compagnie"
        roles={[
          { id: "r1", name: "Stagehand", certificates: [] },
          { id: "r2", name: "Rigger", certificates: [] },
        ]}
        minFrom="2026-12-25"
        onCancel={() => undefined}
        onSubmit={async () => ((submitted = true), null)}
      />,
    );
    for (const input of document.querySelectorAll<HTMLInputElement>("input[name^='rate-'], input[name^='valid-']")) expect(input.value).toBe("");
    for (const kind of ["evening", "night", "weekend", "holiday"]) {
      expect(chosenOption(document.querySelector(`input[name='surcharge-${kind}']`)!.nextElementSibling as HTMLElement)).toBe("Geen");
    }
    await userEvent.click(screen.getByRole("button", { name: "Voorstel versturen" }));
    expect(screen.getByText("Vul bij minstens een rol een prijs in.")).toBeTruthy();
    expect(submitted).toBe(false);
  });

  it("the rules: a period after today, a price per hour or per day with hours, the surcharges as columns", () => {
    const draft = { ...emptyCrewDraft(), validFrom: "2027-01-01", validUntil: "2027-06-30" };
    expect(checkCrewDraft(draft, "2026-12-25")).toEqual({ rates: "crewAgreements.form.rates.error" });
    const priced = {
      ...draft,
      rates: { r1: { rateCents: 3500, rateUnit: "hour" as const, hoursPerDay: null }, r2: { rateCents: 28000, rateUnit: "day" as const, hoursPerDay: null } },
      surcharges: { ...draft.surcharges, evening: { kind: "percent" as const, pct: 125 }, night: { kind: "amount" as const, cents: 500, unit: "hour" as const } },
    };
    expect(checkCrewDraft(priced, "2026-12-25")).toEqual({ "hours.r2": "terms.rate.hoursPerDay.error" });
    expect(checkCrewDraft({ ...priced, validFrom: "2026-12-24" }, "2026-12-25")).toMatchObject({ validFrom: "crewAgreements.form.from.error" });
    expect(checkCrewDraft({ ...priced, validUntil: "2027-01-01" }, "2026-12-25")).toMatchObject({ validUntil: "crewAgreements.form.until.error" });
    const ready = { ...priced, rates: { ...priced.rates, r2: { ...priced.rates.r2, hoursPerDay: 8 } } };
    expect(checkCrewDraft(ready, "2026-12-25")).toEqual({});
    expect(draftToInput(ready)).toEqual({
      validFrom: "2027-01-01",
      validUntil: "2027-06-30",
      rates: [
        { workRoleId: "r1", rateCents: 3500, rateUnit: "hour", hoursPerDay: null },
        { workRoleId: "r2", rateCents: 28000, rateUnit: "day", hoursPerDay: 8 },
      ],
      surcharges: { surcharge_evening_pct: 125, surcharge_night_cents: 500, surcharge_night_unit: "hour" },
      note: null,
    });
    // What goes to propose-crew-agreement: no hours with an hour rate, no empty note.
    expect(proposalBody({ connectionId: "sc1", ...draftToInput(ready) })).toEqual({
      connectionId: "sc1",
      validFrom: "2027-01-01",
      validUntil: "2027-06-30",
      rates: [
        { workRoleId: "r1", rateCents: 3500, rateUnit: "hour" },
        { workRoleId: "r2", rateCents: 28000, rateUnit: "day", hoursPerDay: 8 },
      ],
      surcharges: { surcharge_evening_pct: 125, surcharge_night_cents: 500, surcharge_night_unit: "hour" },
    });
    expect(surchargesFromColumns({ surcharge_evening_pct: 125, surcharge_night_cents: 500, surcharge_night_unit: "hour" })).toEqual({
      evening: { kind: "percent", pct: 125 },
      night: { kind: "amount", cents: 500, unit: "hour" },
      weekend: { kind: "none" },
      holiday: { kind: "none" },
    });
  });

  it("the answers of the database get their words", () => {
    expect(crewFailure({ code: "conflict", reason: "no_supplier" })).toBe("crewAgreements.add.noSupplier");
    expect(crewFailure({ code: "conflict", reason: "not_your_turn" })).toBe("crewAgreements.turn");
    expect(crewFailure({ code: "rate_limited", reason: "today" })).toBe("status.step.remindLimit");
    expect(crewFailure({ code: "locked" })).toBe("crewAgreements.closed");
    expect(crewFailure({ code: "unavailable" })).toBe("common.error.generic");
  });
});
