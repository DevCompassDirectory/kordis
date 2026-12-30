// E6 Persoon inhuren and Inhuren from E12 (step 2.6, ARCHITECTUUR 3.67), inside the shell of the app, with
// a pretend Supabase and a pretend send-booking-invite. That nobody outside the network can be chosen is
// checked in the database (N121); here the page only offers what hire_context gives.
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import AppLayout from "~/app/AppLayout";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import NetworkPersonPage from "~/modules/network/pages/NetworkPersonPage";
import {
  agreementsFor,
  covers,
  defaultDeadline,
  requirementsOf,
} from "~/modules/projects/hire";
import HirePage from "~/modules/projects/pages/HirePage";
import ProjectPage from "~/modules/projects/pages/ProjectPage";
import ProjectTeamTab from "~/modules/projects/pages/ProjectTeamTab";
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
const role = (
  id: string,
  name: string,
  extra: Record<string, unknown> = {},
) => ({
  id,
  name,
  headcount: 2,
  hired: 0,
  starts_on: "2099-06-11",
  ends_on: "2099-06-13",
  country_code: "NL",
  certificates: [{ type_key: "vca_basic", custom_name: null }],
  answered: 11,
  proposals: 0,
  questions: 11,
  has_invites: false,
  ...extra,
});
const terms = {
  rate_cents: 3500,
  rate_unit: "hour",
  surcharges: [],
  travel_cents_per_km: null,
  travel_fixed_cents: null,
  meals: [],
  equipment_by: "worker",
  invoice_days: 30,
  cancel_days: null,
  cancel_percent: null,
  notes: null,
};
const sven = {
  connection_id: "c1",
  state: "active",
  person_name: "Sven de Vries",
  business_name: "Sven Rigging",
  email: "sven@rigging.nl",
  shares_passport: true,
  intake_valid_until: "2099-12-31",
  certificates: [
    {
      type_key: "vca_basic",
      custom_name: null,
      name: "VCA Basis",
      valid_until: "2099-06-12",
    },
  ],
  on_project: [],
  agreements: [
    { id: "sa1", name: "Seizoen 2099", effective_from: "2099-01-01", terms, covers: ["r1", "r2"] },
  ],
};
const anna = {
  ...sven,
  connection_id: "c2",
  person_name: "Anna Bakker",
  business_name: null,
  email: "anna@licht.nl",
  shares_passport: false,
  certificates: [],
  agreements: [],
};
const context = (extra: Record<string, unknown> = {}) => ({
  project: {
    id: "p1",
    org_id: "a",
    name: "Festival Noord",
    starts_on: "2099-06-10",
    ends_on: "2099-06-14",
    country_code: "NL",
  },
  manager: true,
  deadline_days: 3,
  candidates: [sven, anna],
  ...extra,
});
const types = [
  {
    key: "vca_basic",
    name: { nl: "VCA Basis" },
    group_key: "safety",
    typical_validity_months: 120,
    legal_note: null,
    legal_source_url: null,
    sort_order: 1,
    is_active: true,
  },
];

function functions(
  answer: (name: string, body: Record<string, unknown>) => unknown,
) {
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

function open(
  path: string,
  {
    orgRole = "planner",
    rpc = {} as Record<string, unknown>,
    entitled = true,
  } = {},
) {
  const fake = fakeSupabase({
    user: { id: "u1", email: "petra@podium.nl" },
    tables: {
      org_members: [membership("a", "Podium Noord", "company", orgRole)],
      organizations: [{ id: "a", free_dossiers_used: 10 }],
      org_entitlements: entitled
        ? [
            {
              org_id: "a",
              module_key: "core",
              is_active: true,
              source: "pilot",
              valid_until: "2099-12-31",
            },
          ]
        : [],
      certificate_types: types,
      app_settings: [{ key: "fast_route_max_gap_months", value: 6 }],
    },
    rpc: {
      admin_step: "none",
      project_detail: [project],
      project_roles_overview: [
        role("r1", "Rigger"),
        role("r2", "Stagehand", { certificates: [] }),
      ],
      hire_context: context(),
      save_booking_draft: [{ code: "ok", field: null, booking_id: "b1" }],
      booking_draft: null,
      project_planning: {
        projectId: "p1",
        startsOn: "2099-06-10",
        endsOn: "2099-06-14",
        confirmedAt: null,
        open: true,
        changedSinceConfirm: false,
        shifts: [],
      },
      project_people: {
        viewer: "manager",
        roles: [
          {
            id: "r1",
            name: "Rigger",
            headcount: 2,
            startsOn: "2099-06-11",
            endsOn: "2099-06-13",
            hired: 0,
          },
        ],
        people: [],
      },
      project_overview: [project],
      network_person: {
        id: "c1",
        hiring_org_id: "a",
        state: "active",
        initiated_by_side: "hiring_org",
        person_name: "Sven de Vries",
        business_name: null,
        city: null,
        email: "sven@rigging.nl",
        phone: null,
        created_at: "2026-11-01T10:00:00Z",
        accepted_at: "2026-11-02T10:00:00Z",
        shares_passport: false,
        certificates: [],
        insurances: [],
        intake_valid: null,
        groups: [],
        jobs: [],
      },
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
              { path: "team", Component: ProjectTeamTab },
              { path: "inhuren", Component: HirePage },
            ],
          },
          { path: "/netwerk/:id", Component: NetworkPersonPage },
        ],
      },
    ],
    { initialEntries: [path] },
  );
  render(<RouterProvider router={router} />);
  return { ...fake, router, user: userEvent.setup() };
}

/** The send button of the summary: the page also has it in the bar at the bottom, for a phone. */
async function summaryButton(name: string) {
  const summary = await waitFor(() => {
    const found = document.querySelector<HTMLElement>("[data-send-summary]");
    expect(found).toBeTruthy();
    return found!;
  });
  return within(summary).getByRole("button", { name });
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

describe("E6 Persoon inhuren", () => {
  it("chooses someone from the network, fills in the days and the standing agreement, and sends", async () => {
    const sent = functions(() => ({
      ok: true,
      data: { bookingId: "b1", mailed: true },
    }));
    const page = open("/projecten/p1/inhuren");
    await page.user.type(
      await screen.findByLabelText(
        "Zoek in je netwerk, of vul een e-mailadres in",
      ),
      "sven",
    );
    await page.user.click(
      screen.getByRole("button", { name: "Kies Sven de Vries" }),
    );
    expect(screen.getByText(/Intake geldig tot/)).toBeTruthy();

    await page.user.click(screen.getByText("Rigger"));
    expect(
      (document.querySelector('input[name="hire-starts"]') as HTMLInputElement)
        .value,
    ).toBe("2099-06-11");
    // The certificate holds until 12 June, the job starts on 11 June: he has it.
    expect(
      document
        .querySelector('[data-requirement="vca_basic"]')
        ?.getAttribute("data-has"),
    ).toBe("true");
    expect(
      screen.getAllByText("Jullie vaste afspraak Seizoen 2099").length,
    ).toBeGreaterThan(0);

    await page.user.click(await summaryButton("Uitnodiging versturen"));
    await waitFor(() =>
      expect(page.router.state.location.pathname).toBe("/projecten/p1/team"),
    );
    const save = page.calls.find((c) => c.name === "save_booking_draft")
      ?.args as Record<string, unknown>;
    expect(save).toMatchObject({
      p_project: "p1",
      p_connection: "c1",
      p_email: null,
      p_roles: ["r1"],
      p_starts: "2099-06-11",
      p_ends: "2099-06-13",
      p_agreement: "sa1",
      p_terms: null,
    });
    expect(sent).toEqual([
      { name: "send-booking-invite", body: { bookingId: "b1" } },
    ]);
    expect(
      await screen.findByText(
        "De uitnodiging is verstuurd naar Sven de Vries.",
      ),
    ).toBeTruthy();
  });

  it("after sending, Inhuur asks again, also when it was open just before (found by the main flow)", async () => {
    functions(() => ({ ok: true, data: { bookingId: "b1", mailed: true } }));
    const page = open("/projecten/p1/team");
    await page.user.click(
      (
        await screen.findAllByRole("link", {
          name: "Persoon inhuren zonder shifts",
        })
      )[0]!,
    );
    await page.user.type(
      await screen.findByLabelText(
        "Zoek in je netwerk, of vul een e-mailadres in",
      ),
      "sven",
    );
    await page.user.click(
      screen.getByRole("button", { name: "Kies Sven de Vries" }),
    );
    await page.user.click(screen.getByText("Rigger"));
    const before = page.calls.filter((c) => c.name === "project_people").length;
    await page.user.click(await summaryButton("Uitnodiging versturen"));
    await waitFor(() =>
      expect(page.router.state.location.pathname).toBe("/projecten/p1/team"),
    );
    await waitFor(() =>
      expect(
        page.calls.filter((c) => c.name === "project_people").length,
      ).toBeGreaterThan(before),
    );
  });

  it("invites an address outside the network, with the terms as spoken, and no price suggested", async () => {
    functions(() => ({ ok: true, data: { bookingId: "b1", mailed: true } }));
    const page = open("/projecten/p1/inhuren");
    await page.user.type(
      await screen.findByLabelText(
        "Zoek in je netwerk, of vul een e-mailadres in",
      ),
      "nieuw@licht.nl",
    );
    await page.user.click(
      screen.getByRole("button", { name: "nieuw@licht.nl uitnodigen" }),
    );
    expect(screen.getByText(/staat nog niet in je netwerk/)).toBeTruthy();
    expect(
      screen.getByText(/Vul in wat jullie hebben afgesproken/),
    ).toBeTruthy();
    expect(document.body.textContent).not.toMatch(/€\s?\d/);
  });

  it("does not send with nothing chosen, and says what is missing", async () => {
    const sent = functions(() => ({
      ok: true,
      data: { bookingId: "b1", mailed: true },
    }));
    const page = open("/projecten/p1/inhuren");
    await page.user.click(await summaryButton("Uitnodiging versturen"));
    expect(
      await screen.findByText(
        "Kies iemand uit je netwerk, of vul een geldig e-mailadres in.",
      ),
    ).toBeTruthy();
    expect(
      screen.getByText("Kies een of meer rollen met hetzelfde werkland."),
    ).toBeTruthy();
    expect(page.calls.some((c) => c.name === "save_booking_draft")).toBe(false);
    expect(sent).toEqual([]);
  });

  it("opens with the person from the network already chosen", async () => {
    open("/projecten/p1/inhuren?verbinding=c2");
    expect((await screen.findAllByText("Anna Bakker")).length).toBeGreaterThan(
      0,
    );
    expect(document.querySelector('[data-candidate-chosen="c2"]')).toBeTruthy();
  });

  it("opened with someone who has a standing agreement, it is filled in at once and said once in the blocks", async () => {
    open("/projecten/p1/inhuren?verbinding=c1");
    expect(
      (await screen.findAllByText("Jullie vaste afspraak Seizoen 2099")).length,
    ).toBeGreaterThan(0);
    // Wie no longer repeats it: De afspraken and the summary say which agreement applies (rule 10).
    expect(screen.queryByText(/^Vaste afspraak:/)).toBeNull();
    expect(document.querySelector('[data-agreement="sa1"]')).toBeTruthy();
    expect(
      screen.queryByText(/Vul in wat jullie hebben afgesproken/),
    ).toBeNull();
  });

  it("opened with someone without a standing agreement, the terms are asked", async () => {
    open("/projecten/p1/inhuren?verbinding=c2");
    expect(
      await screen.findByText(/Vul in wat jullie hebben afgesproken/),
    ).toBeTruthy();
    expect(screen.getByText("Wat jullie hebben besproken")).toBeTruthy();
    expect(screen.queryByText(/Jullie vaste afspraak/)).toBeNull();
  });

  it("on a phone the buttons stand in the bar at the bottom, and Uitnodiging versturen there sends", async () => {
    functions(() => ({ ok: true, data: { bookingId: "b1", mailed: true } }));
    const page = open("/projecten/p1/inhuren");
    await waitFor(() =>
      expect(document.querySelector("[data-sticky-action]")).toBeTruthy(),
    );
    const bar = document.querySelector<HTMLElement>("[data-sticky-action]")!;
    expect(
      within(bar).getByRole("button", { name: "Uitnodiging versturen" }),
    ).toBeTruthy();
    expect(
      within(bar).getByRole("button", { name: "Als concept bewaren" }),
    ).toBeTruthy();
    // The summary hides its own buttons on a phone, so they never stand twice.
    const summary = document.querySelector<HTMLElement>("[data-send-summary]")!;
    expect(
      within(summary)
        .getByRole("button", { name: "Uitnodiging versturen" })
        .closest(".max-sm\\:hidden"),
    ).toBeTruthy();
    await page.user.click(
      within(bar).getByRole("button", { name: "Uitnodiging versturen" }),
    );
    expect(
      await screen.findByText(
        "Kies iemand uit je netwerk, of vul een geldig e-mailadres in.",
      ),
    ).toBeTruthy();
    expect(page.calls.some((c) => c.name === "save_booking_draft")).toBe(false);
  });

  it("on a laptop the buttons stand only in the summary: the bar is for a phone, the head has none", async () => {
    open("/projecten/p1/inhuren");
    const bar = await waitFor(() => {
      const found = document.querySelector<HTMLElement>("[data-sticky-action]");
      expect(found).toBeTruthy();
      return found!;
    });
    // The bar is hidden from 640 pixels, and the summary keeps its buttons there.
    expect(bar.className).toContain("sm:hidden");
    const summary = document.querySelector<HTMLElement>("[data-send-summary]")!;
    const own = within(summary).getByRole("button", {
      name: "Uitnodiging versturen",
    });
    expect(own.closest(".max-sm\\:hidden")).toBeTruthy();
    expect(own.closest(".sm\\:hidden")).toBeNull();
    // Never a third time in the head of the page (PageShell bar, phoneOnly).
    const head = document.querySelector<HTMLElement>(
      "[data-page-shell] header",
    )!;
    expect(
      within(head).queryByRole("button", { name: "Uitnodiging versturen" }),
    ).toBeNull();
    expect(
      within(head).queryByRole("button", { name: "Als concept bewaren" }),
    ).toBeNull();
  });

  it("warns when he is already on this project in these days", async () => {
    const page = open("/projecten/p1/inhuren?verbinding=c1", {
      rpc: {
        hire_context: context({
          candidates: [
            {
              ...sven,
              on_project: [{ starts_on: "2099-06-12", ends_on: "2099-06-12" }],
            },
          ],
        }),
      },
    });
    await page.user.click(await screen.findByText("Rigger"));
    expect(
      screen.getByText(/staat in deze periode al op dit project/),
    ).toBeTruthy();
  });

  it("without the right to hire, a new job shows why", async () => {
    open("/projecten/p1/inhuren", { entitled: false });
    expect(
      await screen.findByText("Persoon inhuren", { selector: "h2" }),
    ).toBeTruthy();
    expect(
      screen.queryByRole("button", { name: "Uitnodiging versturen" }),
    ).toBeNull();
  });
});

describe("J2 Inhuur without shifts", () => {
  it("has the way to Persoon inhuren zonder shifts for a planner", async () => {
    open("/projecten/p1/team");
    const link = (
      await screen.findAllByRole("link", {
        name: "Persoon inhuren zonder shifts",
      })
    )[0]!;
    expect(link.getAttribute("href")).toBe("/projecten/p1/inhuren");
  });

  it("not for an employee", async () => {
    open("/projecten/p1/team", { orgRole: "employee" });
    await screen.findByRole("heading", { level: 1, name: "Festival Noord" });
    expect(screen.queryByRole("link", { name: /Persoon inhuren/ })).toBeNull();
  });
});

describe("Inhuren from E12", () => {
  it("chooses a running project and opens E6 with the person", async () => {
    const page = open("/netwerk/c1");
    await page.user.click(
      (await screen.findAllByRole("button", { name: "Inhuren" }))[0]!,
    );
    expect(await screen.findByText("Sven de Vries inhuren")).toBeTruthy();
    await page.user.click(await screen.findByText("Festival Noord"));
    await page.user.click(screen.getByRole("button", { name: "Verder" }));
    await waitFor(() =>
      expect(page.router.state.location.pathname).toBe("/projecten/p1/inhuren"),
    );
    expect(page.router.state.location.search).toBe("?verbinding=c1");
  });
});

describe("the rules of E6", () => {
  it("the last day to answer: the days of the setting, never on or after the first day", () => {
    const now = new Date("2099-06-01T10:00:00Z");
    expect(defaultDeadline("2099-06-20", 3, now)).toBe("2099-06-04");
    expect(defaultDeadline("2099-06-03", 3, now)).toBe("2099-06-02");
    expect(defaultDeadline("2099-06-01", 3, now)).toBeNull();
  });

  it("offers a standing agreement only for roles it covers (ARCHITECTUUR 3.143)", () => {
    const candidate = {
      agreements: [{ id: "sa1", name: "Podiumbouw", effectiveFrom: "2099-01-01", terms: null, covers: ["r1"] }],
    };
    expect(agreementsFor(candidate, "2099-06-11", ["r1"]).map((a) => a.id)).toEqual(["sa1"]);
    expect(agreementsFor(candidate, "2099-06-11", ["r2"])).toEqual([]);
    expect(agreementsFor(candidate, "2099-06-11", ["r1", "r2"])).toEqual([]);
    expect(agreementsFor(candidate, "2099-06-11", []).map((a) => a.id)).toEqual(["sa1"]);
    expect(agreementsFor(candidate, "2098-12-31", ["r1"])).toEqual([]);
  });

  it("the requirements of more roles together, each once", () => {
    const roles = [
      {
        id: "r1",
        certificates: [
          { typeKey: "vca_basic", customName: null },
          { typeKey: "other", customName: "Eigen pas" },
        ],
      },
      {
        id: "r2",
        certificates: [
          { typeKey: "vca_basic", customName: null },
          { typeKey: "other", customName: "eigen pas" },
        ],
      },
    ];
    expect(requirementsOf(roles, ["r1", "r2"])).toHaveLength(2);
    expect(requirementsOf(roles, [])).toHaveLength(0);
  });

  it("a certificate counts when it holds on the first day; Anders never by itself", () => {
    const shared = [
      {
        typeKey: "vca_basic",
        customName: null,
        name: "VCA Basis",
        validUntil: "2099-06-10",
      },
    ];
    expect(
      covers({ typeKey: "vca_basic", customName: null }, shared, "2099-06-10"),
    ).toBe(true);
    expect(
      covers({ typeKey: "vca_basic", customName: null }, shared, "2099-06-11"),
    ).toBe(false);
    expect(
      covers(
        { typeKey: "other", customName: "VCA Basis" },
        shared,
        "2099-06-10",
      ),
    ).toBe(false);
  });
});
