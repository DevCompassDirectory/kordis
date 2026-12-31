// J1 Dagen (P.7, ARCHITECTUUR 3.94), inside the shell of the app, with a pretend Supabase and pretend functions.
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import AppLayout from "~/app/AppLayout";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import ProjectDaysTab from "~/modules/projects/pages/ProjectDaysTab";
import ProjectPage from "~/modules/projects/pages/ProjectPage";
import {
  periodDays,
  planningTotals,
  type Planning,
} from "~/modules/projects/planning";
import { fakeSupabase, membership } from "~/test/fakeSupabase";

const project = {
  id: "p1",
  org_id: "a",
  name: "Festival Noord",
  reference: null,
  starts_on: "2099-06-10",
  ends_on: "2099-06-12",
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

const roleRow = (id: string, name: string) => ({
  id,
  name,
  headcount: 2,
  hired: 0,
  starts_on: "2099-06-10",
  ends_on: "2099-06-12",
  country_code: "NL",
  certificates: [],
  answered: 11,
  proposals: 0,
  questions: 0,
  has_invites: false,
});

const shift = (
  id: string,
  day: string,
  name: string,
  extra: Record<string, unknown> = {},
) => ({
  id,
  day,
  name,
  startsAt: `${day}T06:00:00Z`,
  endsAt: `${day}T15:00:00Z`,
  updatedAt: `${day}T00:00:00Z`,
  needs: [{ roleId: "r1", count: 4, inquired: 0 }],
  people: [],
  ...extra,
});

const plan = (shifts: unknown[], extra: Record<string, unknown> = {}) => ({
  projectId: "p1",
  startsOn: "2099-06-10",
  endsOn: "2099-06-12",
  confirmedAt: null,
  open: true,
  changedSinceConfirm: false,
  shifts,
  ...extra,
});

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

function open(planning: unknown, roles = [roleRow("r1", "stagehand")]) {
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
      project_planning: planning,
      project_roles_overview: roles,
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
            children: [{ path: "dagen", Component: ProjectDaysTab }],
          },
          { path: "/projecten/:id/bewerken", Component: () => <p>bewerken</p> },
        ],
      },
    ],
    { initialEntries: ["/projecten/p1/dagen"] },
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

describe("J1 Dagen", () => {
  it("counts days, shifts and places, and every day of the period stands there", () => {
    expect(periodDays("2099-06-10", "2099-06-12")).toEqual([
      "2099-06-10",
      "2099-06-11",
      "2099-06-12",
    ]);
    const totals = planningTotals(
      plan([
        shift("s1", "2099-06-10", "Opbouw"),
        shift("s2", "2099-06-10", "Show"),
      ]) as Planning,
    );
    expect(totals).toMatchObject({ days: 1, shifts: 2, slots: 8 });
  });

  it("a new project: all days, empty, with how to begin", async () => {
    open(plan([]));
    expect(
      (await screen.findAllByText("Nog geen shifts")).length,
    ).toBeGreaterThan(0);
    expect(screen.getAllByText("Geen werk op deze dag")).toHaveLength(3);
    expect(screen.getByText(/Zet de shifts van een dag erin/)).toBeTruthy();
    // Four steps as the first tabs: Opzet, Uitvragen, Inplannen and Dossiers (3.101, 3.134, D.7).
    const steps = screen.getByRole("navigation", {
      name: "Stappen van dit project",
    });
    expect(
      within(steps).getByRole("link", { name: /Opzet/ }).getAttribute("href"),
    ).toBe("/projecten/p1/rollen");
    expect(within(steps).getByRole("link", { name: /Uitvragen/ })).toBeTruthy();
    expect(within(steps).getByRole("link", { name: /Inplannen/ })).toBeTruthy();
    expect(within(steps).getByRole("link", { name: /Dossiers/ })).toBeTruthy();
  });

  it("the tabs are the four steps, then Chat and Historie; no tab Dagen, Rollen or Mensen", async () => {
    open(plan([]));
    const tabs = await screen.findByRole("navigation", {
      name: "Stappen van dit project",
    });
    expect(
      within(tabs)
        .getAllByRole("link")
        .map((l) => l.textContent),
    ).toEqual(["Opzet", "Uitvragen", "Inplannen", "Dossiers", "Chat", "Historie"]);
    expect(
      within(tabs).getByRole("link", { name: "Chat" }).getAttribute("href"),
    ).toBe("/projecten/p1/chat");
  });

  it("a shift shows its times, who is needed and how many stand, never a price", async () => {
    open(plan([shift("s1", "2099-06-10", "Opbouw")]));
    expect(await screen.findByText("Opbouw, 08:00 tot 17:00")).toBeTruthy();
    expect(screen.getByText("4 × stagehand")).toBeTruthy();
    expect(screen.getByText("0 van de 4")).toBeTruthy();
    expect(screen.getByText("1 dag, 1 shift, 4 plekken")).toBeTruthy();
    // Inplannen counts the places that are open (O.46).
    expect(within(screen.getByRole("link", { name: /Inplannen/ })).getByLabelText("4 open plekken").textContent).toBe("4");
    expect(document.body.textContent).not.toMatch(/€/);
  });

  it("adds a shift past midnight with a role whose number starts at the role's, through save-shift", async () => {
    const calls = functions(() => ({
      ok: true,
      data: { shiftId: "s9", mailed: 0 },
    }));
    const { user } = open(plan([]));
    const day = await screen.findByRole("region", { name: /11-06-2099/ });
    await user.click(
      within(day).getByRole("button", { name: "Shift toevoegen" }),
    );
    const form = await screen.findByRole("dialog");
    await user.type(within(form).getByLabelText(/Naam van de shift/), "Afbouw");
    const start = within(form).getByLabelText("Begin");
    const end = within(form).getByLabelText("Eind");
    await user.clear(start);
    await user.type(start, "18:00");
    await user.clear(end);
    await user.type(end, "02:00");
    expect(within(form).getByText(/Eindigt de volgende dag/)).toBeTruthy();
    await user.click(within(form).getByLabelText("stagehand"));
    // The number starts at what the role asks (2), and the planner sets it for this shift.
    const count = form.querySelector('input[name="count-r1"]') as HTMLInputElement;
    expect(count.value).toBe("2");
    await user.clear(count);
    await user.type(count, "3");
    await user.click(within(form).getByRole("button", { name: "Opslaan" }));
    await waitFor(() =>
      expect(calls.find((c) => c.name === "save-shift")).toBeTruthy(),
    );
    expect(calls.find((c) => c.name === "save-shift")!.body).toEqual({
      projectId: "p1",
      shiftId: null,
      day: "2099-06-11",
      name: "Afbouw",
      startsAt: "18:00",
      endsAt: "02:00",
      needs: [{ roleId: "r1", count: 3 }],
    });
  });

  it("a new shift starts from one on the project with one click: name, times and who is needed", async () => {
    const calls = functions(() => ({
      ok: true,
      data: { shiftId: "s9", mailed: 0 },
    }));
    const { user } = open(
      plan([
        shift("s1", "2099-06-10", "Opbouw"),
        shift("s2", "2099-06-11", "Opbouw"),
      ]),
    );
    const day = await screen.findByRole("region", { name: /12-06-2099/ });
    await user.click(
      within(day).getByRole("button", { name: "Shift toevoegen" }),
    );
    const form = await screen.findByRole("dialog");
    // The same shift twice on the project is offered once.
    const earlier = form.querySelector("[data-shift-earlier]") as HTMLElement;
    expect(within(earlier).getAllByRole("button")).toHaveLength(1);
    await user.click(
      within(earlier).getByRole("button", { name: "Opbouw, 08:00 tot 17:00" }),
    );
    expect(
      (within(form).getByLabelText(/Naam van de shift/) as HTMLInputElement)
        .value,
    ).toBe("Opbouw");
    await user.click(within(form).getByRole("button", { name: "Opslaan" }));
    await waitFor(() =>
      expect(calls.find((c) => c.name === "save-shift")).toBeTruthy(),
    );
    expect(calls.find((c) => c.name === "save-shift")!.body).toEqual({
      projectId: "p1",
      shiftId: null,
      day: "2099-06-12",
      name: "Opbouw",
      startsAt: "08:00",
      endsAt: "17:00",
      needs: [{ roleId: "r1", count: 4 }],
    });
  });

  it("refuses an end equal to the begin, in the form", async () => {
    const calls = functions(() => ({ ok: true, data: {} }));
    const { user } = open(plan([]));
    const day = await screen.findByRole("region", { name: /10-06-2099/ });
    await user.click(
      within(day).getByRole("button", { name: "Shift toevoegen" }),
    );
    const form = await screen.findByRole("dialog");
    await user.type(within(form).getByLabelText(/Naam van de shift/), "Show");
    const end = within(form).getByLabelText("Eind");
    await user.clear(end);
    await user.type(end, "08:00");
    await user.click(within(form).getByRole("button", { name: "Opslaan" }));
    expect(
      await within(form).findByText(
        "Het eind is gelijk aan het begin. Kies een ander eind.",
      ),
    ).toBeTruthy();
    expect(calls).toHaveLength(0);
  });

  it("copies a day to the days the planner ticks, through copy-shifts", async () => {
    const calls = functions(() => ({ ok: true, data: { made: 2, mailed: 0 } }));
    const { user } = open(plan([shift("s1", "2099-06-10", "Opbouw")]));
    await user.click(
      await screen.findByRole("button", { name: "Dag kopiëren" }),
    );
    const dialog = await screen.findByRole("dialog");
    await user.click(
      within(dialog).getByLabelText("Alle dagen van het project"),
    );
    await user.click(within(dialog).getByRole("button", { name: "Kopiëren" }));
    await waitFor(() =>
      expect(calls.find((c) => c.name === "copy-shifts")?.body).toEqual({
        shiftIds: ["s1"],
        days: ["2099-06-11", "2099-06-12"],
      }),
    );
    expect(
      await screen.findByText("De dag is gekopieerd naar 2 dagen."),
    ).toBeTruthy();
  });

  it("changing the times with people on the shift says first how it goes on", async () => {
    const calls = functions(() => ({
      ok: true,
      data: { shiftId: "s1", mailed: 1 },
    }));
    const people = [
      {
        id: "a1",
        kind: "booking",
        roleId: "r1",
        state: "accepted",
        name: "Sven de Vries",
      },
    ];
    const { user } = open(
      plan([shift("s1", "2099-06-10", "Opbouw", { people })]),
    );
    const day = await screen.findByRole("region", { name: /10-06-2099/ });
    await user.click(within(day).getByRole("button", { name: "Meer" }));
    await user.click(await screen.findByRole("menuitem", { name: "Wijzigen" }));
    const form = await screen.findByRole("dialog");
    const start = within(form).getByLabelText("Begin");
    await user.clear(start);
    await user.type(start, "09:00");
    await user.click(within(form).getByRole("button", { name: "Opslaan" }));
    const confirm = await screen.findByRole("dialog", {
      name: "Tijden van Opbouw aanpassen",
    });
    expect(
      within(confirm).getByText(/krijgt de nieuwe tijden als voorstel/),
    ).toBeTruthy();
    expect(calls).toHaveLength(0);
    await user.click(
      within(confirm).getByRole("button", { name: "Tijden aanpassen" }),
    );
    await waitFor(() =>
      expect(calls.find((c) => c.name === "save-shift")?.body).toMatchObject({
        shiftId: "s1",
        startsAt: "09:00",
      }),
    );
  });

  it("removing a shift names who stands on it", async () => {
    const calls = functions(() => ({ ok: true, data: { mailed: 1 } }));
    const people = [
      {
        id: "a1",
        kind: "employee",
        roleId: "r1",
        state: "employee",
        name: "Mila Jansen",
      },
    ];
    const { user } = open(
      plan([shift("s1", "2099-06-10", "Opbouw", { people })]),
    );
    const day = await screen.findByRole("region", { name: /10-06-2099/ });
    await user.click(within(day).getByRole("button", { name: "Meer" }));
    await user.click(
      await screen.findByRole("menuitem", { name: "Shift weghalen" }),
    );
    const dialog = await screen.findByRole("dialog");
    expect(
      within(dialog).getByText(
        "Op deze shift staan Mila Jansen. Ze krijgen een melding dat de shift vervalt.",
      ),
    ).toBeTruthy();
    await user.click(within(dialog).getByRole("button", { name: "Weghalen" }));
    await waitFor(() =>
      expect(calls.find((c) => c.name === "remove-shift")?.body).toEqual({
        shiftId: "s1",
      }),
    );
  });

  it("without a subscription: readable, nothing to change", async () => {
    open(plan([shift("s1", "2099-06-10", "Opbouw")], { open: false }));
    expect(await screen.findByText("Opbouw, 08:00 tot 17:00")).toBeTruthy();
    expect(
      screen.getByText(
        "Je kunt de dagen lezen. Aanpassen kan weer als je abonnement loopt.",
      ),
    ).toBeTruthy();
    expect(
      screen.queryByRole("button", { name: "Shift toevoegen" }),
    ).toBeNull();
  });
});
