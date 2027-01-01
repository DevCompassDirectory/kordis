// What is left of E6 Persoon inhuren since O.53a: its old address opens Uitvragen, Inhuren from E12 opens Uitvragen,
// and the rules of the form (step 2.6, ARCHITECTUUR 3.67). The form itself is tested under a chain and a crew
// request (chain.test, crew tests).
import { render, screen, waitFor } from "@testing-library/react";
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
import ProjectPage from "~/modules/projects/pages/ProjectPage";
import ProjectRedirect from "~/modules/projects/pages/ProjectRedirect";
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
              { path: "uitvragen", Component: () => <p>Uitvragen</p> },
              { path: "inhuren", Component: ProjectRedirect },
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

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  resetSessionForTest();
  setSupabaseForTest(undefined);
  document.body.innerHTML = "";
  localStorage.clear();
  sessionStorage.clear();
});

describe("the old address of E6 (O.53a)", () => {
  it("opens Uitvragen of the same project and drops what only E6 could use", async () => {
    const page = open("/projecten/p1/inhuren?concept=b1");
    await waitFor(() =>
      expect(page.router.state.location.pathname).toBe("/projecten/p1/uitvragen"),
    );
    expect(page.router.state.location.search).toBe("");
  });
});

describe("Inhuren from E12", () => {
  it("chooses a running project and opens Uitvragen (O.53a)", async () => {
    const page = open("/netwerk/c1");
    await page.user.click(
      (await screen.findAllByRole("button", { name: "Inhuren" }))[0]!,
    );
    expect(await screen.findByText("Sven de Vries inhuren")).toBeTruthy();
    await page.user.click(await screen.findByText("Festival Noord"));
    await page.user.click(screen.getByRole("button", { name: "Verder" }));
    await waitFor(() =>
      expect(page.router.state.location.pathname).toBe("/projecten/p1/uitvragen"),
    );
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
