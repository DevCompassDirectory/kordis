// E4.7 Kosten (O.54), inside the shell of the app with a pretend Supabase. What the database counts, and that a
// project lead or an employee gets null, is checked in test.sql (N931 to N934); here what the tab shows.
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import AppLayout from "~/app/AppLayout";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import { type CostPerson, costLines, costsCsv, hoursOf, type ProjectCosts, sumPeople } from "~/modules/projects/costs";
import ProjectCostsTab from "~/modules/projects/pages/ProjectCostsTab";
import ProjectPage from "~/modules/projects/pages/ProjectPage";
import { fakeSupabase, membership } from "~/test/fakeSupabase";
import { pickOption } from "~/test/pickOption";
import { formatShortDay } from "~/core/i18n/format";

const project = {
  id: "p1",
  org_id: "a",
  name: "Festival Zuid",
  reference: null,
  starts_on: "2099-01-04",
  ends_on: "2099-01-06",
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

const person = (extra: Partial<CostPerson>): CostPerson => ({
  key: "b:1",
  kind: "booking",
  name: "Sven de Vries",
  groupKey: null,
  groupName: null,
  via: null,
  priced: true,
  rateCents: 4000,
  rateHidden: false,
  rateUnit: "hour",
  hoursPerDay: null,
  surcharges: null,
  days: [],
  ...extra,
});

const day = (d: string, minutes: number, hoursCents: number, surchargeCents = 0, kinds: string[] = []) => ({
  day: d,
  shifts: 1,
  minutes,
  hoursCents,
  surchargeCents,
  kinds: kinds as CostPerson["days"][number]["kinds"],
});

const costs: ProjectCosts = {
  budgetCents: 150000,
  times: { eveningFrom: 18, nightFrom: 0, nightUntil: 6 },
  places: { total: 6, filled: 5, open: 1 },
  averageCents: 32075,
  fullCents: 160375,
  days: ["2099-01-04", "2099-01-05", "2099-01-06"],
  people: [
    person({
      surcharges: { surcharge_weekend_pct: 110, surcharge_evening_pct: 125, surcharge_night_cents: 500, surcharge_night_unit: "hour" },
      days: [
        day("2099-01-04", 540, 36000),
        day("2099-01-05", 420, 28000, 2800, ["weekend"]),
        day("2099-01-06", 480, 32000, 7000, ["evening", "night"]),
      ],
    }),
    person({ key: "e:1", kind: "employee", name: "Ilse Verhoef", rateCents: null, rateHidden: true, days: [day("2099-01-04", 540, 22500)] }),
    person({ key: "b:2", name: "Mark Jansen", priced: false, rateCents: null, rateUnit: null, days: [day("2099-01-05", 540, 0)] }),
  ],
};

function openTab(answer: unknown, role = "planner", extra: Record<string, unknown> = {}) {
  const fake = fakeSupabase({
    user: { id: "u1", email: "petra@podium.nl" },
    tables: {
      org_members: [membership("a", "Podium Noord", "company", role)],
      organizations: [{ id: "a", free_dossiers_used: 0 }],
      org_entitlements: [{ org_id: "a", module_key: "core", is_active: true, source: "pilot", valid_until: "2099-12-31" }],
    },
    rpc: {
      admin_step: "none",
      project_detail: [project],
      project_abroad: { active: false, countries: [], people: [] },
      project_chain: { roots: [] },
      project_costs: answer,
      ...extra,
    },
  });
  const router = createMemoryRouter(
    [
      {
        Component: AppLayout,
        children: [{ path: "/projecten/:id", Component: ProjectPage, children: [{ path: "kosten", Component: ProjectCostsTab }] }],
      },
    ],
    { initialEntries: ["/projecten/p1/kosten"] },
  );
  render(<RouterProvider router={router} />);
  const costCalls = () => fake.calls.filter((c) => c.name === "project_costs");
  return { ...fake, costCalls, user: userEvent.setup() };
}

afterEach(() => {
  cleanup();
  setSupabaseForTest(null);
  resetSessionForTest();
});

describe("the sums of Kosten", () => {
  it("adds hours and surcharges, and leaves out whoever has no price", () => {
    const all = sumPeople(costs.people);
    expect(all.totalCents).toBe(128300);
    expect(all.kinds).toEqual(["evening", "night", "weekend"]);
    expect(sumPeople(costs.people, "2099-01-05").totalCents).toBe(30800);
  });

  it("groups a crew supplier and a zzp'er with people, the zzp'er first", () => {
    const lines = costLines([
      person({ key: "b:1", name: "Sven", days: [day("2099-01-04", 60, 100)] }),
      person({ key: "b:9", name: "Alexandra", days: [day("2099-01-04", 60, 100)] }),
      person({ key: "b:10", name: "Anna", groupKey: "b:9", via: "Alexandra", priced: false, days: [day("2099-01-04", 60, 0)] }),
      person({ key: "c:1", kind: "crew", name: "Tom", groupKey: "s:x", groupName: "Podium Crew", days: [day("2099-01-04", 60, 100)] }),
    ]);
    expect(lines.map((l) => (l.type === "person" ? l.person.name : `${l.name}: ${l.members.map((m) => m.name).join(", ")}`))).toEqual([
      "Sven",
      "Alexandra: Alexandra, Anna",
      "Podium Crew: Tom",
    ]);
  });

  it("writes hours with a comma and a csv cell with a separator in quotes", () => {
    expect(hoursOf(1530)).toBe("25,5");
    expect(costsCsv(["Wie"], [["de Vries; Sven"]])).toBe('Wie\r\n"de Vries; Sven"\r\n');
  });
});

describe("the tab Kosten", () => {
  it("shows the tiles, the price from the agreement and Samen, and the total above the budget", async () => {
    openTab(costs);
    expect(await screen.findByText("5 van 6 plekken · 86% van je begroting")).toBeTruthy();
    expect(screen.getByText("ca. € 1.604")).toBeTruthy();
    expect(screen.getByText("€ 104 boven je begroting").className).toContain("text-alert-fg");
    const table = screen.getByRole("table", { name: "Kosten per persoon" });
    const sven = within(table).getByText("Sven de Vries").closest("tr")!;
    expect(within(sven).getByText("€ 40,00 per uur")).toBeTruthy();
    expect(within(sven).getByText("avond 25%, nacht € 5,00 per uur, weekend 10%")).toBeTruthy();
    expect(within(sven).getByText("€ 1.058,00").closest("td")!.className).toContain("whitespace-nowrap");
    const ilse = within(table).getByText("Ilse Verhoef").closest("tr")!;
    expect(within(ilse).getByText("intern tarief")).toBeTruthy();
    const mark = within(table).getByText("Mark Jansen").closest("tr")!;
    expect(within(mark).getByText("geen prijs in de afspraak")).toBeTruthy();
    const foot = table.querySelector("tfoot")!;
    expect(within(foot as HTMLElement).getByText("€ 1.283,00")).toBeTruthy();
    expect(screen.getByText("Wie geen prijs in de afspraak heeft, telt niet mee in de bedragen.")).toBeTruthy();
  });

  it("narrows the rows and Samen to one day, and keeps the tiles", async () => {
    const { user } = openTab(costs);
    await screen.findByRole("table", { name: "Kosten per persoon" });
    await pickOption(user, screen.getByLabelText("Dag"), formatShortDay("2099-01-05"));
    const table = screen.getByRole("table", { name: "Kosten per persoon" });
    expect(within(table).queryByText("Ilse Verhoef")).toBeNull();
    expect(within(table.querySelector("tfoot") as HTMLElement).getByText("€ 308,00")).toBeTruthy();
    expect(screen.getByText("5 van 6 plekken · 86% van je begroting")).toBeTruthy();
  });

  it("gives a project lead I2, asks nothing and shows no tab Kosten", async () => {
    const { costCalls } = openTab(null, "project_lead", { org_owner_name: "Olga de Wit" });
    expect(await screen.findByText("Hier staat een hek voor")).toBeTruthy();
    expect(costCalls()).toEqual([]);
    expect(screen.queryByRole("link", { name: "Kosten" })).toBeNull();
  });

  it("gives I2 when the database refuses", async () => {
    openTab(null, "owner", { org_owner_name: "Olga de Wit" });
    expect(await screen.findByText("Hier staat een hek voor")).toBeTruthy();
  });
});
