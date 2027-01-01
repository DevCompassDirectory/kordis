// E4.1 Dossiers and Per persoon in Inhuur (step 2.8, P.9b, ARCHITECTUUR 3.69, 3.101), inside the shell of the app,
// with a pretend Supabase and pretend functions. That the planner, the project lead and the zzp'er get the same facts for a job is checked in
// the database (N130); here that those facts give one step for all three.
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import AppLayout from "~/app/AppLayout";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import { personStep, stepInput } from "~/core/status/personStep";
import { groupByRole, peopleFrom } from "~/modules/projects/people";
import ProjectPage from "~/modules/projects/pages/ProjectPage";
import ProjectDossiersTab from "~/modules/projects/pages/ProjectDossiersTab";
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

const role = (
  id: string,
  name: string,
  extra: Record<string, unknown> = {},
) => ({
  id,
  name,
  headcount: 2,
  startsOn: "2099-06-11",
  endsOn: "2099-06-13",
  hired: 1,
  ...extra,
});

const person = (
  id: string,
  name: string,
  extra: Record<string, unknown> = {},
) => ({
  id,
  personName: name,
  businessName: null,
  roleIds: ["r1"],
  startsOn: "2099-06-11",
  endsOn: "2099-06-13",
  invitedAt: "2099-06-01T10:00:00Z",
  remindedToday: false,
  step: facts(),
  missing: null,
  cancelledAt: null,
  cancelledBySide: null,
  cancelReason: null,
  declineReason: null,
  messages: 0,
  ...extra,
});

const list = (people: unknown[], extra: Record<string, unknown> = {}) => ({
  viewer: "manager",
  roles: [role("r1", "Rigger"), role("r2", "Stagehand", { headcount: 1 })],
  people,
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

// A project without shifts: Inhuur shows who was hired for whole days, with Per persoon at once (J2 3).
const planning = {
  projectId: "p1",
  startsOn: "2099-06-10",
  endsOn: "2099-06-14",
  confirmedAt: null,
  open: true,
  changedSinceConfirm: false,
  shifts: [],
};

// Inplannen (O.50): someone hired stands on a place; his panel opens from the menu of that place.
const onPlace = (state = "invited") => ({
  ...planning,
  shifts: [
    {
      id: "s1",
      day: "2099-06-11",
      name: "Opbouw",
      startsAt: "2099-06-11T06:00:00Z",
      endsAt: "2099-06-11T15:00:00Z",
      updatedAt: "2099-06-11T00:00:00Z",
      needs: [{ roleId: "r1", count: 1, inquired: 0 }],
      people: [
        { id: "a1", kind: "booking", roleId: "r1", state, name: "Sven de Vries", bookingId: "b1", memberId: null, startsAt: null, endsAt: null, missing: false, clash: null },
      ],
    },
  ],
});
async function openPanel(user: ReturnType<typeof userEvent.setup>) {
  await user.click(await screen.findByRole("button", { name: /Sven de Vries/ }));
  await user.click(await screen.findByRole("menuitem", { name: "Shifts en klus" }));
  return screen.findByRole("dialog");
}

function open(
  people: unknown,
  {
    orgRole = "planner",
    rpc = {} as Record<string, unknown>,
    at = "/projecten/p1/dossiers",
  } = {},
) {
  const fake = fakeSupabase({
    user: { id: "u1", email: "petra@podium.nl" },
    tables: {
      org_members: [membership("a", "Podium Noord", "company", orgRole)],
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
      project_people: people,
      job_proposals: [],
      booking_messages_for: [],
      project_planning: planning,
      project_roles_overview: [{ id: "r1", name: "Rigger" }],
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
          {
            path: "/projecten/:id",
            Component: ProjectPage,
            children: [
              { path: "dossiers", Component: ProjectDossiersTab },
              { path: "team", Component: ProjectTeamTab },
            ],
          },
          { path: "/projecten/:id/inhuren", Component: () => <p>inhuren</p> },
          {
            path: "/projecten/:id/rollen/:roleId",
            Component: () => <p>rol</p>,
          },
          { path: "/dossiers/:id/afronden", Component: () => <p>afronden</p> },
        ],
      },
    ],
    { initialEntries: [at] },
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

describe("E4.1 Dossiers", () => {
  it("Jij: afronden opent het dossier van deze klus (E9)", async () => {
    const { user, router, calls } = open(
      list([person("b1", "Sven de Vries")]),
      { rpc: { open_dossier: { code: "ok", dossierId: "d1" } } },
    );
    await user.click(
      (await screen.findAllByRole("button", { name: "Afronden" }))[0]!,
    );
    await waitFor(() =>
      expect(router.state.location.pathname).toBe("/dossiers/d1/afronden"),
    );
    expect(calls.find((c) => c.name === "open_dossier")?.args).toEqual({
      p_booking: "b1",
    });
  });

  it("een rol met open vragen: eerst naar die rol, met waarom", async () => {
    const { user, router } = open(list([person("b1", "Sven de Vries")]), {
      rpc: {
        open_dossier: {
          code: "role_open",
          roleId: "r1",
          roleName: "Rigger",
          projectId: "p1",
          count: 2,
        },
      },
    });
    await user.click(
      (await screen.findAllByRole("button", { name: "Afronden" }))[0]!,
    );
    await waitFor(() =>
      expect(router.state.location.pathname).toBe("/projecten/p1/rollen/r1"),
    );
    expect(
      await screen.findByText(
        "De rol Rigger heeft nog 2 open vragen. Beantwoord die eerst.",
      ),
    ).toBeTruthy();
  });

  it("Inplannen: het paneel van wie uitgenodigd is heeft Herinner", async () => {
    const calls = functions(() => ({
      ok: true,
      data: { bookingId: "b1", kind: "reminder", mailed: true },
    }));
    const { user } = open(
      list([
        person("b1", "Sven de Vries", {
          step: facts({ booking_state: "sent" }),
        }),
      ]),
      { at: "/projecten/p1/team", rpc: { project_planning: onPlace() } },
    );
    const panel = await openPanel(user);
    await user.click(within(panel).getByRole("button", { name: "Herinner" }));
    await waitFor(() =>
      expect(calls.at(-1)).toEqual({
        name: "remind-booking",
        body: { bookingId: "b1" },
      }),
    );
    expect(
      await screen.findByText("Herinnering verstuurd. Morgen kan het opnieuw."),
    ).toBeTruthy();
  });

  it("vandaag al herinnerd: geen Herinner in het paneel", async () => {
    const { user } = open(
      list([
        person("b1", "Sven de Vries", {
          step: facts({ booking_state: "sent" }),
          remindedToday: true,
        }),
      ]),
      { at: "/projecten/p1/team", rpc: { project_planning: onPlace() } },
    );
    const panel = await openPanel(user);
    expect(within(panel).getByRole("button", { name: "Bericht sturen" })).toBeTruthy();
    expect(within(panel).queryByRole("button", { name: "Herinner" })).toBeNull();
  });

  it("wie meer rollen heeft, staat een keer, onder zijn eerste rol; ontbrekende certificaten bij naam", async () => {
    open(
      list([
        person("b1", "Sven de Vries", {
          roleIds: ["r1", "r2"],
          step: facts({ missing_required: 1 }),
          missing: ["VCA Basis"],
        }),
      ]),
    );
    expect(await screen.findByText("Ook: Stagehand")).toBeTruthy();
    expect(screen.getAllByText("Sven de Vries")).toHaveLength(1);
    expect(screen.getByText("VCA Basis")).toBeTruthy();
    // A missing certificate does not stop the dossier (ARCHITECTUUR 3.144): it stands below the step.
    expect(screen.queryByText("Wacht op Sven de Vries")).toBeNull();
    expect(screen.getAllByText(/Dossier afronden|Rond het dossier van Sven de Vries af/).length).toBeGreaterThan(0);
  });

  it("wie nog niet antwoordde staat onder Uitgenodigd, ook zonder shifts; wat op je wacht staat bovenaan", async () => {
    open(
      list([
        person("b1", "Sven de Vries"),
        person("b2", "Anna Bakker", { step: facts({ booking_state: "sent" }) }),
      ]),
    );
    const waiting = await screen.findByRole("region", {
      name: "Wat op je wacht",
    });
    expect(
      within(waiting).getByText("Rond het dossier van Sven de Vries af"),
    ).toBeTruthy();
    expect(screen.getByRole("heading", { name: /Uitgenodigd/ })).toBeTruthy();
    expect(screen.getByText("Anna Bakker")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Herinner" })).toBeTruthy();
    expect(
      screen.getByText("Eigen medewerkers en crew van een leverancier zie je in Inplannen."),
    ).toBeTruthy();
    expect(
      screen
        .getAllByRole("link", { name: "Naar Inplannen" })[0]!
        .getAttribute("href"),
    ).toBe("/projecten/p1/team");
  });

  it("the empty job behind a voorlopig place waits on nobody; the bar says how many stand vast (3.197)", async () => {
    const board = onPlace("provisional");
    board.shifts[0]!.people[0] = { ...board.shifts[0]!.people[0]!, name: "Anna Bakker", bookingId: "b2" };
    open(list([
      person("b2", "Anna Bakker", { step: facts({ booking_state: "draft" }) }),
      person("b3", "Tom Smit", { step: facts({ booking_state: "draft" }) }),
    ]), {
      at: "/projecten/p1/team",
      rpc: { project_planning: board },
    });
    const bar = await waitFor(() => {
      const el = document.querySelector<HTMLElement>("[data-board-bar]");
      if (!el) throw new Error("no bar yet");
      return el;
    });
    expect(within(bar).getByText("· 0 vast")).toBeTruthy();
    expect((within(bar).getByRole("button", { name: "Iedereen vastleggen" }) as HTMLButtonElement).disabled).toBe(false);
    expect(await screen.findByText("De klus van Tom Smit staat nog in concept")).toBeTruthy();
    expect(screen.queryByText("De klus van Anna Bakker staat nog in concept")).toBeNull();
  });

  it("when everyone on a place stands vast, the bar says so and there is nothing to lay down (3.197)", async () => {
    const board = onPlace("accepted");
    board.shifts[0]!.people[0] = { ...board.shifts[0]!.people[0]!, confirmedAt: "2099-06-01T10:00:00Z" } as never;
    open(list([]), { at: "/projecten/p1/team", rpc: { project_planning: board } });
    const bar = await waitFor(() => {
      const el = document.querySelector<HTMLElement>("[data-board-bar]");
      if (!el) throw new Error("no bar yet");
      return el;
    });
    expect(within(bar).getByText("· 1 vast")).toBeTruthy();
    expect((within(bar).getByRole("button", { name: "Iedereen staat vast" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("a voorlopig name over the need still has something to lay down; a concept without terms still waits (0138)", async () => {
    const board = onPlace("accepted");
    const vast = { ...board.shifts[0]!.people[0]!, confirmedAt: "2099-06-01T10:00:00Z" };
    const over = { ...board.shifts[0]!.people[0]!, id: "a2", state: "provisional", name: "Anna Bakker", bookingId: "b2", noTerms: true };
    board.shifts[0]!.people = [vast, over] as never;
    open(list([person("b2", "Anna Bakker", { step: facts({ booking_state: "draft" }) })]), {
      at: "/projecten/p1/team",
      rpc: { project_planning: board },
    });
    const bar = await waitFor(() => {
      const el = document.querySelector<HTMLElement>("[data-board-bar]");
      if (!el) throw new Error("no bar yet");
      return el;
    });
    expect((within(bar).getByRole("button", { name: "Iedereen vastleggen" }) as HTMLButtonElement).disabled).toBe(false);
    expect(await screen.findByText("De klus van Anna Bakker staat nog in concept")).toBeTruthy();
  });

  it("Inhuur: wat op je wacht is een concept en een voorstel, niet wie op de zzp'er wacht", async () => {
    open(
      list([
        person("b1", "Sven de Vries", {
          step: facts({ booking_state: "sent" }),
        }),
        person("b2", "Anna Bakker", {
          step: facts({ booking_state: "draft" }),
        }),
        person("b3", "Tom Smit", {
          step: facts({
            booking_state: "sent",
            has_open_proposal: true,
            proposal_side: "worker",
          }),
        }),
      ]),
      { at: "/projecten/p1/team" },
    );
    const waiting = await screen.findByRole("region", {
      name: "Wat op je wacht",
    });
    expect(within(waiting).queryByText(/Sven de Vries/)).toBeNull();
    expect(
      within(waiting).getByText("De klus van Anna Bakker staat nog in concept"),
    ).toBeTruthy();
    expect(
      within(waiting).getByText("Tom Smit stelt andere afspraken voor"),
    ).toBeTruthy();
    expect(
      within(waiting)
        .getByRole("link", { name: "Verder" })
        .getAttribute("href"),
    ).toBe("/projecten/p1/inhuren?concept=b2");
    expect(
      within(waiting)
        .getByRole("link", { name: "Bekijk voorstel" })
        .getAttribute("href"),
    ).toBe("#voorstellen");
  });

  it("annuleren vraagt een reden, en kan daarna opnieuw uitnodigen", async () => {
    const calls = functions(() => ({
      ok: true,
      data: { bookingId: "b1", side: "hiring_org" },
    }));
    const { user, router } = open(
      list([
        person("b1", "Sven de Vries", {
          step: facts({ booking_state: "sent" }),
        }),
      ]),
      { at: "/projecten/p1/team", rpc: { project_planning: onPlace() } },
    );
    const panel = await openPanel(user);
    await user.click(within(panel).getByRole("button", { name: "Annuleren" }));
    const dialog = await screen.findByRole("dialog", { name: /annuleren/i });
    await user.click(
      within(dialog).getByRole("button", { name: "Klus annuleren" }),
    );
    expect(
      await within(dialog).findByText(
        "Geef een reden. Sven de Vries leest hem.",
      ),
    ).toBeTruthy();
    expect(calls.filter((c) => c.name === "cancel-booking")).toHaveLength(0);
    await user.type(
      within(dialog).getByLabelText("Reden"),
      "Het podium gaat niet door",
    );
    await user.click(
      within(dialog).getByLabelText(
        "Daarna een nieuwe uitnodiging beginnen met dezelfde gegevens",
      ),
    );
    await user.click(
      within(dialog).getByRole("button", { name: "Klus annuleren" }),
    );
    await waitFor(() =>
      expect(calls.at(-1)).toEqual({
        name: "cancel-booking",
        body: { bookingId: "b1", reason: "Het podium gaat niet door" },
      }),
    );
    await waitFor(() =>
      expect(router.state.location.search).toBe("?opnieuw=b1"),
    );
  });

  it("een bericht sturen bij een klus", async () => {
    const calls = functions(() => ({ ok: true, data: { bookingId: "b1" } }));
    const { user } = open(list([person("b1", "Sven de Vries")]));
    await screen.findByText("Sven de Vries");
    await user.click(
      within(
        document.querySelector("[data-dossier-people]") as HTMLElement,
      ).getByRole("button", { name: "Meer" }),
    );
    await user.click(
      await screen.findByRole("menuitem", { name: "Bericht sturen" }),
    );
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText("Nog geen berichten.")).toBeTruthy();
    await user.type(
      within(dialog).getByLabelText("Bericht aan Sven de Vries"),
      "Neem je harnas mee",
    );
    await user.click(
      within(dialog).getByRole("button", { name: "Bericht versturen" }),
    );
    await waitFor(() =>
      expect(calls.at(-1)).toEqual({
        name: "post-booking-message",
        body: { bookingId: "b1", body: "Neem je harnas mee" },
      }),
    );
  });

  it("stap 1 al bevestigd: onder Jij: afronden staat Nog vraag 12 en 13 (P.11a)", async () => {
    open(
      list([
        person("b1", "Sven de Vries", {
          step: facts({ dossier_state: "draft", dossier_role_done: true }),
        }),
        person("b2", "Anna Bakker", {
          step: facts({ dossier_state: "draft", dossier_role_done: false }),
        }),
      ]),
    );
    await screen.findAllByText("Sven de Vries");
    const rows = document.querySelector("[data-dossier-people]") as HTMLElement;
    expect(within(rows).getAllByText("Nog vraag 12 en 13")).toHaveLength(1);
    expect(
      peopleFrom(
        list([
          person("b1", "Sven de Vries", {
            step: facts({ dossier_role_done: true }),
          }),
        ]),
      )!.people[0]!.roleDone,
    ).toBe(true);
  });

  it("de projectleider: Wacht op planner, zonder knop", async () => {
    open(
      list(
        [
          person("b1", "Sven de Vries", {
            step: facts({ dossier_state: "draft", dossier_has_outcome: true }),
          }),
        ],
        { viewer: "project_lead" },
      ),
    );
    expect(await screen.findByText("Wacht op planner")).toBeTruthy();
    expect(
      screen.queryByRole("button", { name: "Bekijk en leg vast" }),
    ).toBeNull();
  });

  it("nog niemand geaccepteerd: nog geen dossiers, en de weg naar Inhuur", async () => {
    open(list([]));
    expect(
      await screen.findByText("Nog geen dossiers", { selector: "h2, h3, p" }),
    ).toBeTruthy();
    expect(
      screen.getByRole("link", { name: "Naar Inplannen" }).getAttribute("href"),
    ).toBe("/projecten/p1/team");
  });
});

describe("de stand op een plek", () => {
  const cases = [
    facts({ booking_state: "draft" }),
    facts({ booking_state: "sent" }),
    facts({
      booking_state: "sent",
      has_open_proposal: true,
      proposal_side: "worker",
    }),
    facts({
      booking_state: "sent",
      has_open_proposal: true,
      proposal_side: "hiring_org",
    }),
    facts({ missing_required: 2 }),
    facts({ has_valid_intake: false }),
    facts(),
    facts({ dossier_state: "draft", dossier_has_outcome: true }),
    facts({ dossier_state: "locked", agreement_state: "awaiting_signature" }),
    facts({ dossier_state: "locked", agreement_state: "signed" }),
    facts({ booking_state: "cancelled" }),
  ];

  it("dezelfde gegevens geven planner, projectleider en zzp'er dezelfde gebeurtenis", () => {
    for (const c of cases) {
      const planner = personStep(stepInput(c as never, "manager"));
      const lead = personStep(stepInput(c as never, "project_lead"));
      const worker = personStep(stepInput(c as never, "worker"));
      // Locking is the planner's: the lead waits for him. Otherwise one step.
      expect(lead).toBe(planner === "you_lock" ? "waiting_planner" : planner);
      // A missing certificate is the zzp'er's to upload; the company goes on with the dossier (ARCHITECTUUR 3.144).
      const missing = (c as { missing_required?: number }).missing_required ?? 0;
      const intake = (c as { has_valid_intake?: boolean }).has_valid_intake ?? true;
      const accepted = (c as { booking_state?: string }).booking_state === "accepted" && !(c as { has_open_proposal?: boolean }).has_open_proposal;
      expect(worker).toBe(missing > 0 && intake && accepted ? "waiting_worker" : planner);
    }
  });

  it("de lijst per rol en het omzetten", () => {
    const data = peopleFrom(
      list([
        person("b1", "Sven", { roleIds: ["r2", "r1"] }),
        person("b2", "Anna", { roleIds: ["gone"] }),
      ]),
    )!;
    const groups = groupByRole(data.people, data.roles);
    expect(groups.map((g) => [g.role.id, g.people.map((p) => p.id)])).toEqual([
      ["r1", ["b2"]],
      ["r2", ["b1"]],
    ]);
    expect(data.people[0]!.invitedOn).toBe("2099-06-01");
  });
});

describe("Dossiers: Planning bevestigen (P.24)", () => {
  it("the overview beside the dossiers; who waits on a dossier is named, and Planning bevestigen goes through confirm-planning", async () => {
    const calls = functions(() => ({
      ok: true,
      data: { confirmed: 2, noTerms: 0, notNeeded: 0 },
    }));
    const shift = {
      id: "s1",
      day: "2099-06-11",
      name: "Opbouw",
      startsAt: "2099-06-11T06:00:00Z",
      endsAt: "2099-06-11T15:00:00Z",
      updatedAt: "2099-06-11T00:00:00Z",
      needs: [{ roleId: "r1", count: 2, inquired: 0 }],
      people: [
        {
          id: "a1",
          kind: "employee",
          roleId: "r1",
          state: "employee",
          name: "Eva de Vries",
          bookingId: null,
          memberId: "m1",
          startsAt: null,
          endsAt: null,
          missing: false,
          clash: null,
        },
        {
          id: "a2",
          kind: "booking",
          roleId: "r1",
          state: "provisional",
          name: "Sven",
          bookingId: "b1",
          memberId: null,
          startsAt: null,
          endsAt: null,
          missing: false,
          clash: null,
          waitingDossier: true,
        },
      ],
    };
    const { user } = open(list([]), {
      rpc: { project_planning: { ...planning, shifts: [shift] } },
    });
    await waitFor(() =>
      expect(
        document.querySelector("[data-overview-waiting='1']")?.textContent,
      ).toBe(
        "1 persoon is nog niet rond: het dossier moet vastgelegd en door allebei getekend zijn. Na de laatste handtekening is hij vanzelf bevestigd.",
      ),
    );
    await user.click(
      screen.getAllByRole("button", { name: "Iedereen vastleggen" })[0]!,
    );
    const dialog = await screen.findByRole("dialog");
    expect(dialog.querySelector("[data-confirm-firm='2']")).toBeTruthy();
    await user.click(
      within(dialog).getByRole("button", { name: "Vastleggen" }),
    );
    expect(calls.find((c) => c.name === "confirm-planning")?.body).toEqual({
      projectId: "p1",
    });
    expect(
      await screen.findByText(
        "Iedereen op een plek staat vast.",
      ),
    ).toBeTruthy();
  });
});

describe("Dossiers: wacht op handtekening en afgemeld (R.4, 3.139)", () => {
  const signing = facts({ dossier_state: "locked", agreement_state: "awaiting_signature" });
  const placed = (id: string, bookingId: string, state: string) => ({
    id, kind: "booking", roleId: "r1", state, name: "x", bookingId, memberId: null,
    startsAt: null, endsAt: null, missing: false, clash: null,
  });
  const plan = (people: unknown[]) => ({
    ...planning,
    shifts: [{ id: "s1", day: "2099-06-11", name: "Opbouw", startsAt: "2099-06-11T06:00:00Z", endsAt: "2099-06-11T15:00:00Z",
      updatedAt: "2099-06-11T00:00:00Z", needs: [{ roleId: "r1", count: 3, inquired: 0 }], people }],
  });

  it("wie nog moet tekenen staat in Wat op je wacht met Herinneren; wie zich voor alles afmeldde staat onder Afgemeld", async () => {
    const calls = functions(() => ({ ok: true, data: { mailed: true } }));
    const { user } = open(
      list([
        person("b1", "Sven Rigging", { step: signing, signatureRequestId: "sr1" }),
        person("b2", "Rik Licht", { step: facts() }),
      ]),
      { rpc: { project_planning: plan([placed("a1", "b1", "accepted"), placed("a2", "b2", "signed_off")]) } },
    );
    expect(await screen.findByText("Sven Rigging moet de opdrachtbevestiging nog tekenen")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Herinneren" }));
    await waitFor(() => expect(calls.at(-1)).toEqual({ name: "remind-signature", body: { requestId: "sr1" } }));
    const gone = await waitFor(() => {
      const el = [...document.querySelectorAll("h3")].find((h) => h.textContent?.startsWith("Afgemeld"));
      expect(el).toBeTruthy();
      return el!.closest("li")!;
    });
    expect(gone.textContent).toContain("Rik Licht");
    expect(gone.textContent).not.toContain("Sven Rigging");
  });

  it("de projectleider ziet wie moet tekenen, zonder Herinneren", async () => {
    functions(() => ({ ok: true, data: {} }));
    open(list([person("b1", "Sven Rigging", { step: signing, signatureRequestId: "sr1" })], { viewer: "project_lead" }), {
      rpc: { project_planning: plan([placed("a1", "b1", "accepted")]) },
    });
    expect(await screen.findByText("Sven Rigging moet de opdrachtbevestiging nog tekenen")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Herinneren" })).toBeNull();
  });
});

describe("Dossiers: bevestigd, en iemand is nog niet rond (3.139)", () => {
  const waiting = {
    id: "a2", kind: "booking", roleId: "r1", state: "accepted", name: "Sven", bookingId: "b1", memberId: null,
    startsAt: null, endsAt: null, missing: false, clash: null, waitingDossier: true, waiting: "signature",
  };
  const shift = {
    id: "s1", day: "2099-06-11", name: "Opbouw", startsAt: "2099-06-11T06:00:00Z", endsAt: "2099-06-11T15:00:00Z",
    updatedAt: "2099-06-11T00:00:00Z", needs: [{ roleId: "r1", count: 1, inquired: 0 }], people: [waiting],
  };

  it("zegt wie nog niet rond is, zonder Opnieuw bevestigen en zonder dat er iets veranderde", async () => {
    functions(() => ({ ok: true, data: {} }));
    open(list([]), { rpc: { project_planning: { ...planning, shifts: [shift], confirmedAt: "2099-06-01T10:00:00Z" } } });
    await waitFor(() => expect(document.querySelector("[data-overview-waiting='1']")).toBeTruthy());
    expect(screen.queryByRole("button", { name: "Opnieuw bevestigen" })).toBeNull();
    expect(document.body.textContent).not.toContain("Sinds het bevestigen is er iets veranderd.");
  });

  it("na een echte wijziging staat Opnieuw bevestigen er weer", async () => {
    functions(() => ({ ok: true, data: {} }));
    open(list([]), { rpc: { project_planning: { ...planning, shifts: [shift], confirmedAt: "2099-06-01T10:00:00Z", changedSinceConfirm: true } } });
    expect((await screen.findAllByRole("button", { name: "Opnieuw bevestigen" })).length).toBeGreaterThan(0);
  });

  it("een optie: eerst Opdrachtgever heeft bevestigd, dan pas Planning bevestigen (O.42)", async () => {
    functions(() => ({ ok: true, data: {} }));
    let confirmed = false;
    const set = vi.fn();
    const { user } = open(list([]), {
      rpc: {
        project_planning: { ...planning, shifts: [shift] },
        project_detail: () => [{ ...project, client_confirmed_at: confirmed ? "2099-01-01T10:00:00Z" : null }],
        set_project_client_confirmed: (args: unknown) => {
          set(args);
          confirmed = true;
          return "ok";
        },
      },
    });
    const button = await screen.findByRole("button", { name: "Opdrachtgever heeft bevestigd" });
    expect(screen.queryByRole("button", { name: "Iedereen vastleggen" })).toBeNull();
    expect(document.querySelector("[data-stand]")?.getAttribute("data-stand")).toBe("option");
    await user.click(button);
    expect(await screen.findByRole("button", { name: "Iedereen vastleggen" })).toBeTruthy();
    expect(set).toHaveBeenCalledWith({ p_project: "p1", p_confirmed: true });
    expect(document.querySelector("[data-stand]")?.getAttribute("data-stand")).toBe("provisional");
  });

  it("een projectleider ziet bij een optie wie het omzet, zonder knop", async () => {
    functions(() => ({ ok: true, data: {} }));
    open(list([], { viewer: "project_lead" }), {
      orgRole: "project_lead",
      rpc: {
        project_planning: { ...planning, shifts: [shift] },
        project_detail: [{ ...project, viewer: "project_lead", client_confirmed_at: null }],
      },
    });
    expect(await screen.findByText(/Een eigenaar of planner legt vast/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Opdrachtgever heeft bevestigd" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Iedereen vastleggen" })).toBeNull();
  });
});
