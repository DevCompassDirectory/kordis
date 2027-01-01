// E4.1 Dossiers per partij (O.53a, ARCHITECTUUR 3.201), inside the shell of the app with a pretend Supabase. The
// database checks that the list has no outcome or price and only reaches who manages the jobs (N918, N919); here
// that the band, Wat op je wacht, Hoe het staat and the table say the same, and that each button does its one thing.
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import AppLayout from "~/app/AppLayout";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import { formatShortDay, today } from "~/core/i18n/format";
import ProjectDossiersTab from "~/modules/projects/pages/ProjectDossiersTab";
import ProjectPage from "~/modules/projects/pages/ProjectPage";
import { fakeSupabase, membership } from "~/test/fakeSupabase";

const project = {
  id: "p1",
  org_id: "a",
  name: "Festival Zuid",
  reference: null,
  starts_on: "2099-06-10",
  ends_on: "2099-06-14",
  location_name: null,
  city: null,
  country_code: "NL",
  client_name: null,
  is_auto_created: false,
  archived_at: null,
  leads: [],
  people: [],
  client_confirmed_at: "2099-01-01T10:00:00Z",
  planning_confirmed_at: null,
  viewer: "manager",
};

const facts = (extra: Record<string, unknown> = {}) => ({
  booking_state: "accepted",
  has_open_proposal: false,
  proposal_side: null,
  missing_required: 0,
  has_valid_intake: true,
  dossier_state: null,
  dossier_has_outcome: false,
  agreement_state: null,
  ...extra,
});

const docs = (total: number, signed: number, open: string[] = []) => ({ total, signed, open });

const party = (bookingId: string, name: string, extra: Record<string, unknown> = {}) => ({
  bookingId,
  name,
  shifts: 3,
  signedOff: 0,
  step: facts(),
  signatureRequestId: null,
  standing: true,
  deviates: false,
  lockedAt: null,
  signedAt: null,
  previousAt: null,
  documents: docs(1, 1),
  people: [],
  ...extra,
});

const parties = (list: unknown[], extra: Record<string, unknown> = {}) => ({
  viewer: "manager",
  firstShiftOn: "2099-06-11",
  parties: list,
  ...extra,
});

function open(data: unknown, rpc: Record<string, unknown> = {}) {
  const fake = fakeSupabase({
    user: { id: "u1", email: "ilse@dijkman.nl" },
    tables: {
      org_members: [membership("a", "Dijkman Events", "company", "planner")],
      organizations: [{ id: "a", free_dossiers_used: 0 }],
      org_entitlements: [{ org_id: "a", module_key: "core", is_active: true, source: "pilot", valid_until: "2099-12-31" }],
    },
    rpc: {
      admin_step: "none",
      project_detail: [project],
      project_parties: data,
      project_people: { viewer: "manager", roles: [], people: [] },
      project_planning: { projectId: "p1", startsOn: "2099-06-10", endsOn: "2099-06-14", confirmedAt: null, open: true, changedSinceConfirm: false, shifts: [] },
      project_roles_overview: [],
      project_documents: [],
      project_abroad: { active: false, countries: [], people: [] },
      project_chain: { roots: [] },
      ...rpc,
    },
  });
  const router = createMemoryRouter(
    [
      {
        Component: AppLayout,
        children: [
          { path: "/projecten/:id", Component: ProjectPage, children: [{ path: "dossiers", Component: ProjectDossiersTab }] },
          { path: "/dossiers/:id/afronden", Component: () => <p>afronden</p> },
          { path: "/dossiers/:id", Component: () => <p>dossier</p> },
        ],
      },
    ],
    { initialEntries: ["/projecten/p1/dossiers"] },
  );
  render(<RouterProvider router={router} />);
  return { ...fake, router, user: userEvent.setup() };
}

function functions(answer: (name: string, body: Record<string, unknown>) => unknown) {
  const calls: Array<{ name: string; body: Record<string, unknown> }> = [];
  vi.stubEnv("VITE_SUPABASE_URL", "https://proef.supabase.co");
  vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_proef");
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit) => {
      const name = url.split("/").pop()!;
      const body = JSON.parse(String(init.body)) as Record<string, unknown>;
      calls.push({ name, body });
      return new Response(JSON.stringify(answer(name, body)));
    }),
  );
  return calls;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  resetSessionForTest();
  setSupabaseForTest(undefined);
  document.body.innerHTML = "";
  localStorage.clear();
  sessionStorage.clear();
});

const table = () => within(document.querySelector("[data-parties-table]") as HTMLElement);
const row = (bookingId: string) => within(document.querySelector(`[data-table-row="${bookingId}"]`) as HTMLElement);
/** The row, once the list has come. */
const findRow = (bookingId: string) =>
  waitFor(() => {
    const el = document.querySelector(`[data-table-row="${bookingId}"]`);
    expect(el).toBeTruthy();
    return within(el as HTMLElement);
  });

describe("E4.1 Dossiers per partij (O.53a)", () => {
  it("de band, Wat op je wacht, Hoe het staat en de tabel rekenen uit dezelfde lijst", async () => {
    open(
      parties([
        party("b1", "Sven de Vries", { previousAt: "2098-12-03T10:00:00Z" }),
        party("b2", "Mark Jansen", { step: facts({ dossier_state: "draft", dossier_has_outcome: true }), documents: docs(1, 0, ["RI&E"]), shifts: 2 }),
        party("b3", "Lotte Licht", {
          step: facts({ dossier_state: "locked", agreement_state: "signed" }),
          lockedAt: "2099-01-04T10:00:00Z",
          // Signed just after midnight in Amsterdam: that is 5 Jan, not the 4th in UTC.
          signedAt: "2099-01-04T23:30:00Z",
          documents: docs(1, 0, ["Huisregels"]),
          people: [
            { bookingId: "c1", name: "Tom Smit", documents: docs(1, 0, ["RI&E"]) },
            { bookingId: "c2", name: "Anna Bakker", documents: docs(1, 1) },
          ],
        }),
      ]),
    );
    expect(await screen.findByText("Los van de planning.")).toBeTruthy();
    const waiting = within(screen.getByRole("region", { name: /^Wat op je wacht/ }));
    expect(waiting.getByText("Rond het dossier met Sven de Vries af")).toBeTruthy();
    expect(waiting.getByText("Leg het dossier met Mark Jansen vast")).toBeTruthy();
    const stand = document.querySelector("[data-dossiers-stand]") as HTMLElement;
    expect(stand.querySelector("[data-stand='round'] dd")?.textContent).toBe("1");
    expect(stand.querySelector("[data-stand='mine'] dd")?.textContent).toBe("2");
    // Mark's RI&E, Lotte's Huisregels and Tom's RI&E; five people: three parties and the two that came along.
    expect(stand.querySelector("[data-stand='documents'] dd")?.textContent).toBe("3");
    expect(within(stand).getByText("van 5 mensen")).toBeTruthy();
    expect(screen.getByText("1 van 3 rond")).toBeTruthy();

    expect(row("b1").getByText("Jij: afronden")).toBeTruthy();
    expect(row("b1").getByText(/vorige keer op/)).toBeTruthy();
    expect(row("b2").getByText("RI&E nog niet")).toBeTruthy();
    expect(row("b3").getByText("zzp'er met mensen · 3 mensen")).toBeTruthy();
    // He first when his own document is open, then who came along.
    expect(row("b3").getByText("Lotte Licht en Tom Smit nog niet")).toBeTruthy();
    // The day where the user is, never the day of the moment in UTC (in Amsterdam ma 5 jan).
    expect(row("b3").getByText(new RegExp(`op ${formatShortDay(today(new Date("2099-01-04T23:30:00Z")))}`))).toBeTruthy();
    expect(row("b3").getByText("ook voor wie meekomt")).toBeTruthy();
    expect(table().getAllByText("Rond").length).toBe(1);

    const via = within(screen.getByRole("region", { name: /^Via Lotte Licht/ }));
    expect(via.getByText("Tom Smit")).toBeTruthy();
    expect(via.getByText("RI&E nog niet")).toBeTruthy();
    // Nothing of an outcome or a price on the tab.
    expect(document.body.textContent).not.toMatch(/Zelfstandig|Twijfel|Aandacht|€/);
  });

  it("Afronden opent het afronden van deze klus; Vastleggen het dossier", async () => {
    const { user, router, calls } = open(
      parties([party("b1", "Sven de Vries"), party("b2", "Mark Jansen", { step: facts({ dossier_state: "draft", dossier_has_outcome: true }) })]),
      { open_dossier: { code: "ok", dossierId: "d1" } },
    );
    await user.click(await (await findRow("b1")).findByRole("button", { name: "Afronden" }));
    await waitFor(() => expect(router.state.location.pathname).toBe("/dossiers/d1/afronden"));
    expect(calls.find((c) => c.name === "open_dossier")?.args).toEqual({ p_booking: "b1" });
  });

  it("wacht op handtekening: Herinneren voor de planner, via remind-signature", async () => {
    const calls = functions(() => ({ ok: true, data: { mailed: true } }));
    const { user } = open(
      parties([
        party("b1", "Sven de Vries", {
          step: facts({ dossier_state: "locked", agreement_state: "awaiting_signature" }),
          lockedAt: "2099-01-04T10:00:00Z",
          signatureRequestId: "sr1",
        }),
      ]),
    );
    expect(await (await findRow("b1")).findByText("wacht op de handtekening van Sven de Vries")).toBeTruthy();
    await user.click(row("b1").getByRole("button", { name: "Herinneren" }));
    await waitFor(() => expect(calls.at(-1)).toEqual({ name: "remind-signature", body: { requestId: "sr1" } }));
  });

  it("de projectleider: Bij de planner, zonder knop en zonder Herinneren", async () => {
    open(
      parties(
        [
          party("b1", "Sven de Vries", { step: facts({ dossier_state: "draft", dossier_has_outcome: true }) }),
          party("b2", "Mark Jansen", {
            step: facts({ dossier_state: "locked", agreement_state: "awaiting_signature" }),
            lockedAt: "2099-01-04T10:00:00Z",
            signatureRequestId: "sr1",
          }),
        ],
        { viewer: "project_lead" },
      ),
    );
    expect(await (await findRow("b1")).findByText("Bij de planner")).toBeTruthy();
    expect(row("b1").queryByRole("button")).toBeNull();
    expect(screen.queryByRole("button", { name: "Herinneren" })).toBeNull();
    expect(screen.getByText("Er wacht nu niets op jou.")).toBeTruthy();
  });

  it("wie voor al zijn shifts is afgemeld, wacht niet meer op jou", async () => {
    open(parties([party("b1", "Rik Licht", { shifts: 0, signedOff: 2 })]));
    expect(await (await findRow("b1")).findByText("zzp'er · afgemeld")).toBeTruthy();
    expect(row("b1").getByText("wacht niet meer op jou")).toBeTruthy();
    expect(row("b1").queryByText("Jij: afronden")).toBeNull();
    expect(row("b1").queryByRole("button")).toBeNull();
    expect(screen.getByText("Er wacht nu niets op jou.")).toBeTruthy();
  });

  it("nog niemand met een dossier: de weg naar Uitvragen", async () => {
    open(parties([]));
    const link = await screen.findByRole("link", { name: "Naar Uitvragen" });
    expect(link.getAttribute("href")).toBe("/projecten/p1/uitvragen");
  });

  it("op een telefoon een accordeon per partij, met dezelfde knop", async () => {
    // That a button in the summary does not fold the row open is the browser's (the button takes the click);
    // happy-dom folds it anyway, so that is checked on the page itself.
    const { user, router } = open(parties([party("b1", "Sven de Vries")]), { open_dossier: { code: "ok", dossierId: "d1" } });
    const accordion = await waitFor(() => {
      const el = document.querySelector("[data-parties-accordion]");
      expect(el?.textContent).toContain("Sven de Vries");
      return el as HTMLElement;
    });
    expect(accordion.textContent).toContain("Jij: afronden");
    await user.click(within(accordion).getByRole("button", { name: "Afronden" }));
    await waitFor(() => expect(router.state.location.pathname).toBe("/dossiers/d1/afronden"));
  });
});
