// Crew leveren (J11 to J14, step P.13a, ARCHITECTUUR 3.108), inside the shell of the app with a pretend Supabase and
// pretend edge functions. That the company never gets the kind, the price or the message of the supplier is checked in
// supabase/tests; here: the menu and the guard, J11 with its rows, J12 places someone in service through
// assign-crew-member, a zzp'er slot has no checkbox, the old times of a change, and J13 with its ways in.
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import AppLayout from "~/app/AppLayout";
import RequireCrewSupply from "~/app/guards/RequireCrewSupply";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import { detailFrom, filterCandidates, preferenceGroups, progress, type Candidate } from "~/modules/crew/crewRequests";
import CrewPage from "~/modules/crew/pages/CrewPage";
import CrewRequestPage from "~/modules/crew/pages/CrewRequestPage";
import CrewRequestsPage from "~/modules/crew/pages/CrewRequestsPage";
import { fakeSupabase, membership } from "~/test/fakeSupabase";

const slot = (over: Record<string, unknown>) => ({
  id: "s1",
  roleId: "cr1",
  state: "open",
  companyState: "requested",
  kind: null,
  crewMemberId: null,
  name: null,
  bookingId: null,
  bookingState: null,
  workerState: null,
  message: null,
  lastBookingId: null,
  lastName: null,
  rateCents: 3500,
  rateUnit: "hour",
  hoursPerDay: null,
  missing: null,
  clash: null,
  wasStartsAt: null,
  wasEndsAt: null,
  ...over,
});

const detail = (over: Record<string, unknown> = {}) => ({
  id: "q1",
  clientOrgId: "c",
  clientName: "Podium Noord",
  project: { id: "p1", name: "Festival", city: "Zwolle", startsOn: "2027-01-05", endsOn: "2027-01-06" },
  sentByName: "Petra Podium",
  sentAt: "2026-12-20T10:00:00+01:00",
  word: "viewed",
  message: null,
  open: true,
  declinedAt: null,
  declinedByName: null,
  declineMessage: null,
  cancelledAt: null,
  cancelledByName: null,
  agreement: null,
  roles: [{ roleId: "cr1", name: "Stagehand", clientWorkRoleId: "wr1", certificates: [], yourRoleId: "r1", linked: true }],
  shifts: [
    {
      id: "sh1",
      day: "2027-01-05",
      name: "Opbouw",
      startsAt: "2027-01-05T10:00:00+01:00",
      endsAt: "2027-01-05T19:00:00+01:00",
      started: false,
      removed: false,
      slots: [
        slot({}),
        slot({ id: "s2", state: "member", companyState: "crew_change", kind: "employee", crewMemberId: "m1", name: "Jan Jansen", wasStartsAt: "2027-01-05T08:00:00+01:00", wasEndsAt: "2027-01-05T17:00:00+01:00" }),
        slot({ id: "s3", state: "worker", companyState: "crew", kind: "worker", crewMemberId: "m2", name: "Zoë Zelf", bookingId: "b1", bookingState: "accepted", workerState: "accepted" }),
      ],
    },
  ],
  ...over,
});

const employee: Candidate = {
  id: "m3",
  kind: "employee",
  name: "Kees Kraan",
  businessName: null,
  invited: false,
  roles: [{ id: "r1", name: "Stagehand" }],
  hasRole: true,
  certificates: { shared: true, missing: [], expiring: [] },
  availability: [{ shiftId: "sh1", answer: "can", clash: null }],
  preferred: false,
  returned: false,
};

function open(path: string, role: "owner" | "planner" | "project_lead", options: { since?: string | null; rpc?: Record<string, unknown> } = {}) {
  const member = membership("s", "Crew Compagnie", "company", role);
  const fake = fakeSupabase({
    user: { id: "u1", email: "sanne@crew.nl" },
    tables: {
      org_members: [{ ...member, organizations: { ...member.organizations, can_supply_crew: true, crew_supply_since: options.since === undefined ? "2026-12-01T09:00:00+00:00" : options.since } }],
      organizations: [{ id: "s", free_dossiers_used: 0 }],
      org_entitlements: [{ org_id: "s", module_key: "core", is_active: true, source: "pilot", valid_until: "2099-12-31" }],
      certificate_types: [{ key: "vca", name: "VCA", group_key: "safety", typical_validity_months: 120, legal_note: null, legal_source_url: null, sort_order: 1, is_active: true }],
    },
    rpc: {
      admin_step: "none",
      crew_requests_for_supplier: [],
      crew_list: { open: true, members: [], invitations: [] },
      view_crew_request: detail(),
      crew_request_detail: detail(),
      crew_candidates: [employee],
      work_roles_overview: [{ id: "r1", name: "Stagehand", example_key: null, certificates: [], used_on: 0, has_answers: false }],
      certificate_types: [],
      ...options.rpc,
    },
  });
  const router = createMemoryRouter(
    [
      {
        Component: AppLayout,
        children: [
          {
            Component: RequireCrewSupply,
            children: [
              { path: "/aanvragen", Component: CrewRequestsPage },
              { path: "/aanvragen/:id", Component: CrewRequestPage },
              { path: "/crew", Component: CrewPage },
            ],
          },
          { path: "/instellingen/modules", Component: () => <p>H4</p> },
          { path: "/berichten/:soort/:id", Component: () => <p>gesprek geopend</p> },
        ],
      },
    ],
    { initialEntries: [path] },
  );
  render(<RouterProvider router={router} />);
  return { ...fake, router, user: userEvent.setup() };
}

function edge(answer: unknown = { ok: true, data: { assigned: 1 } }) {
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

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  resetSessionForTest();
  setSupabaseForTest(undefined);
  document.body.innerHTML = "";
  localStorage.clear();
  sessionStorage.clear();
});

describe("Crew leveren (P.13a)", () => {
  it("without Crew leveren ever turned on, the pages send to H4", async () => {
    open("/aanvragen", "owner", { since: null });
    expect(await screen.findByText("H4")).toBeTruthy();
  });

  it("J11 for the planner: the empty list leads to Mijn crew", async () => {
    open("/aanvragen", "planner");
    const page = await waitFor(() => {
      const el = document.querySelector('[data-page="crew-requests"]');
      if (!el) throw new Error("no page");
      return el as HTMLElement;
    });
    await waitFor(() => expect(within(page).getAllByRole("link").some((a) => a.getAttribute("href") === "/crew")).toBe(true));
  });

  it("J12: someone in service is placed directly through assign-crew-member", async () => {
    const sent = edge();
    const { user } = open("/aanvragen/q1", "planner");
    const box = await screen.findByRole("checkbox", { name: /Open/ });
    await user.click(box);
    await user.click(screen.getByRole("button", { name: "Kies crewlid" }));
    const panel = await waitFor(() => {
      const el = document.querySelector("[data-who-panel]");
      if (!el) throw new Error("no panel");
      return el as HTMLElement;
    });
    await within(panel).findByText("Kees Kraan");
    await user.click(within(panel).getByRole("button", { name: "Inplannen" }));
    await waitFor(() => expect(sent.find((s) => s.name === "assign-crew-member")).toBeTruthy());
    expect(sent.find((s) => s.name === "assign-crew-member")!.body).toEqual({ slotIds: ["s1"], crewMemberId: "m3" });
  });

  it("J12 (P.14): Bericht sturen to the company, and once names are given Naar de chat of the project", async () => {
    const sent = edge({ ok: true, data: { conversationId: "k3", created: true } });
    const { user, router } = open("/aanvragen/q1", "planner");
    const talk = await waitFor(() => {
      const el = document.querySelector("[data-request-talk]");
      if (!el) throw new Error("no head");
      return el as HTMLElement;
    });
    expect(within(talk).getByRole("link", { name: "Naar de chat" }).getAttribute("href")).toBe("/berichten/project/p1");
    expect(within(talk).getByText("Je leest de chat van het project in Berichten.")).toBeTruthy();
    await user.click(within(talk).getByRole("button", { name: "Bericht sturen" }));
    await waitFor(() => expect(router.state.location.pathname).toBe("/berichten/bedrijf/k3"));
    expect(sent.find((x) => x.name === "start-conversation")!.body).toEqual({ orgId: "s", kind: "supplier", withId: "c" });
  });

  it("J12 (P.14): no Naar de chat before any name is given", async () => {
    open("/aanvragen/q1", "owner", { rpc: { crew_request_detail: detail({ shifts: [{ ...detail().shifts[0], slots: [slot({})] }] }), view_crew_request: detail({ shifts: [{ ...detail().shifts[0], slots: [slot({})] }] }) } });
    const talk = await waitFor(() => {
      const el = document.querySelector("[data-request-talk]");
      if (!el) throw new Error("no head");
      return el as HTMLElement;
    });
    expect(within(talk).getByRole("button", { name: "Bericht sturen" })).toBeTruthy();
    expect(within(talk).queryByRole("link", { name: "Naar de chat" })).toBeNull();
  });

  it("J12: a zzp'er slot has his name and no checkbox, and a changed shift waits with Bekijk wijziging", async () => {
    open("/aanvragen/q1", "owner");
    const zzp = await waitFor(() => {
      const el = document.querySelector('[data-slot="s3"]');
      if (!el) throw new Error("no slot");
      return el as HTMLElement;
    });
    expect(within(zzp).queryByRole("checkbox")).toBeNull();
    expect(within(zzp).getByText("Zoë Zelf")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Bekijk wijziging" })).toBeTruthy();
  });

  it("J13: the empty crew asks to add someone, with three ways in", async () => {
    const { user } = open("/crew", "planner");
    const buttons = await screen.findAllByRole("button", { name: "Crewlid toevoegen" });
    await user.click(buttons[0]!);
    const form = await waitFor(() => {
      const el = document.querySelector("#add-crew-member");
      if (!el) throw new Error("no form");
      return el as HTMLElement;
    });
    expect(within(form).getAllByRole("radio")).toHaveLength(3);
  });

  it("J12: Niet te leveren on a slot with someone in service goes to decline-crew-slots with that slot", async () => {
    const sent = edge({ ok: true, data: { declined: 1 } });
    const { user } = open("/aanvragen/q1", "planner");
    const placed = await waitFor(() => {
      const el = document.querySelector('[data-slot="s2"]');
      if (!el) throw new Error("no slot");
      return el as HTMLElement;
    });
    await user.click(within(placed).getByRole("button", { name: "Meer bij deze plek" }));
    await user.click(await screen.findByRole("menuitem", { name: "Niet te leveren" }));
    const dialog = await screen.findByRole("dialog");
    await user.click(within(dialog).getByRole("button", { name: "Niet leveren" }));
    await waitFor(() => expect(sent.find((s) => s.name === "decline-crew-slots")).toBeTruthy());
    expect(sent.find((s) => s.name === "decline-crew-slots")!.body).toEqual({ requestId: "q1", slotIds: ["s2"] });
  });

  it("J13: the filter Certificaat keeps who holds it, says how many do not share, and an invitation shows the name", async () => {
    const row = (id: string, name: string, certificates: Record<string, unknown>) => ({
      id, kind: "employee", memberRole: "crew", name, email: null, businessName: null, invited: false, invitedAt: null,
      roles: [], certificates, nextDay: null, addedAt: "2026-12-01T09:00:00+01:00",
    });
    open("/crew?certificaat=vca", "planner", {
      rpc: {
        crew_list: {
          open: true,
          members: [
            row("c1", "Anna Vca", { shared: true, types: ["vca"], expired: false, expiring: false, missing: false }),
            row("c2", "Bert Geen", { shared: true, types: [], expired: false, expiring: false, missing: false }),
            row("c3", "Cor Dicht", { shared: false }),
          ],
          invitations: [{ tokenId: "t1", name: "Nina Nieuw", email: "nina@crew.nl", sentAt: "2026-12-20T10:00:00+01:00", expiresAt: "2027-01-03T10:00:00+01:00", roles: [] }],
        },
      },
    });
    expect(await screen.findByText("Anna Vca")).toBeTruthy();
    expect(screen.queryByText("Bert Geen")).toBeNull();
    expect(screen.queryByText("Cor Dicht")).toBeNull();
    expect(screen.getByText("1 crewlid deelt zijn paspoort niet met je en staat er daarom niet bij.")).toBeTruthy();
    expect(screen.getByText("Nina Nieuw")).toBeTruthy();
    expect(screen.getByText("nina@crew.nl")).toBeTruthy();
  });

  it("J13: Iemand nieuw asks a name and sends it along with the invitation", async () => {
    const sent = edge({ ok: true, data: {} });
    const { user } = open("/crew", "planner");
    const buttons = await screen.findAllByRole("button", { name: "Crewlid toevoegen" });
    await user.click(buttons[0]!);
    const form = await waitFor(() => {
      const el = document.querySelector("#add-crew-member");
      if (!el) throw new Error("no form");
      return el as HTMLElement;
    });
    await user.click(within(form).getByRole("radio", { name: /Iemand nieuw/ }));
    await user.type(within(form).getByRole("textbox", { name: /E-mailadres/ }), "nina@crew.nl");
    await user.click(within(form).getByRole("button", { name: "Uitnodiging versturen" }));
    expect(sent.find((s) => s.name === "invite-member")).toBeUndefined();
    await user.type(within(form).getByRole("textbox", { name: /Naam/ }), "Nina Nieuw");
    await user.click(within(form).getByRole("button", { name: "Uitnodiging versturen" }));
    await waitFor(() => expect(sent.find((s) => s.name === "invite-member")).toBeTruthy());
    expect(sent.find((s) => s.name === "invite-member")!.body).toEqual({ orgId: "s", email: "nina@crew.nl", role: "crew", name: "Nina Nieuw" });
  });

  it("the project lead gets no page", async () => {
    open("/aanvragen", "project_lead");
    await waitFor(() => expect(document.querySelector('[data-page="crew-requests"] [data-request-row]')).toBeNull());
  });
});

describe("the parts of a request", () => {
  it("keeps the old times of a change per shift and counts the filled slots", () => {
    const d = detailFrom(detail())!;
    expect(d.was.sh1).toEqual({ startsAt: "2027-01-05T08:00:00+01:00", endsAt: "2027-01-05T17:00:00+01:00" });
    expect(progress(d)).toEqual({ filled: 2, total: 3 });
  });

  it("Kan op deze shifts keeps who is Onbekend, and the list is on name", () => {
    const busy: Candidate = { ...employee, id: "m4", name: "Anna Bezet", availability: [{ shiftId: "sh1", answer: "busy", clash: null }] };
    const unknown: Candidate = { ...employee, id: "m5", name: "Bert Onbekend", availability: [{ shiftId: "sh1", answer: "unknown", clash: null }] };
    expect(filterCandidates([employee, busy, unknown], { search: "", role: false, free: false, certificates: false }).map((c) => c.name)).toEqual(["Anna Bezet", "Bert Onbekend", "Kees Kraan"]);
    expect(filterCandidates([employee, busy, unknown], { search: "", role: false, free: true, certificates: false }).map((c) => c.name)).toEqual(["Bert Onbekend", "Kees Kraan"]);
  });
});

describe("De leverancier in de uitvraag (U.6)", () => {
  const preferred = (over: Record<string, unknown> = {}) => ({ crewMemberId: "m3", name: "Kees Kraan", kind: "employee", inCrew: true, shared: true, answer: "can", ...over });
  const withSlots = (slots: unknown[], over: Record<string, unknown> = {}) =>
    detail({
      shifts: [{ id: "sh1", day: "2027-01-05", name: "Opbouw", startsAt: "2027-01-05T10:00:00+01:00", endsAt: "2027-01-05T19:00:00+01:00", started: false, removed: false, slots }],
      ...over,
    });
  it("J12: a preference that can is confirmed with one click, through assign-crew-member", async () => {
    const sent = edge();
    const d = withSlots([slot({ preferred: preferred() })]);
    (d.shifts[0] as Record<string, unknown>).available = [{ roleId: "cr1", free: 3, total: 8 }];
    const { user } = open("/aanvragen/q1", "planner", { rpc: { view_crew_request: d, crew_request_detail: d } });
    expect(await screen.findByText("Voorkeur van Podium Noord: Kees Kraan")).toBeTruthy();
    expect(screen.getByText("Van je crew kan 3 van 8")).toBeTruthy();
    const block = document.querySelector('[data-preferred="m3"]') as HTMLElement;
    await user.click(within(block).getByRole("button", { name: "Bevestigen" }));
    await waitFor(() => expect(sent.find((s) => s.name === "assign-crew-member")).toBeTruthy());
    expect(sent.find((s) => s.name === "assign-crew-member")!.body).toEqual({ slotIds: ["s1"], crewMemberId: "m3" });
  });

  it("J12: a busy preference is confirmed only with its line in the window", async () => {
    const sent = edge();
    const d = withSlots([slot({ preferred: preferred({ answer: "busy" }) })]);
    const { user } = open("/aanvragen/q1", "planner", { rpc: { view_crew_request: d, crew_request_detail: d } });
    const line = await screen.findAllByText("Kees Kraan kan niet op deze shift. Bevestig je toch, of kies je iemand anders?");
    expect(line.length).toBe(1);
    const block = document.querySelector('[data-preferred="m3"]') as HTMLElement;
    await user.click(within(block).getByRole("button", { name: "Bevestigen" }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText("Kees Kraan kan niet op deze shift. Bevestig je toch, of kies je iemand anders?")).toBeTruthy();
    expect(sent.length).toBe(0);
    await user.click(within(dialog).getByRole("button", { name: "Bevestigen" }));
    await waitFor(() => expect(sent.find((s) => s.name === "assign-crew-member")).toBeTruthy());
  });

  it("J12: Alle voorkeuren bevestigen places someone in service on all his places in one call, and leaves a busy one", async () => {
    const sent = edge({ ok: true, data: { assigned: 2 } });
    const d = withSlots([
      slot({ preferred: preferred() }),
      slot({ id: "s4", preferred: preferred() }),
      slot({ id: "s5", preferred: preferred({ crewMemberId: "m6", name: "Anna Bezet", answer: "busy" }) }),
    ]);
    const { user } = open("/aanvragen/q1", "planner", { rpc: { view_crew_request: d, crew_request_detail: d } });
    await user.click(await screen.findByRole("button", { name: "Alle voorkeuren bevestigen" }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText("2 voorkeuren bevestigen")).toBeTruthy();
    await user.click(within(dialog).getByRole("button", { name: "Bevestigen" }));
    await waitFor(() => expect(sent.filter((s) => s.name === "assign-crew-member").length).toBe(1));
    expect(sent[0]!.body).toEqual({ slotIds: ["s1", "s4"], crewMemberId: "m3" });
  });

  it("J12: a name sent back stands in Wat op je wacht with the words of the company, Iemand anders kiezen opens Wie", async () => {
    edge();
    const d = withSlots([slot({ lastReason: "returned", returnNote: "Liever met heftruck", returnedName: "Jan Jansen" })]);
    const { user } = open("/aanvragen/q1", "planner", { rpc: { view_crew_request: d, crew_request_detail: d, crew_candidates: [{ ...employee, id: "m1", name: "Jan Jansen", returned: true }] } });
    expect((await screen.findAllByText(/Liever met heftruck/)).length).toBeGreaterThan(0);
    await user.click(screen.getByRole("button", { name: "Iemand anders kiezen" }));
    const panel = await waitFor(() => {
      const el = document.querySelector("[data-who-panel]");
      if (!el) throw new Error("no panel");
      return el as HTMLElement;
    });
    expect(await within(panel).findByText("Teruggestuurd door Podium Noord voor deze plek")).toBeTruthy();
  });

  it("J12: a closed inquiry is readable, open places and preferences can not be filled", async () => {
    edge();
    const d = withSlots([slot({ preferred: preferred() })], { closed: true, closedAt: "2026-12-24T10:00:00+01:00" });
    open("/aanvragen/q1", "planner", { rpc: { view_crew_request: d, crew_request_detail: d } });
    expect(await screen.findByText("Gesloten")).toBeTruthy();
    expect(screen.queryByRole("checkbox", { name: /Open/ })).toBeNull();
    expect(screen.queryByRole("button", { name: "Bevestigen" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Alle voorkeuren bevestigen" })).toBeNull();
  });

  it("preferenceGroups: one group per crew member, without a busy one or one who left the crew", () => {
    const d = detailFrom(
      withSlots([
        slot({ preferred: preferred() }),
        slot({ id: "s4", preferred: preferred() }),
        slot({ id: "s5", preferred: preferred({ crewMemberId: "m6", answer: "busy" }) }),
        slot({ id: "s6", preferred: preferred({ crewMemberId: "m7", inCrew: false }) }),
        slot({ id: "s7", preferred: preferred({ crewMemberId: "m8", kind: "worker", answer: "unknown" }) }),
      ]),
    )!;
    expect(preferenceGroups(d)).toEqual([
      { crewMemberId: "m3", name: "Kees Kraan", kind: "employee", slotIds: ["s1", "s4"] },
      { crewMemberId: "m8", name: "Kees Kraan", kind: "worker", slotIds: ["s7"] },
    ]);
  });
});
