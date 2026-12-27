// Ketens (step 2.15, ARCHITECTUUR 3.77), inside the shell of the app, with a pretend Supabase. What a company
// may see of a chain, and that the main contractor hires only under his own job, is checked in the database
// (N179 to N184); here what the pages show and what they call.
import {
  cleanup,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import AppLayout from "~/app/AppLayout";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import JobPage from "~/modules/jobs/pages/JobPage";
import {
  chainAnswered,
  difference,
  emptyChainAnswers,
  pointsAtClient,
  projectChainFrom,
} from "~/modules/projects/chain";
import CrewHirePage from "~/modules/projects/pages/CrewHirePage";
import ProjectChainTab from "~/modules/projects/pages/ProjectChainTab";
import ProjectDossiersTab from "~/modules/projects/pages/ProjectDossiersTab";
import ProjectPage from "~/modules/projects/pages/ProjectPage";
import { fakeSupabase, membership } from "~/test/fakeSupabase";

const project = {
  id: "p1",
  org_id: "a",
  name: "Festival Noord",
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
  viewer: "manager",
};

const link = (extra: Record<string, unknown> = {}) => ({
  booking_id: "b2",
  parent_booking_id: "b1",
  depth: 1,
  worker_name: "Anna Bakker",
  worker_org_name: "Anna Licht",
  starts_on: "2099-06-11",
  ends_on: "2099-06-12",
  rate_cents: 2800,
  rate_unit: "hour",
  hours_per_day: null,
  role_names: ["Stagehand"],
  missing_required_certificates: 1,
  has_locked_dossier: false,
  ...extra,
});

const chain = {
  roots: [
    {
      booking_id: "b1",
      worker_name: "Sven de Vries",
      worker_org_name: "Sven Rigging",
      starts_on: "2099-06-10",
      ends_on: "2099-06-13",
      rate_cents: 3500,
      rate_unit: "hour",
      hours_per_day: null,
      role_names: ["Rigger"],
      links: [
        link(),
        link({
          booking_id: "b3",
          parent_booking_id: "b2",
          depth: 2,
          worker_name: "Mo Peters",
          worker_org_name: null,
          rate_cents: 20000,
          rate_unit: "day",
          hours_per_day: 8,
          missing_required_certificates: 0,
          has_locked_dossier: true,
        }),
      ],
    },
  ],
  referrals: [],
};

function functions() {
  const calls: Array<{ name: string; body: Record<string, unknown> }> = [];
  vi.stubEnv("VITE_SUPABASE_URL", "https://proef.supabase.co");
  vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_proef");
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit) => {
      calls.push({
        name: url.split("/").pop()!,
        body: JSON.parse(String(init.body)) as Record<string, unknown>,
      });
      return new Response(
        JSON.stringify({ ok: true, data: { bookingId: "b9", mailed: true } }),
      );
    }),
  );
  return calls;
}

function openCompany(path: string, rpc: Record<string, unknown> = {}) {
  const fake = fakeSupabase({
    user: { id: "u1", email: "petra@podium.nl" },
    tables: {
      org_members: [membership("a", "Podium Noord", "company", "planner")],
      organizations: [{ id: "a", free_dossiers_used: 0 }],
      org_entitlements: [
        {
          org_id: "a",
          module_key: "core",
          is_active: true,
          source: "pilot",
          valid_until: "2099-12-31",
        },
      ],
    },
    rpc: {
      admin_step: "none",
      project_detail: [project],
      project_abroad: { active: false, countries: [], people: [] },
      project_chain: chain,
      project_documents: [],
      project_people: { viewer: "manager", roles: [], people: [] },
      job_proposals: [],
      booking_messages_for: [],
      ...rpc,
    },
  });
  const router = createMemoryRouter(
    [
      {
        Component: AppLayout,
        children: [
          {
            path: "/projecten/:id",
            Component: ProjectPage,
            children: [
              { path: "keten", Component: ProjectChainTab },
              { path: "dossiers", Component: ProjectDossiersTab },
            ],
          },
        ],
      },
    ],
    { initialEntries: [path] },
  );
  render(<RouterProvider router={router} />);
  return { ...fake, router, user: userEvent.setup() };
}

const candidate = {
  connection_id: "c9",
  state: "active",
  person_name: "Anna Bakker",
  business_name: "Anna Licht",
  email: "anna@licht.nl",
  shares_passport: false,
  intake_valid_until: null,
  certificates: [],
  on_project: [],
  agreements: [],
};

const crewContext = (lending: string | null = null) => ({
  project: {
    id: "p1",
    org_id: "z",
    name: "Festival Noord",
    starts_on: "2099-06-10",
    ends_on: "2099-06-13",
    country_code: "NL",
  },
  manager: true,
  deadline_days: 3,
  candidates: [candidate],
  parent: {
    id: "b1",
    org_name: "Podium Noord",
    starts_on: "2099-06-10",
    ends_on: "2099-06-13",
  },
  lending_status: lending,
});

const jobDetail = {
  id: "b1",
  state: "accepted",
  projectId: "p1",
  projectName: "Festival Noord",
  locationName: null,
  city: null,
  countryCode: "NL",
  startsOn: "2099-06-10",
  endsOn: "2099-06-13",
  orgName: "Podium Noord",
  contactName: "Petra Jansen",
  responseDeadline: "2099-06-08T22:59:00Z",
  respondedAt: "2099-06-01T10:00:00Z",
  termsConfirmedAt: "2099-06-01T10:00:00Z",
  cancelledAt: null,
  cancelledBySide: null,
  cancelReason: null,
  past: false,
  roles: [{ name: "Rigger", startsOn: "2099-06-10", endsOn: "2099-06-13" }],
  terms: null,
  agreement: null,
  required: [],
  intakeValid: true,
  proposal: null,
  counter: null,
  agreements: [],
  threshold: null,
  messages: [],
  step: {
    booking_state: "accepted",
    has_open_proposal: false,
    proposal_side: null,
    missing_required: 0,
    has_valid_intake: true,
    dossier_state: null,
    dossier_has_outcome: false,
    agreement_state: null,
  },
};

function openWorker(
  path: string,
  rpc: Record<string, unknown> = {},
  canHost = true,
) {
  const fake = fakeSupabase({
    user: { id: "u1", email: "sven@rigging.nl" },
    tables: {
      org_members: [
        membership("z", "Sven Rigging", "sole_trader", "owner", canHost),
      ],
      organizations: [{ id: "z", free_dossiers_used: 0 }],
      org_entitlements: [],
      certificate_types: [],
      app_settings: [{ key: "fast_route_max_gap_months", value: 6 }],
    },
    rpc: {
      admin_step: "none",
      crew_hire_context: crewContext(),
      project_roles_overview: [
        {
          id: "rz",
          name: "Stagehand",
          headcount: 1,
          hired: 0,
          starts_on: "2099-06-10",
          ends_on: "2099-06-13",
          country_code: "NL",
          certificates: [],
          answered: 11,
          proposals: 0,
          questions: 11,
          has_invites: false,
        },
      ],
      save_booking_draft: [{ code: "ok", field: null, booking_id: "b9" }],
      booking_draft: null,
      crew_for_job: [
        {
          booking_id: "b2",
          state: "sent",
          name: "Anna Bakker",
          starts_on: "2099-06-11",
          ends_on: "2099-06-12",
          role_names: ["Stagehand"],
        },
      ],
      ...rpc,
    },
  });
  const router = createMemoryRouter(
    [
      {
        Component: AppLayout,
        children: [
          { path: "/klussen/:id", Component: JobPage },
          { path: "/klussen/:id/meenemen", Component: CrewHirePage },
        ],
      },
    ],
    { initialEntries: [path] },
  );
  render(<RouterProvider router={router} />);
  return { ...fake, router, user: userEvent.setup() };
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

describe("de regels van een keten", () => {
  it("het verschil alleen bij dezelfde eenheid, en bij een dagprijs dezelfde uren", () => {
    expect(
      difference(
        { cents: 3500, unit: "hour", hoursPerDay: null },
        { cents: 2800, unit: "hour", hoursPerDay: null },
      ),
    ).toEqual({ cents: 700, unit: "hour" });
    expect(
      difference(
        { cents: 3500, unit: "hour", hoursPerDay: null },
        { cents: 20000, unit: "day", hoursPerDay: 8 },
      ),
    ).toBeNull();
    expect(
      difference(
        { cents: 30000, unit: "day", hoursPerDay: 10 },
        { cents: 20000, unit: "day", hoursPerDay: 8 },
      ),
    ).toBeNull();
  });

  it("de melding komt bij leiding van het bedrijf erboven, ook als het per onderdeel verschilt; verstuurd wordt alleen met een antwoord", () => {
    const a = emptyChainAnswers();
    expect(chainAnswered({ ...a, contract: "self" })).toBe(false);
    expect(pointsAtClient({ ...a, contract: "self", supervision: "own" })).toBe(
      false,
    );
    expect(
      pointsAtClient({ ...a, contract: "self", supervision: "end_client" }),
    ).toBe(true);
    const varies = {
      contract: "self" as const,
      supervision: "varies" as const,
      checks: { morning: "own" as const, report: null },
    };
    expect(chainAnswered(varies)).toBe(false);
    expect(
      pointsAtClient({
        ...varies,
        checks: { morning: "own", report: "end_client" },
      }),
    ).toBe(true);
    expect(
      chainAnswered({ ...a, contract: "direct", supervision: "own" }),
    ).toBe(false);
    expect(projectChainFrom(null)).toBeNull();
  });
});

describe("E4.5 Keten", () => {
  it("de boom met per schakel de prijs, het verschil, een aantal en ja of nee; nooit een uitkomst", async () => {
    openCompany("/projecten/p1/keten");
    const tree = (await screen.findByText("Via Sven de Vries")).closest(
      "section",
    )!;
    const anna = tree.querySelector('[data-chain-link="b2"]') as HTMLElement;
    expect(within(anna).getByText(/€\s?28,00 per uur/)).toBeTruthy();
    expect(within(anna).getByText(/Verschil: €\s?7,00 per uur/)).toBeTruthy();
    expect(
      within(anna).getByText("1 vereist certificaat ontbreekt"),
    ).toBeTruthy();
    expect(
      within(anna).getByText("Heeft nog geen vastgelegd dossier"),
    ).toBeTruthy();
    const mo = tree.querySelector('[data-chain-link="b3"]') as HTMLElement;
    expect(anna.contains(mo)).toBe(true);
    expect(within(mo).getByText(/per dag van 8 uur/)).toBeTruthy();
    expect(within(mo).getByText(/De eenheden verschillen/)).toBeTruthy();
    expect(within(mo).getByText("Heeft een vastgelegd dossier")).toBeTruthy();
    expect(document.body.textContent).not.toMatch(
      /Zelfstandig|Aandachtspunten|Twijfel|marge/i,
    );
    expect(
      within(tree).getByRole("button", { name: "Bericht aan Sven de Vries" }),
    ).toBeTruthy();
    expect(
      within(tree)
        .getByRole("link", { name: "Bekijk in Inplannen" })
        .getAttribute("href"),
    ).toBe("/projecten/p1/team");
  });

  it("in Dossiers: het deel Keten alleen als iemand mensen meebrengt (3.101)", async () => {
    openCompany("/projecten/p1/dossiers");
    expect(await screen.findByRole("heading", { name: "Keten" })).toBeTruthy();
    document.body.innerHTML = "";
    openCompany("/projecten/p1/dossiers", {
      project_chain: { roots: [], referrals: [] },
    });
    expect(
      await screen.findByRole("heading", { name: "Documenten" }),
    ).toBeTruthy();
    await waitFor(() =>
      expect(screen.queryByRole("heading", { name: "Keten" })).toBeNull(),
    );
  });
});

describe("Iemand meenemen", () => {
  it("F4: zijn mensen op de klus en de weg naar E6 in de keten; uit als hij geen mensen inhuurt", async () => {
    openWorker("/klussen/b1", { job_detail: jobDetail, job_dossier: null });
    const block = (await screen.findByText("Mijn mensen op deze klus")).closest(
      "section",
    )!;
    expect(within(block).getByText("1 persoon meegenomen")).toBeTruthy();
    expect(within(block).getByText("Anna Bakker")).toBeTruthy();
    expect(within(block).getByText(/Verstuurd/)).toBeTruthy();
    expect(
      within(block)
        .getByRole("link", { name: "Iemand meenemen" })
        .getAttribute("href"),
    ).toBe("/klussen/b1/meenemen");
    cleanup();
    openWorker(
      "/klussen/b1",
      { job_detail: jobDetail, job_dossier: null },
      false,
    );
    const off = (await screen.findByText("Mijn mensen op deze klus")).closest(
      "section",
    )!;
    expect(
      within(off).getByText(/zet je Zelf mensen inhuren aan/),
    ).toBeTruthy();
    expect(
      within(off).queryByRole("link", { name: "Iemand meenemen" }),
    ).toBeNull();
  });

  it("F4: per persoon de weg naar zijn dossier, dat hij als opdrachtgever afrondt (P.23)", async () => {
    const page = openWorker("/klussen/b1", {
      job_detail: jobDetail,
      job_dossier: null,
      open_dossier: { code: "ok", dossierId: "d7" },
    });
    await page.user.click(
      await screen.findByRole("button", { name: "Dossier met Anna Bakker" }),
    );
    await waitFor(() =>
      expect(page.router.state.location.pathname).toBe(
        "/dossiers/d7/afronden",
      ),
    );
    expect(
      page.calls.find((c) => c.name === "open_dossier")?.args,
    ).toEqual({ p_booking: "b2" });
  });

  it("E6 in de keten: eerst de twee vragen; bij leiding van het bedrijf de melding met bron, zonder iets tegen te houden", async () => {
    const page = openWorker("/klussen/b1/meenemen");
    await screen.findByText("Je neemt iemand mee op je klus bij Podium Noord");
    expect(
      screen.queryByRole("button", { name: "Uitnodiging versturen" }),
    ).toBeTruthy();
    await page.user.click(screen.getByLabelText(/^Ik\. Ik neem het werk aan/));
    await page.user.click(screen.getByLabelText(/^Onder die van Podium Noord/));
    const notice = document.querySelector("[data-chain-notice]") as HTMLElement;
    expect(
      within(notice).getByText(/vanaf 1 januari 2028 een toelating nodig/),
    ).toBeTruthy();
    expect(
      within(notice).getByText(
        /Bij jouw onderneming staat geen toelating of aanvraag vastgelegd/,
      ),
    ).toBeTruthy();
    expect(within(notice).getByText(/Ondernemersplein/)).toBeTruthy();
    expect(within(notice).getAllByRole("listitem")).toHaveLength(3);
    expect(document.body.textContent).not.toMatch(
      /illegaal|schijnzelfstandig|veilig/i,
    );
  });

  it("Rechtstreeks: Kordis maakt geen klus onder de zijne", async () => {
    const page = openWorker("/klussen/b1/meenemen");
    await screen.findByText("Je neemt iemand mee op je klus bij Podium Noord");
    await page.user.click(
      screen.getByLabelText(/^Podium Noord\. Zij sluiten de overeenkomst/),
    );
    expect(
      screen.getByText(/Dan nodigt Podium Noord .* zelf uit/),
    ).toBeTruthy();
    expect(
      screen.queryByRole("button", { name: "Uitnodiging versturen" }),
    ).toBeNull();
  });

  it("verstuurt via create-sub-booking, met de klus erboven en het antwoord, en gaat terug naar de klus", async () => {
    const sent = functions();
    const page = openWorker("/klussen/b1/meenemen");
    await screen.findByText("Je neemt iemand mee op je klus bij Podium Noord");
    await page.user.click(screen.getByLabelText(/^Ik\. Ik neem het werk aan/));
    await page.user.click(screen.getByLabelText(/^Onder die van mij/));
    await page.user.type(
      screen.getByLabelText("Zoek in je netwerk, of vul een e-mailadres in"),
      "Anna",
    );
    await page.user.click(
      await screen.findByRole("button", { name: "Kies Anna Bakker" }),
    );
    await page.user.click(screen.getByText("Stagehand"));
    await page.user.type(screen.getByLabelText(/Bedrag/), "28");
    await page.user.click(
      screen.getByRole("button", { name: "Uitnodiging versturen" }),
    );
    await waitFor(() =>
      expect(sent.map((s) => s.name)).toEqual(["create-sub-booking"]),
    );
    const save = page.calls.find((c) => c.name === "save_booking_draft")
      ?.args as Record<string, unknown>;
    expect(save).toMatchObject({
      p_project: "p1",
      p_connection: "c9",
      p_roles: ["rz"],
      p_parent: "b1",
      p_supervision: "own",
      p_supervision_checks: null,
    });
    await waitFor(() =>
      expect(page.router.state.location.pathname).toBe("/klussen/b1"),
    );
  });
  it("met shifts (P.23): zijn eigen shifts staan aan, wat hij uitzet gaat niet mee", async () => {
    const sent = functions();
    const shift = (id: string, day: string, name: string) => ({
      shift_id: id,
      role_id: "rz",
      day,
      name,
      starts_at: `${day}T07:00:00Z`,
      ends_at: `${day}T15:00:00Z`,
      role_name: "Stagehand",
    });
    const page = openWorker("/klussen/b1/meenemen", {
      crew_hire_context: {
        ...crewContext(),
        shifts: [shift("s1", "2099-06-10", "Opbouw"), shift("s2", "2099-06-11", "Show")],
      },
    });
    await screen.findByText("Je neemt iemand mee op je klus bij Podium Noord");
    await page.user.click(screen.getByLabelText(/^Ik\. Ik neem het werk aan/));
    await page.user.click(screen.getByLabelText(/^Onder die van mij/));
    await page.user.type(
      screen.getByLabelText("Zoek in je netwerk, of vul een e-mailadres in"),
      "Anna",
    );
    await page.user.click(
      await screen.findByRole("button", { name: "Kies Anna Bakker" }),
    );
    expect(
      await screen.findByText("Op welke shifts komt Anna Bakker?"),
    ).toBeInTheDocument();
    await page.user.click(screen.getByLabelText("Show 2099-06-11"));
    // His job has a role of his own business; on the shift Anna comes in his role there.
    await page.user.click(screen.getByText("Stagehand", { selector: "label, label *" }));
    await page.user.type(screen.getByLabelText(/Bedrag/), "28");
    await page.user.click(
      screen.getByRole("button", { name: "Uitnodiging versturen" }),
    );
    await waitFor(() =>
      expect(sent.map((s) => s.name)).toEqual(["create-sub-booking"]),
    );
    expect(sent[0]!.body).toEqual({
      bookingId: "b9",
      slots: [{ shiftId: "s1", roleId: "rz" }],
    });
    const save = page.calls.find((c) => c.name === "save_booking_draft")
      ?.args as Record<string, unknown>;
    expect(save).toMatchObject({ p_roles: ["rz"], p_parent: "b1" });
  });
});
