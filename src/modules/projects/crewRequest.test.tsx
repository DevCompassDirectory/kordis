// Crew of a supplier in Inhuur (J2, BOUWPLAN P.13a): Crew aanvragen, Bekijk namen, Plek intrekken and the group
// Crew van een leverancier. The control of the step: per place the company sees only the name and whether a
// required certificate is missing, never the kind of crewlid or a price; a project lead sees no price at all.
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import AppLayout from "~/app/AppLayout";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import ProjectPage from "~/modules/projects/pages/ProjectPage";
import ProjectAskTab from "~/modules/projects/pages/ProjectAskTab";
import ProjectTeamTab from "~/modules/projects/pages/ProjectTeamTab";
import type { Planning } from "~/modules/projects/planning";
import {
  type CrewRequests,
  crewGroups,
  crewNames,
  fetchCrewRequests,
  gridRows,
  waitingCrewChanged,
  waitingCrewSignedOff,
} from "~/modules/projects/team";
import { fakeSupabase, membership } from "~/test/fakeSupabase";

/** The days of Inhuur fold open (D.7b): open them all, so the places can be found. */
async function openDays() {
  await waitFor(() =>
    expect(document.querySelector("[data-accordion] details")).toBeTruthy(),
  );
  document
    .querySelectorAll("[data-accordion] details")
    .forEach((d) => d.setAttribute("open", ""));
}

const project = (viewer = "manager") => ({
  id: "p1",
  org_id: "a",
  name: "Festival Noord",
  reference: null,
  starts_on: "2099-06-10",
  ends_on: "2099-06-11",
  location_name: null,
  city: null,
  country_code: "NL",
  client_name: null,
  is_auto_created: false,
  archived_at: null,
  leads: [],
  people: [],
  viewer,
});
const roleRow = {
  id: "r1",
  name: "Stagehand",
  headcount: 2,
  hired: 0,
  starts_on: "2099-06-10",
  ends_on: "2099-06-11",
  country_code: "NL",
  certificates: [],
  answered: 11,
  proposals: 0,
  questions: 0,
  has_invites: false,
};
const crewPerson = (
  id: string,
  name: string | null,
  state = "crew",
  extra: Record<string, unknown> = {},
) => ({
  id,
  kind: "crew",
  roleId: "r1",
  state,
  name,
  bookingId: null,
  memberId: null,
  startsAt: null,
  endsAt: null,
  missing: false,
  clash: null,
  ...extra,
});
const shift = (
  id: string,
  day: string,
  name: string,
  people: unknown[] = [],
  count = 2,
) => ({
  id,
  day,
  name,
  startsAt: `${day}T06:00:00Z`,
  endsAt: `${day}T15:00:00Z`,
  updatedAt: `${day}T00:00:00Z`,
  needs: [{ roleId: "r1", count, inquired: 0 }],
  people,
});
const plan = (shifts: unknown[], extra: Record<string, unknown> = {}) =>
  ({
    projectId: "p1",
    startsOn: "2099-06-10",
    endsOn: "2099-06-11",
    confirmedAt: null,
    open: true,
    changedSinceConfirm: false,
    shifts,
    ...extra,
  }) as Planning;

const request = (extra: Record<string, unknown> = {}) => ({
  id: "q1",
  supplierConnectionId: "sc1",
  supplierName: "A Licht",
  state: "assigned",
  sentAt: "2099-05-01T10:00:00Z",
  sentByName: "Petra",
  declinedAt: null,
  cancelledAt: null,
  namesGivenAt: "2099-05-02T10:00:00Z",
  message: null,
  word: "answered",
  unavailable: [],
  ...extra,
});
// What crew_request_names gives, with keys the company may never see added on purpose: the page must drop them.
const names = (slots: unknown[], requests: unknown[] = [request()]) => ({
  requests,
  slots,
});
const slot = (
  assignmentId: string,
  shiftId: string,
  name: string | null,
  state = "crew",
  missing = false,
) => ({
  assignmentId,
  slotId: `sl-${assignmentId}`,
  requestId: "q1",
  shiftId,
  roleId: "r1",
  state,
  name,
  missing,
  kind: "member",
  employed: true,
  rateCents: 4200,
  bookingId: "b9",
  dossierId: "d9",
});

const twoDays = plan([
  shift("s1", "2099-06-10", "Opbouw", [
    crewPerson("a1", "Kees Licht"),
    crewPerson("a2", "Mila Licht", "crew", { missing: true }),
  ]),
  shift("s2", "2099-06-11", "Opbouw", [
    crewPerson("a3", "Kees Licht"),
    crewPerson("a4", null, "requested"),
  ]),
]);
const twoDaysNames = names([
  slot("a1", "s1", "Kees Licht"),
  slot("a2", "s1", "Mila Licht", "crew", true),
  slot("a3", "s2", "Kees Licht"),
  slot("a4", "s2", null, "requested"),
]);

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
  planning: Planning,
  rpc: Record<string, unknown> = {},
  role = "planner",
  start: "team" | "uitvragen" = "team",
) {
  const fake = fakeSupabase({
    user: { id: "u1", email: "petra@podium.nl" },
    tables: {
      org_members: [membership("a", "Podium Noord", "company", role)],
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
      project_detail: [
        project(role === "project_lead" ? "project_lead" : "manager"),
      ],
      project_planning: planning,
      project_roles_overview: [roleRow],
      team_candidates: { staff: [], network: [] },
      project_people: { viewer: "manager", roles: [], people: [] },
      job_proposals: [],
      worker_proposals: [],
      crew_request_names: names([], []),
      project_inquiries: { drafts: [], sent: [] },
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
              { path: "uitvragen", Component: ProjectAskTab },
            ],
          },
        ],
      },
    ],
    { initialEntries: [`/projecten/p1/${start}`] },
  );
  render(<RouterProvider router={router} />);
  return { ...fake, user: userEvent.setup() };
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

describe("P.13a crew in Inhuur, the sums", () => {
  it("keeps per place only the name and whether a certificate is missing, whatever the database adds", async () => {
    fakeSupabase({
      user: { id: "u1", email: "petra@podium.nl" },
      rpc: { crew_request_names: twoDaysNames },
    });
    const crew = await fetchCrewRequests("p1");
    for (const s of crew.slots)
      expect(Object.keys(s).sort()).toEqual([
        "assignmentId",
        "missing",
        "name",
        "requestId",
        "roleId",
        "shiftId",
        "slotId",
        "state",
      ]);
    expect(JSON.stringify(crew)).not.toMatch(
      /rateCents|employed|member|bookingId|dossier|4200/,
    );
  });

  it("a zzp'er of the supplier reads as any crewlid: no kind, no job, no price, no worker state (P.13b)", async () => {
    const zzp = {
      ...slot("a5", "s1", "Wim Werk"),
      kind: "worker",
      employed: false,
      workerState: "accepted",
      bookingState: "accepted",
      supervision: "own",
      rateCents: 2800,
    };
    fakeSupabase({
      user: { id: "u1", email: "petra@podium.nl" },
      rpc: { crew_request_names: names([zzp]) },
    });
    const crew = await fetchCrewRequests("p1");
    expect(crew.slots).toEqual([
      {
        assignmentId: "a5",
        slotId: "sl-a5",
        requestId: "q1",
        shiftId: "s1",
        roleId: "r1",
        state: "crew",
        name: "Wim Werk",
        missing: false,
      },
    ]);
    expect(JSON.stringify(crew)).not.toMatch(
      /worker|employed|booking|supervision|rateCents|2800|dossier/,
    );
  });

  it("groups crew per supplier by name, and Bekijk namen gives a name once with its mark", async () => {
    fakeSupabase({
      user: { id: "u1", email: "petra@podium.nl" },
      rpc: { crew_request_names: twoDaysNames },
    });
    const crew = await fetchCrewRequests("p1");
    expect(crewGroups(crew)).toEqual([
      {
        connectionId: "sc1",
        supplierName: "A Licht",
        people: [
          {
            key: "q1|Kees Licht",
            requestId: "q1",
            name: "Kees Licht",
            roleIds: ["r1"],
            shifts: 2,
            missing: false,
            assignmentIds: ["a1", "a3"],
          },
          {
            key: "q1|Mila Licht",
            requestId: "q1",
            name: "Mila Licht",
            roleIds: ["r1"],
            shifts: 1,
            missing: true,
            assignmentIds: ["a2"],
          },
        ],
      },
    ]);
    expect(crewNames(crew, "q1")).toEqual([
      { name: "Kees Licht", missing: false },
      { name: "Mila Licht", missing: true },
    ]);
    // The grid: a row per name within the request; a place on Aangevraagd has no name and no row.
    expect(gridRows(twoDays, crew).map((r) => [r.key, r.name])).toEqual([
      ["crew|q1|Kees Licht", "Kees Licht"],
      ["crew|q1|Mila Licht", "Mila Licht"],
    ]);
  });

  it("knows a sign-off and a changed shift that wait, and a withdrawn request waits for nothing", () => {
    const crew: CrewRequests = {
      requests: [
        {
          id: "q1",
          supplierConnectionId: "sc1",
          supplierName: "A Licht",
          state: "assigned",
          sentAt: "",
          sentByName: null,
          declinedAt: null,
          cancelledAt: null,
          namesGivenAt: "2099-05-02T10:00:00Z",
          word: "answered",
        },
      ],
      slots: [
        {
          assignmentId: "a1",
          slotId: "sl-a1",
          requestId: "q1",
          shiftId: "s1",
          roleId: "r1",
          state: "signed_off",
          name: "Kees",
          missing: false,
        },
        {
          assignmentId: "a2",
          slotId: "sl-a2",
          requestId: "q1",
          shiftId: "s1",
          roleId: "r1",
          state: "crew_change",
          name: "Mila",
          missing: false,
        },
      ],
    };
    const p = plan([
      shift(
        "s1",
        "2099-06-10",
        "Opbouw",
        [
          crewPerson("a1", "Kees", "signed_off"),
          crewPerson("a2", "Mila", "crew_change"),
        ],
        3,
      ),
    ]);
    expect(
      waitingCrewSignedOff(p, crew, new Date("2099-01-01")).map(
        (w) => w.assignmentId,
      ),
    ).toEqual(["a1"]);
    expect(waitingCrewSignedOff(p, crew, new Date("2099-12-01"))).toEqual([]);
    expect(
      waitingCrewChanged(p, crew, new Date("2099-01-01")).map(
        (w) => w.shift.id,
      ),
    ).toEqual(["s1"]);
    // A withdrawn request waits for nothing.
    const cancelled = {
      ...crew,
      requests: [{ ...crew.requests[0]!, state: "cancelled" as const }],
    };
    expect(waitingCrewSignedOff(p, cancelled, new Date("2099-01-01"))).toEqual(
      [],
    );
  });
});

const askWithSupplier = (state: string, extra: Record<string, unknown> = {}) => ({
  id: "inq1",
  state: "sent",
  message: null,
  feedbackBy: "2099-06-01",
  sentAt: "2099-05-01T10:00:00Z",
  updatedAt: "2099-05-01T10:00:00Z",
  createdBy: "Petra",
  mine: true,
  canAct: true,
  places: 2,
  items: [{ index: 0, shiftId: "s1", roleId: "r1", day: "2099-06-10", slotCount: 2 }],
  provisional: 0,
  lapsing: 0,
  recipients: [],
  suppliers: [{ supplierConnectionId: "sc1", name: "A Licht", requestId: "q1", state, filled: state === "names" ? 2 : 0, total: 2, unavailable: 0, unavailablePlaces: [], remindable: false }],
  people: 0,
  answered: 0,
  ...extra,
});

describe("P.13a crew in Inhuur, the tab", () => {
  it("the control: per place only the name and the missing certificate, Crew van een leverancier, never a kind or a price", async () => {
    const { user } = open(twoDays, { crew_request_names: twoDaysNames });
    expect((await screen.findAllByText("Kees Licht")).length).toBeGreaterThan(
      0,
    );
    await openDays();
    expect(screen.getAllByText("Via leverancier").length).toBeGreaterThan(0);
    expect(
      screen.getAllByText("Er ontbreekt een vereist certificaat").length,
    ).toBeGreaterThan(0);
    // The place on Aangevraagd shows the supplier until he gives a name.
    expect(screen.getAllByText("Aangevraagd").length).toBeGreaterThan(0);
    expect(
      document.querySelector("[data-tab='team']")?.textContent,
    ).not.toMatch(/€|Medewerker|zzp|4200/i);

    await user.click(screen.getByRole("tab", { name: "Per persoon" }));
    const group = document.querySelector(
      "[data-crew-group='sc1']",
    ) as HTMLElement;
    expect(within(group).getByText("Crew van A Licht")).toBeTruthy();
    expect(within(group).getByText("Kees Licht")).toBeTruthy();
    expect(within(group).getByText("2 shifts")).toBeTruthy();
    expect(group.textContent).not.toMatch(/€|Medewerker|zzp/i);
    // His name opens his panel: his shifts and Plek intrekken, no kind and no price.
    await user.click(within(group).getByRole("button", { name: "Kees Licht" }));
    const panel = await screen.findByRole("dialog", { name: "Kees Licht" });
    expect(panel.querySelectorAll("[data-crew-place]").length).toBe(2);
    expect(
      within(panel).getAllByRole("button", { name: "Plek intrekken" }),
    ).toHaveLength(2);
    expect(panel.textContent).not.toMatch(/€|Medewerker|zzp|4200/i);
    await user.click(
      within(panel).getAllByRole("button", { name: "Plek intrekken" })[0]!,
    );
    expect(
      await screen.findByRole("dialog", { name: "Deze plek intrekken" }),
    ).toBeTruthy();
    await user.keyboard("{Escape}");

    // The names wait in Uitvragen (U.4): Bekijken opens that inquiry, without a price.
    document.body.innerHTML = "";
    const ask = open(
      twoDays,
      { crew_request_names: twoDaysNames, project_asks: { inquiries: [askWithSupplier("names")] } },
      "planner",
      "uitvragen",
    );
    const waiting = await screen.findByRole("region", {
      name: "Wat op je wacht",
    });
    expect(
      await within(waiting).findByText(/A Licht heeft namen gegeven op de uitvraag van/),
    ).toBeTruthy();
    await ask.user.click(within(waiting).getByRole("button", { name: "Bekijken" }));
    const item = document.querySelector("[data-ask-item='inq1']") as HTMLElement;
    expect(within(item).getByText("A Licht")).toBeTruthy();
    expect(within(item).getAllByText(/Namen gegeven/)[0]).toBeTruthy();
    expect(document.body.textContent).not.toMatch(/€|Medewerker|zzp|4200/i);
  });

  it("an inquiry everyone was removed from is not shown or counted in Wat er binnenkwam", async () => {
    open(
      twoDays,
      { crew_request_names: twoDaysNames, project_asks: { inquiries: [askWithSupplier("names", { suppliers: [], empty: true })] } },
      "planner",
      "uitvragen",
    );
    expect(await screen.findByText("Nog geen uitvraag voor dit project.")).toBeTruthy();
    const card = screen.getByText("Wat er binnenkwam").closest("section")!;
    expect(card.textContent).not.toMatch(/Wat er binnenkwam\s*1/);
    expect(document.querySelector("[data-ask-sent]")).toBeNull();
  });

  it("a project lead sees no supplier in Uitvragen, and no price is read (U.4)", async () => {
    const { calls } = open(
      twoDays,
      {
        crew_request_names: twoDaysNames,
        project_asks: { inquiries: [askWithSupplier("names", { canAct: false, suppliers: [] })] },
        crew_agreement_price: { rateCents: 4200, rateUnit: "hour", hoursPerDay: null, surcharges: {} },
      },
      "project_lead",
      "uitvragen",
    );
    expect(await screen.findByText("De voorwaarden zien de eigenaar en de planners.")).toBeTruthy();
    expect(screen.queryByText("A Licht")).toBeNull();
    expect(screen.queryByRole("button", { name: "Plekken bijvragen" })).toBeNull();
    expect(document.body.textContent).not.toMatch(/€|42,00/);
    expect(
      calls.some((c) => c.name === "crew_agreement_price" || c.name === "supplier_overview"),
    ).toBe(false);
  });

  it("a supplier stands in the panel among the network, with how many of his crew can, and no price (U.4)", async () => {
    const { user } = open(
      plan([shift("s1", "2099-06-10", "Opbouw")]),
      {
        project_asks: { inquiries: [] },
        ask_network: {
          workers: [],
          suppliers: [{ supplierConnectionId: "sc1", orgId: "b", name: "A Licht", visible: false, roleIds: ["r1"] }],
        },
        crew_for_client: { visible: false, lines: [{ shiftId: "s1", roleId: "r1", available: 3 }], people: [] },
      },
      "planner",
      "uitvragen",
    );
    await user.click(await screen.findByRole("checkbox", { name: /Stagehand/ }));
    await user.click(screen.getByRole("button", { name: "Uitvragen" }));
    const panel = await screen.findByRole("dialog", { name: "Uitvragen" });
    await user.click(await within(panel).findByRole("checkbox", { name: /A Licht/ }));
    const line = within(panel).getByText("A Licht").closest("li") as HTMLElement;
    await user.click(within(line).getByRole("button", { expanded: false }));
    expect(await within(line).findByText(/3/)).toBeTruthy();
    expect(within(line).getByText("Je ziet alleen de aantallen. Wie er komt, regelt A Licht.")).toBeTruthy();
    expect(panel.textContent).not.toMatch(/€|per uur/);
  });

  it("with an empty network the panel links to Netwerk (U.4)", async () => {
    const { user } = open(
      plan([shift("s1", "2099-06-10", "Opbouw")]),
      { project_asks: { inquiries: [] }, ask_network: { workers: [], suppliers: [] } },
      "planner",
      "uitvragen",
    );
    await user.click(await screen.findByRole("checkbox", { name: /Stagehand/ }));
    await user.click(screen.getByRole("button", { name: "Uitvragen" }));
    const panel = await screen.findByRole("dialog", { name: "Uitvragen" });
    expect(
      await within(panel).findByText("Je netwerk is nog leeg. Nodig eerst mensen uit, of voeg een crew-leverancier toe."),
    ).toBeTruthy();
    expect(within(panel).getByRole("link", { name: "Naar Netwerk" }).getAttribute("href")).toBe("/netwerk");
  });

  it("Plek intrekken on a place of crew, after a confirmation, through withdraw-crew-slot", async () => {
    const calls = functions(() => ({ ok: true, data: { mailed: 2 } }));
    const { user } = open(twoDays, { crew_request_names: twoDaysNames });
    const menu = await waitFor(() => {
      const button = document.querySelector("[data-person='a1'] button");
      if (!button) throw new Error("no menu yet");
      return button as HTMLElement;
    });
    await user.click(menu);
    await user.click(
      await screen.findByRole("menuitem", { name: "Plek intrekken" }),
    );
    const dialog = await screen.findByRole("dialog", {
      name: "Deze plek intrekken",
    });
    expect(
      within(dialog).getByText(
        "A Licht krijgt een melding en de plek is daarna open.",
      ),
    ).toBeTruthy();
    await user.click(
      within(dialog).getByRole("button", { name: "Plek intrekken" }),
    );
    expect(calls.find((c) => c.name === "withdraw-crew-slot")?.body).toEqual({
      assignmentId: "a1",
    });
    expect(await screen.findByText("De plek is ingetrokken.")).toBeTruthy();
  });
});

describe("Plekken bijvragen (J16 6)", () => {
  it("adds the chosen places to the running request of the same supplier, through add-crew-slots", async () => {
    const calls = functions(() => ({ ok: true, data: { requestId: "q1", slots: 2, mailed: 1 } }));
    const { user } = open(
      plan([shift("s1", "2099-06-10", "Opbouw")]),
      { project_asks: { inquiries: [askWithSupplier("seen")] } },
      "planner",
      "uitvragen",
    );
    const item = await waitFor(() => {
      const el = document.querySelector("[data-ask-item='inq1']");
      if (!el) throw new Error("no inquiry yet");
      return el as HTMLElement;
    });
    // Since U.9 Plekken bijvragen stands in the menu of the supplier.
    await user.click(within(item).getByRole("button", { name: "Meer voor A Licht" }));
    await user.click(screen.getByRole("menuitem", { name: "Plekken bijvragen" }));
    expect(await screen.findByText("Kies eerst bij Open plekken welke plekken je erbij vraagt.")).toBeTruthy();
    await user.click(screen.getByRole("checkbox", { name: /Stagehand/ }));
    await user.click(within(item).getByRole("button", { name: "Meer voor A Licht" }));
    await user.click(screen.getByRole("menuitem", { name: "Plekken bijvragen" }));
    const panel = await screen.findByRole("dialog", { name: "Plekken bijvragen bij A Licht" });
    await user.click(within(panel).getByRole("button", { name: "Plekken bijvragen" }));
    expect(calls.find((c) => c.name === "add-crew-slots")?.body).toEqual({
      requestId: "q1",
      slots: [{ shiftId: "s1", roleId: "r1", count: 2 }],
    });
    expect(await screen.findByText("A Licht ziet de nieuwe plekken in dezelfde aanvraag.")).toBeTruthy();
  });
});
