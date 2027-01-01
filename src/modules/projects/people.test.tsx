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
          { path: "/projecten/:id/uitvragen", Component: () => <p>uitvragen</p> },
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

describe("Inplannen: het paneel en wat op je wacht", () => {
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
    const { user, calls } = open(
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
        .getByRole("link", { name: "Bekijk voorstel" })
        .getAttribute("href"),
    ).toBe("#voorstellen");
    // Verder opens the concept in Persoon inhuren over Inplannen (O.53a: the page E6 is gone).
    await user.click(within(waiting).getByRole("button", { name: "Verder" }));
    expect(await screen.findByRole("dialog", { name: "Persoon inhuren" })).toBeTruthy();
    await waitFor(() =>
      expect(calls.find((c) => c.name === "booking_draft")?.args).toEqual({ p_booking: "b2" }),
    );
  });

  it("annuleren vraagt een reden, en kan daarna opnieuw uitnodigen", async () => {
    const calls = functions(() => ({
      ok: true,
      data: { bookingId: "b1", side: "hiring_org" },
    }));
    const { user, calls: rpcCalls } = open(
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
    // Opnieuw uitnodigen: Persoon inhuren over Inplannen, begun from the cancelled job.
    expect(await screen.findByRole("dialog", { name: "Persoon inhuren" })).toBeTruthy();
    await waitFor(() =>
      expect(rpcCalls.find((c) => c.name === "booking_copy")?.args).toEqual({ p_booking: "b1" }),
    );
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

});
