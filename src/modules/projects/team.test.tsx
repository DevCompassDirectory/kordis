// J2 Inhuur (P.9, ARCHITECTUUR 3.100), inside the shell of the app, with a pretend Supabase and pretend functions.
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
  availableCandidates,
  filterCandidates,
  gridRows,
  openDayRoles,
  overviewRows,
  placeBreakdown,
  slotsOfRoleOnDay,
  slotsOnAllDays,
  waitingNoAnswer,
  waitingOnTimes,
  waitingSignedOff,
} from "~/modules/projects/team";
import { fakeSupabase, membership } from "~/test/fakeSupabase";
import { optionLabels } from "~/test/pickOption";

/** The days of Inhuur fold open (D.7b): open them all, so the places can be found. */
async function openDays() {
  await waitFor(() =>
    expect(document.querySelector("[data-accordion] details")).toBeTruthy(),
  );
  document
    .querySelectorAll("[data-accordion] details")
    .forEach((d) => d.setAttribute("open", ""));
}

const project = {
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
  viewer: "manager",
};
const roleRow = (id: string, name: string) => ({
  id,
  name,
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
});
const person = (id: string, extra: Record<string, unknown> = {}) => ({
  id,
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

const candidates = {
  staff: [
    {
      memberId: "m2",
      profileId: "e2",
      name: "Bram Akkers",
      roles: ["Stagehand"],
      hasRole: true,
      certificates: "ok",
      availability: "can",
    },
    {
      memberId: "m3",
      profileId: "e3",
      name: "Anna Zijl",
      roles: [],
      hasRole: false,
      certificates: "not_shared",
      availability: "busy",
    },
  ],
  network: [
    {
      connectionId: "c1",
      profileId: "z1",
      name: "Sven Rigging",
      businessName: null,
      certificates: "missing",
      availability: "unknown",
      job: null,
    },
  ],
};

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
  roles = [roleRow("r1", "Stagehand")],
  found: unknown = candidates,
  rpc: Record<string, unknown> = {},
  path = "/projecten/p1/team",
) {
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
      team_candidates: found,
      project_people: { viewer: "manager", roles: [], people: [] },
      job_proposals: [],
      worker_proposals: [],
      project_inquiries: { drafts: [], sent: [] },
      crew_request_names: { requests: [], slots: [] },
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

describe("J2 Inhuur, the sums", () => {
  const p = plan([
    shift("s1", "2099-06-10", "Opbouw", [person("a1")]),
    shift("s2", "2099-06-10", "Show"),
    shift("s3", "2099-06-11", "Opbouw", [
      person("a2", {
        kind: "booking",
        state: "awaiting_times",
        bookingId: "b1",
        memberId: null,
        name: "Sven",
      }),
    ]),
  ]);

  it("chooses the open places of a role on a day, and the same place on all days", () => {
    expect(slotsOfRoleOnDay(p, "2099-06-10", "r1")).toEqual([
      { shiftId: "s1", roleId: "r1" },
      { shiftId: "s2", roleId: "r1" },
    ]);
    expect(slotsOnAllDays(p, "s1", "r1")).toEqual([
      { shiftId: "s1", roleId: "r1" },
      { shiftId: "s3", roleId: "r1" },
    ]);
  });

  it("knows who has not answered new times, and builds the grid by name", () => {
    expect(
      waitingOnTimes(p, new Date("2099-01-01")).map((w) => w.person.id),
    ).toEqual(["a2"]);
    expect(waitingOnTimes(p, new Date("2099-12-01"))).toEqual([]);
    expect(gridRows(p).map((r) => r.name)).toEqual(["Eva de Vries", "Sven"]);
  });

  it("knows a changed shift that began unanswered, and a sign-off with a place open (P.10)", () => {
    expect(
      waitingNoAnswer(p, new Date("2099-12-01")).map((w) => w.person.id),
    ).toEqual(["a2"]);
    expect(waitingNoAnswer(p, new Date("2099-01-01"))).toEqual([]);
    const off = plan([
      shift(
        "s1",
        "2099-06-10",
        "Opbouw",
        [
          person("a3", {
            kind: "booking",
            state: "signed_off",
            bookingId: "b2",
            memberId: null,
            name: "Kees",
          }),
        ],
        1,
      ),
    ]);
    expect(
      waitingSignedOff(off, new Date("2099-01-01")).map((w) => w.person.name),
    ).toEqual(["Kees"]);
    expect(waitingSignedOff(off, new Date("2099-12-01"))).toEqual([]);
  });

  it("the overview counts needed against planned per day and role", () => {
    expect(overviewRows(p)).toEqual([
      { day: "2099-06-10", roleId: "r1", needed: 4, planned: 1, clashes: 0 },
      { day: "2099-06-11", roleId: "r1", needed: 2, planned: 1, clashes: 0 },
    ]);
  });

  it("filters, and keeps the order of the name: Kordis ranks nobody", () => {
    const list = candidates.staff as Parameters<typeof filterCandidates>[0];
    expect(
      filterCandidates(list, {
        search: "",
        role: false,
        free: false,
        certificates: false,
      }).map((c) => c.name),
    ).toEqual(["Bram Akkers", "Anna Zijl"]);
    expect(
      filterCandidates(list, {
        search: "",
        role: true,
        free: true,
        certificates: true,
      }).map((c) => c.name),
    ).toEqual(["Bram Akkers"]);
    expect(
      filterCandidates(list, {
        search: "anna",
        role: false,
        free: false,
        certificates: false,
      }).map((c) => c.name),
    ).toEqual(["Anna Zijl"]);
  });
});

describe("D.7b Inhuur, Overzicht and Wie kan er nog", () => {
  it("splits the places into geaccepteerd, via leveranciers, gevraagd and open", () => {
    const p = plan([
      shift(
        "s1",
        "2099-06-10",
        "Opbouw",
        [
          person("a1"),
          person("a2", { kind: "crew", state: "crew", name: "Ahmed" }),
        ],
        3,
      ),
      shift(
        "s2",
        "2099-06-11",
        "Show",
        [person("a3", { kind: "booking", state: "invited", name: "Kees" })],
        2,
      ),
    ]);
    expect(placeBreakdown(p)).toEqual({
      total: 5,
      filled: 2,
      accepted: 1,
      crew: 1,
      asked: 1,
      open: 2,
    });
  });

  it("more people than needed count as the places, never more", () => {
    const p = plan([
      shift(
        "s1",
        "2099-06-10",
        "Opbouw",
        [person("a1"), person("a2"), person("a3")],
        2,
      ),
    ]);
    expect(placeBreakdown(p)).toMatchObject({ total: 2, filled: 2, open: 0 });
  });

  it("Wie kan er nog picks a day and a role with open places, one place per shift", () => {
    const p = plan([
      shift("s1", "2099-06-10", "Opbouw", [person("a1"), person("a2")], 2),
      shift("s2", "2099-06-11", "Opbouw"),
      shift("s3", "2099-06-11", "Show"),
    ]);
    expect(openDayRoles(p)).toEqual([
      {
        day: "2099-06-11",
        roleId: "r1",
        slots: [
          { shiftId: "s2", roleId: "r1" },
          { shiftId: "s3", roleId: "r1" },
        ],
      },
    ]);
  });

  it("only who can, and not who already has the job", () => {
    const names = availableCandidates({
      ...candidates,
      network: [
        { ...candidates.network[0]!, availability: "can" },
        {
          ...candidates.network[0]!,
          connectionId: "c2",
          name: "Al op de klus",
          availability: "can",
          job: { id: "b1", state: "accepted" },
        },
      ],
    } as never).map((p) => p.name);
    expect(names).toEqual(["Bram Akkers", "Sven Rigging"]);
  });
});

describe("J2 Inhuur, the tab", () => {
  it("?shift= from the Planbord opens Per dag on the day of that shift and marks the shift (J5 4, P.15)", async () => {
    open(
      plan([
        shift("s1", "2099-06-10", "Opbouw", [person("a1")]),
        shift("s2", "2099-06-11", "Show", [person("a2")]),
      ]),
      undefined,
      undefined,
      {},
      "/projecten/p1/team?shift=s2&persoon=x",
    );
    await waitFor(() =>
      expect(
        document.querySelector("[data-shift='s2'][data-focused]"),
      ).toBeTruthy(),
    );
    const day = (id: string) =>
      document.querySelector(`[data-shift='${id}']`)!.closest("details")!;
    expect(day("s2").open).toBe(true);
    expect(day("s1").open).toBe(false);
    expect(document.activeElement).toBe(
      document.querySelector("[data-shift='s2']"),
    );
    // Per dag, also when ?persoon= is in the address.
    expect(document.querySelector("[data-view='day']")).toBeTruthy();
  });

  it("without roles or without days says what comes first", async () => {
    open(plan([]), []);
    expect(
      await screen.findByText("Eerst de rollen: welke mensen heb je nodig?"),
    ).toBeTruthy();
  });

  it("counts in words, shows who stands and the open places, never a price", async () => {
    open(
      plan([
        shift("s1", "2099-06-10", "Opbouw", [
          person("a1", { clash: { kind: "busy" } }),
        ]),
      ]),
    );
    // The count stands in Overzicht on the right, in words (D.7b).
    expect(await screen.findByText("van de 2 plekken bezet")).toBeTruthy();
    expect(document.querySelector("[data-overview-filled='1']")).toBeTruthy();
    await openDays();
    expect(screen.getByText("Eva de Vries")).toBeTruthy();
    expect(screen.getAllByText("Medewerker").length).toBeGreaterThan(0);
    // A clash of someone outside the company never says why.
    expect(screen.getAllByText("Bezet op deze tijd").length).toBeGreaterThan(0);
    await openDays();
    expect(
      screen.getByRole("checkbox", { name: "Open plek, Stagehand" }),
    ).toBeTruthy();
    expect(document.body.textContent).not.toMatch(/€/);
  });

  it("Wie kan er nog offers Alle open dagen of a role, and asks who is free on all of them (3.138)", async () => {
    const { user } = open(plan([shift("s1", "2099-06-10", "Opbouw"), shift("s2", "2099-06-11", "Opbouw")]));
    const select = await screen.findByRole("combobox", { name: "Dag en rol" });
    const labels = await optionLabels(user, select);
    expect(labels[0]).toMatch(/^Alle 2 open dagen · /);
    expect(labels).toHaveLength(3);
  });

  it("Wie kan er nog: Kiezen shows it is busy and the other Kiezen wait, so a second click sends nothing (3.137)", async () => {
    let release = () => {};
    const calls: string[] = [];
    vi.stubEnv("VITE_SUPABASE_URL", "https://proef.supabase.co");
    vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_proef");
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        calls.push(url.split("/").pop()!);
        await new Promise<void>((resolve) => (release = resolve));
        return new Response(JSON.stringify({ ok: true, data: { planned: 1, mailed: 0 } }));
      }),
    );
    const both = {
      staff: [candidates.staff[0], { ...candidates.staff[1], hasRole: true, availability: "can" }],
      network: [],
    };
    const { user } = open(plan([shift("s1", "2099-06-10", "Opbouw")]), undefined, both);
    const bram = await screen.findByRole("button", { name: "Kies Bram Akkers" });
    const anna = screen.getByRole("button", { name: "Kies Anna Zijl" });
    await user.click(bram);
    await waitFor(() => expect(bram.getAttribute("aria-busy")).toBe("true"));
    expect((anna as HTMLButtonElement).disabled).toBe(true);
    await user.click(anna);
    expect(calls.filter((c) => c === "plan-member")).toHaveLength(1);
    release();
    await waitFor(() => expect(bram.getAttribute("aria-busy")).toBeNull());
  });

  it("plans an own person on the chosen places through plan-member", async () => {
    const calls = functions(() => ({
      ok: true,
      data: { planned: 1, mailed: 1 },
    }));
    const { user } = open(plan([shift("s1", "2099-06-10", "Opbouw")]));
    await openDays();
    await user.click(
      await screen.findByRole("checkbox", { name: "Open plek, Stagehand" }),
    );
    expect(
      document.querySelector("[data-selection='1']")?.textContent,
    ).toContain("1 plek gekozen");
    await user.click(
      screen.getAllByRole("button", { name: "Iemand inplannen" }).at(-1)!,
    );
    const panel = await screen.findByRole("dialog", {
      name: "Wie zet je op deze plekken",
    });
    // By name, with the roles and whether he can; never a rate.
    const rows = within(panel)
      .getAllByText(/Bram Akkers|Anna Zijl/)
      .map((e) => e.textContent);
    expect(rows).toEqual(["Bram Akkers", "Anna Zijl"]);
    expect(panel.textContent).not.toMatch(/uurtarief|€/);
    await user.click(
      within(panel).getAllByRole("button", { name: "Inplannen" })[0]!,
    );
    expect(calls.find((c) => c.name === "plan-member")?.body).toEqual({
      memberId: "m2",
      slots: [{ shiftId: "s1", roleId: "r1" }],
    });
    expect(
      await screen.findByText("Bram Akkers staat op 1 shift."),
    ).toBeTruthy();
  });

  it("someone from the network with a job on the project gets the shifts at his job", async () => {
    const calls = functions(() => ({
      ok: true,
      data: { added: 1, mailed: 1 },
    }));
    const withJob = {
      ...candidates,
      network: [
        { ...candidates.network[0], job: { id: "b7", state: "accepted" } },
      ],
    };
    const { user } = open(
      plan([shift("s1", "2099-06-10", "Opbouw")]),
      [roleRow("r1", "Stagehand")],
      withJob,
    );
    await openDays();
    await user.click(
      await screen.findByRole("checkbox", { name: "Open plek, Stagehand" }),
    );
    await user.click(
      screen.getAllByRole("button", { name: "Iemand inplannen" }).at(-1)!,
    );
    const panel = await screen.findByRole("dialog", {
      name: "Wie zet je op deze plekken",
    });
    await user.click(within(panel).getByRole("tab", { name: "Netwerk" }));
    expect(
      await within(panel).findByText(/^Heeft al een klus op dit project/),
    ).toBeTruthy();
    await user.click(within(panel).getByRole("button", { name: "Uitnodigen" }));
    expect(calls.find((c) => c.name === "add-booking-shifts")?.body).toEqual({
      bookingId: "b7",
      slots: [{ shiftId: "s1", roleId: "r1" }],
    });
  });

  it("Herinner for new times without an answer; bevestigen is in Dossiers", async () => {
    const calls = functions((name) => ({
      ok: true,
      data:
        name === "remind-booking"
          ? { bookingId: "b1", kind: "times", mailed: true }
          : { mailed: 1 },
    }));
    const { user } = open(
      plan([
        shift(
          "s1",
          "2099-06-10",
          "Opbouw",
          [
            person("a2", {
              kind: "booking",
              state: "awaiting_times",
              bookingId: "b1",
              memberId: null,
              name: "Sven",
            }),
          ],
          1,
        ),
      ]),
    );
    const waiting = await screen.findByRole("region", {
      name: "Wat op je wacht",
    });
    expect(
      within(waiting).getByText(
        "Sven heeft nog niet geantwoord op de nieuwe tijden van Opbouw",
      ),
    ).toBeTruthy();
    await user.click(within(waiting).getByRole("button", { name: "Herinner" }));
    expect(calls.find((c) => c.name === "remind-booking")?.body).toEqual({
      bookingId: "b1",
    });
    // Bevestigen is step 4 (P.24): Inplannen links to Dossiers, and asks nothing itself.
    expect(
      screen
        .getByRole("link", { name: "Naar Dossiers" })
        .getAttribute("href"),
    ).toBe("/projecten/p1/dossiers");
    expect(
      screen.queryByRole("button", { name: "Planning bevestigen" }),
    ).toBeNull();
  });

  it("a proposal on days and times: Bekijk voorstel shows asked against offered, Akkoord through answer-shifts (P.10)", async () => {
    const calls = functions(() => ({ ok: true, data: { mailed: 1 } }));
    const proposal = {
      bookingId: "b1",
      name: "Sven",
      proposal: {
        id: "sp1",
        createdAt: "2099-05-01T10:00:00Z",
        lines: [
          {
            shiftId: "s1",
            name: "Opbouw",
            day: "2099-06-10",
            kind: "times",
            askedStartsAt: "2099-06-10T06:00:00Z",
            askedEndsAt: "2099-06-10T15:00:00Z",
            startsAt: "2099-06-10T08:00:00Z",
            endsAt: "2099-06-10T15:00:00Z",
          },
        ],
      },
    };
    const { user } = open(
      plan([shift("s1", "2099-06-10", "Opbouw")]),
      undefined,
      undefined,
      { worker_proposals: [proposal] },
    );
    expect(
      await screen.findByText("Sven stelt andere dagen of tijden voor"),
    ).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Bekijk voorstel" }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText("Zijn voorstel")).toBeTruthy();
    await user.click(within(dialog).getByRole("button", { name: "Akkoord" }));
    expect(
      await screen.findByText(
        "Je bent akkoord. De shifts van Sven zijn aangepast.",
      ),
    ).toBeTruthy();
    expect(calls.at(-1)).toEqual({
      name: "answer-shifts",
      body: { action: "respond", proposalId: "sp1", accept: true },
    });
  });

  describe("Ander voorstel on a proposal on times (P.20)", () => {
    const counterProposal = {
      bookingId: "b1",
      name: "Sven",
      proposal: {
        id: "sp2",
        createdAt: "2099-05-01T10:00:00Z",
        lines: [
          {
            shiftId: "s1",
            name: "Opbouw",
            day: "2099-06-10",
            kind: "times",
            askedStartsAt: "2099-06-10T06:00:00Z",
            askedEndsAt: "2099-06-10T15:00:00Z",
            startsAt: "2099-06-10T08:00:00Z",
            endsAt: "2099-06-10T15:00:00Z",
          },
          {
            shiftId: "s2",
            name: "Show",
            day: "2099-06-11",
            kind: "cannot",
            askedStartsAt: "2099-06-11T16:00:00Z",
            askedEndsAt: "2099-06-11T21:00:00Z",
            startsAt: null,
            endsAt: null,
          },
        ],
      },
    };
    async function openCounter() {
      const calls = functions(() => ({ ok: true, data: { mailed: 1 } }));
      const { user } = open(
        plan([
          shift("s1", "2099-06-10", "Opbouw"),
          shift("s2", "2099-06-11", "Show"),
        ]),
        undefined,
        undefined,
        { worker_proposals: [counterProposal] },
      );
      await user.click(
        await screen.findByRole("button", { name: "Bekijk voorstel" }),
      );
      const dialog = await screen.findByRole("dialog");
      await user.click(
        within(dialog).getByRole("button", { name: "Ander voorstel" }),
      );
      return { calls, user, dialog };
    }

    it("starts from his times, and from what was asked where he cannot; sends only times", async () => {
      const { calls, user, dialog } = await openCounter();
      const starts = within(dialog).getAllByLabelText(
        "Begin",
      ) as HTMLInputElement[];
      expect(starts.map((i) => i.value)).toEqual(["10:00", "18:00"]);
      await user.click(
        within(dialog).getByRole("button", { name: "Voorstel versturen" }),
      );
      expect(await screen.findByText("Je voorstel is verstuurd.")).toBeTruthy();
      expect(calls.at(-1)).toEqual({
        name: "answer-shifts",
        body: {
          action: "counter",
          proposalId: "sp2",
          lines: [
            {
              shiftId: "s1",
              kind: "times",
              starts: "2099-06-10T08:00:00.000Z",
              ends: "2099-06-10T15:00:00.000Z",
            },
            {
              shiftId: "s2",
              kind: "times",
              starts: "2099-06-11T16:00:00.000Z",
              ends: "2099-06-11T21:00:00.000Z",
            },
          ],
        },
      });
    });

    it("a day he adds (P.21): shown with its times, Akkoord answers it, and a counter leaves it out", async () => {
      const calls = functions(() => ({ ok: true, data: { mailed: 1 } }));
      const withDay = {
        ...counterProposal,
        proposal: {
          ...counterProposal.proposal,
          lines: [
            { ...counterProposal.proposal.lines[0]!, lineId: "l1" },
            {
              lineId: "l2",
              shiftId: null,
              name: null,
              day: "2099-06-12",
              kind: "day",
              askedStartsAt: null,
              askedEndsAt: null,
              startsAt: "2099-06-12T18:00:00Z",
              endsAt: "2099-06-12T21:00:00Z",
            },
          ],
        },
      };
      const { user } = open(
        plan([shift("s1", "2099-06-10", "Opbouw")]),
        undefined,
        undefined,
        { worker_proposals: [withDay] },
      );
      await user.click(
        await screen.findByRole("button", { name: "Bekijk voorstel" }),
      );
      const dialog = await screen.findByRole("dialog");
      expect(within(dialog).getByText(/Dag erbij/)).toBeTruthy();
      expect(within(dialog).getByText("20:00 tot 23:00")).toBeTruthy();
      await user.click(
        within(dialog).getByRole("button", { name: "Ander voorstel" }),
      );
      expect(within(dialog).getAllByLabelText("Begin")).toHaveLength(1);
      await user.click(
        within(dialog).getByRole("button", { name: "Voorstel versturen" }),
      );
      await screen.findByText("Je voorstel is verstuurd.");
      const body = calls.at(-1)!.body as { lines: Array<{ shiftId: string }> };
      expect(body.lines.map((l) => l.shiftId)).toEqual(["s1"]);
    });

    it("refuses an end equal to the begin, and Annuleren goes back to Akkoord and Afwijzen", async () => {
      const { calls, user, dialog } = await openCounter();
      const before = calls.length;
      const end = within(dialog).getAllByLabelText(
        "Eind",
      )[0] as HTMLInputElement;
      await user.clear(end);
      await user.type(end, "10:00");
      await user.click(
        within(dialog).getByRole("button", { name: "Voorstel versturen" }),
      );
      expect(
        await within(dialog).findByText(
          "Het eind is gelijk aan het begin. Kies een ander eind.",
        ),
      ).toBeTruthy();
      expect(calls.length).toBe(before);
      await user.click(
        within(dialog).getByRole("button", { name: "Annuleren" }),
      );
      expect(
        within(dialog).getByRole("button", { name: "Akkoord" }),
      ).toBeTruthy();
      expect(within(dialog).queryAllByLabelText("Begin")).toHaveLength(0);
    });
  });

  it("the grid per person: the people as rows, a sign when someone stands twice on a day", async () => {
    const { user } = open(
      plan([
        shift("s1", "2099-06-10", "Opbouw", [person("a1")]),
        shift("s2", "2099-06-10", "Show", [person("a3")]),
      ]),
    );
    await user.click(await screen.findByRole("tab", { name: "Per persoon" }));
    expect(
      screen.getAllByText("Staat op deze dag twee keer").length,
    ).toBeGreaterThan(0);
  });

  it("the panel of a person says once that he accepted, and a shift only when its place is something else", async () => {
    const booked = (id: string, state: string) =>
      person(id, {
        kind: "booking",
        state,
        bookingId: "b1",
        memberId: null,
        name: "Sven Rigging",
      });
    open(
      plan([
        shift("s1", "2099-06-10", "Opbouw", [booked("a1", "accepted")]),
        shift("s2", "2099-06-10", "Show", [booked("a2", "accepted")]),
        shift("s3", "2099-06-11", "Afbouw", [booked("a3", "signed_off")]),
      ]),
      [roleRow("r1", "Stagehand")],
      candidates,
      {
        project_people: {
          viewer: "manager",
          roles: [],
          people: [
            {
              id: "b1",
              personName: "Sven Rigging",
              businessName: "Rigging BV",
              roleIds: ["r1"],
              startsOn: "2099-06-10",
              endsOn: "2099-06-11",
              invitedAt: "2099-05-01T10:00:00Z",
              remindedToday: false,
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
              missing: [],
              messages: 0,
            },
          ],
        },
      },
      "/projecten/p1/team?persoon=b1",
    );
    const panel = await screen.findByRole("dialog", { name: "Sven Rigging" });
    expect(within(panel).getByText("Rigging BV · Geaccepteerd")).toBeTruthy();
    // Three shifts, one word on the right: the place that is not like the job.
    const words = panel.querySelectorAll("[data-place-state]");
    expect([...words].map((w) => w.textContent)).toEqual(["Afgemeld"]);
    expect(within(panel).getAllByText(/Geaccepteerd/)).toHaveLength(1);
    expect(panel.textContent).not.toMatch(/€/);
  });

  it("Per persoon: the name of a hired person opens his panel, Meer ends with Annuleren under a line, and the days are a card", async () => {
    const booked = person("a1", {
      kind: "booking",
      state: "invited",
      bookingId: "b1",
      memberId: null,
      name: "Sven Rigging",
    });
    const { user } = open(
      plan([shift("s1", "2099-06-10", "Opbouw", [booked])]),
      [roleRow("r1", "Stagehand")],
      candidates,
      {
        project_people: {
          viewer: "manager",
          roles: [],
          people: [
            {
              id: "b1",
              personName: "Sven Rigging",
              businessName: "Rigging BV",
              roleIds: ["r1"],
              startsOn: "2099-06-10",
              endsOn: "2099-06-10",
              invitedAt: "2099-05-01T10:00:00Z",
              remindedToday: false,
              step: {
                booking_state: "sent",
                has_open_proposal: false,
                proposal_side: null,
                missing_required: 0,
                has_valid_intake: true,
                dossier_state: null,
                dossier_has_outcome: false,
                agreement_state: null,
              },
              missing: [],
              messages: 0,
            },
          ],
        },
      },
    );
    await user.click(await screen.findByRole("tab", { name: "Per persoon" }));
    const people = document.querySelector<HTMLElement>("[data-team-people]")!;
    // The days of everyone: a card with its title in the header band, which also names the table.
    const grid = document.querySelector<HTMLElement>("[data-person-grid]")!;
    expect(grid.querySelector("[data-day-grid-title] h2")?.textContent).toBe(
      "De dagen",
    );
    expect(within(grid).getByRole("table", { name: "De dagen" })).toBeTruthy();
    // The menu does not say again what the name does, and Annuleren ends it under a line (rule 2).
    await user.click(within(people).getByRole("button", { name: "Meer" }));
    const menu = await screen.findByRole("menu");
    expect(
      within(menu)
        .getAllByRole("menuitem")
        .map((item) => item.textContent),
    ).not.toContain("Shifts en klus");
    expect(
      within(menu)
        .getByRole("menuitem", { name: "Annuleren" })
        .previousElementSibling?.getAttribute("role"),
    ).toBe("separator");
    await user.keyboard("{Escape}");
    await user.click(
      within(people).getByRole("button", { name: "Sven Rigging" }),
    );
    expect(
      await screen.findByRole("dialog", { name: "Sven Rigging" }),
    ).toBeTruthy();
  });
});

const askRow = (extra: Record<string, unknown> = {}) => ({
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
  provisional: 1,
  lapsing: 0,
  recipients: [{ recipientId: "rc1", connectionId: "c1", name: "Anna de Wit", businessName: null, agreement: false, placedShift: null, remindedAt: null, jobs: [], yesLines: [0],
    answers: [{ index: 0, answer: "yes", startsAt: null, endsAt: null, state: "open", decision: null, terms: null }],
    skip: [], state: "answered", yes: 1, lapsesOn: null, remindable: false }],
  suppliers: [],
  people: 1,
  answered: 1,
  ...extra,
});

describe("J16 Uitvragen in the project (U.4)", () => {
  it("Lopend: the concept with Verder on top, who answered, the bar with the next step, and Uitvraag sluiten in Meer (O.49a)", async () => {
    const { user } = open(
      plan([shift("s1", "2099-06-10", "Opbouw")]),
      undefined,
      undefined,
      { project_asks: { inquiries: [askRow({ id: "inq9", state: "draft", sentAt: null }), askRow()] }, ask_network: { workers: [], suppliers: [] } },
      "/projecten/p1/uitvragen",
    );
    const list = await screen.findByRole("region", { name: "Wie je vroeg" });
    expect(within(list).getByText("Ja op 1 van 1")).toBeTruthy();
    expect(document.querySelector("[data-ask-place]")).toBeNull();
    const draft = document.querySelector("[data-ask-draft='inq9']") as HTMLElement;
    expect(within(draft).getByRole("button", { name: "Verder" })).toBeTruthy();
    expect(within(draft).getByRole("button", { name: "Weggooien" })).toBeTruthy();
    const bar = document.querySelector("[data-sticky-action]") as HTMLElement;
    expect(bar.textContent).toContain("1 mens om uit te kiezen");
    expect(within(bar).getByRole("link", { name: "Volgende: inplannen" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Meer" }));
    await user.click(screen.getByRole("menuitem", { name: "Uitvraag sluiten" }));
    expect(await screen.findByRole("dialog", { name: "Deze uitvraag sluiten" })).toBeTruthy();
    await user.keyboard("{Escape}");
    await user.click(screen.getByRole("button", { name: /Mensen of plekken vragen/ }));
    expect(await screen.findByRole("dialog", { name: "Uitvragen" })).toBeTruthy();
  });

  it("Uitvragen: the open places per day, Uitvragen opens the panel with the chosen places (U.4)", async () => {
    const { user } = open(
      plan([shift("s1", "2099-06-10", "Opbouw")]),
      undefined,
      undefined,
      { project_asks: { inquiries: [] }, ask_network: { workers: [], suppliers: [] } },
      "/projecten/p1/uitvragen",
    );
    const place = await screen.findByRole("checkbox", { name: /Stagehand/ });
    expect(document.querySelectorAll("[data-ask-place]")).toHaveLength(1);
    await user.click(place);
    expect(document.querySelector("[data-ask-chosen='1']")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Uitvragen" }));
    const panel = await screen.findByRole("dialog", { name: "Uitvragen" });
    expect(panel.querySelectorAll("[data-ask-chosen-place]")).toHaveLength(1);
    expect(within(panel).getByRole("textbox", { name: "Hoeveel plekken" })).toHaveProperty("value", "2");
  });

  it("Uitvragen: Alles selecteren picks every open place, and from six days a day folds shut with its count (3.138)", async () => {
    const six = ["10", "11", "12", "13", "14", "15"].map((d, i) => shift(`s${i}`, `2099-06-${d}`, "Opbouw"));
    const { user } = open(plan(six), undefined, undefined, { project_asks: { inquiries: [] }, ask_network: { workers: [], suppliers: [] } }, "/projecten/p1/uitvragen");
    const all = await screen.findByRole("checkbox", { name: "Alles selecteren" });
    expect(document.querySelectorAll("[data-ask-day]")).toHaveLength(6);
    expect(document.querySelectorAll("[data-ask-place]")).toHaveLength(0);
    await user.click(all);
    expect(document.querySelector("[data-ask-chosen='6']")).toBeTruthy();
    const first = document.querySelector("[data-ask-day='2099-06-10']") as HTMLElement;
    expect(within(first).getByText("1 plek, 2 open")).toBeTruthy();
    await user.click(within(first).getByRole("button", { name: "10-06-2099" }));
    expect(first.querySelectorAll("[data-ask-place]")).toHaveLength(1);
  });

  it("?uitvraag=nieuw, also on the old address /team, opens the panel in Uitvragen without places", async () => {
    open(
      plan([shift("s1", "2099-06-10", "Opbouw")]),
      undefined,
      undefined,
      { project_asks: { inquiries: [] }, ask_network: { workers: [], suppliers: [] } },
      "/projecten/p1/team?uitvraag=nieuw",
    );
    const panel = await screen.findByRole("dialog", { name: "Uitvragen" });
    expect(
      within(panel).getByText("Je hebt alle plekken weggehaald. Kies er weer een bij Open plekken."),
    ).toBeTruthy();
  });
});

describe("J2 Inplannen, Kan (U.9e)", () => {
  const terms = {
    rate_cents: 4000, rate_unit: "hour", hours_per_day: null, note: null, lodging: "none",
    meal_breakfast: false, meal_lunch: false, meal_dinner: false, travel_cost_kind: "none",
    travel_cost_cents_per_km: null, travel_time_own_minutes: null, travel_time_paid_pct: null,
    cancellation: null, payment_term_days: null,
    surcharge_evening_pct: null, surcharge_evening_cents: null, surcharge_evening_unit: null,
    surcharge_night_pct: null, surcharge_night_cents: null, surcharge_night_unit: null,
    surcharge_weekend_pct: null, surcharge_weekend_cents: null, surcharge_weekend_unit: null,
    surcharge_holiday_pct: null, surcharge_holiday_cents: null, surcharge_holiday_unit: null,
  };
  const yes = (id: string, name: string, extra: Record<string, unknown> = {}) => ({
    kind: "yes",
    responseId: id,
    recipientId: `rc-${id}`,
    inquiryId: "inq1",
    connectionId: `c-${id}`,
    shiftId: "s1",
    roleId: "r1",
    name,
    businessName: null,
    answeredAt: "2099-05-02T10:00:00Z",
    validUntil: "2099-05-20",
    startsAt: null,
    endsAt: null,
    lapsed: false,
    lapsedOn: null,
    terms: { source: "own", values: terms, note: null },
    ...extra,
  });
  const named = (id: string, name: string, extra: Record<string, unknown> = {}) => ({
    kind: "crew",
    assignmentId: id,
    slotId: `sl-${id}`,
    requestId: "q1",
    shiftId: "s1",
    roleId: "r1",
    name,
    supplierName: "Meers",
    answeredAt: "2099-05-03T10:00:00Z",
    lapsed: false,
    missing: null,
    ...extra,
  });
  const oneOpen = () => plan([shift("s1", "2099-06-10", "Opbouw", [], 1)]);
  const can = async () =>
    waitFor(() => {
      const el = document.querySelector("[data-can]") as HTMLElement | null;
      expect(el).toBeTruthy();
      return el!;
    });


  it("shows the open place, and under it Kan with the yes answers and the names of a supplier; nobody stands on the place", async () => {
    open(oneOpen(), undefined, undefined, {
      project_provisional: {
        manager: true,
        answers: [
          yes("y1", "Sven Rigging"),
          named("a1", "Kees Kraan"),
          yes("y2", "Anna Licht", { terms: { source: "own", values: { rate_cents: 4500, rate_unit: "hour" }, note: null, differs: true } }),
        ],
      },
    });
    await openDays();
    const list = await can();
    // Own terms while a standing agreement holds for the role: Inplannen says so (ARCHITECTUUR 3.143).
    const anna = list.querySelector("[data-can-entry='y2']") as HTMLElement;
    expect(anna.querySelector("[data-terms-source='own']")?.textContent).toMatch(/^Andere voorwaarden dan de vaste afspraak · /);
    const openRow = document.querySelector("[data-open-place]") as HTMLElement;
    expect(within(openRow).getByText("1 open plek")).toBeTruthy();
    expect(within(openRow).getByText("Kies hieronder wie erop komt, of kies iemand uit je team")).toBeTruthy();
    expect(within(openRow).queryByRole("checkbox")).toBeNull();
    expect(within(list).getByText("Kan")).toBeTruthy();
    const sven = list.querySelector("[data-can-entry='y1']") as HTMLElement;
    expect(sven.querySelector("[data-terms-source='own']")?.textContent).toMatch(/^Uit zijn eigen voorwaarden · €\s40,00/);
    expect(sven.querySelector("[data-days-left]")?.textContent).toContain("20-05-2099");
    const kees = list.querySelector("[data-can-entry='a1']") as HTMLElement;
    expect(within(kees).getByText("Genoemd door Meers · zonder akkoord van jou staat hij nergens op")).toBeTruthy();
    expect(screen.queryByText("Voorlopig")).toBeNull();
  });

  it("ticking someone offers Ook op de andere shifts where he said yes, and one click ticks them there too (3.138)", async () => {
    const twoDays = plan([shift("s1", "2099-06-10", "Opbouw", [], 1), shift("s2", "2099-06-11", "Afbouw", [], 1)]);
    const { user } = open(twoDays, undefined, undefined, {
      project_provisional: {
        manager: true,
        answers: [yes("y1", "Sven Rigging", { connectionId: "c-sven" }), yes("y2", "Sven Rigging", { connectionId: "c-sven", shiftId: "s2" })],
      },
    });
    await openDays();
    expect(document.querySelector("[data-can-also]")).toBeNull();
    await user.click(await screen.findByRole("checkbox", { name: "Kies Sven Rigging op Opbouw" }));
    await user.click(await screen.findByRole("button", { name: "Ook op de andere shift waar Sven Rigging kan" }));
    expect(screen.getByRole("checkbox", { name: "Kies Sven Rigging op Afbouw" })).toBeChecked();
    expect(document.querySelector("[data-can-also]")).toBeNull();
    expect(within(document.querySelector("[data-approve-bar]") as HTMLElement).getByText("2 gekozen")).toBeTruthy();
  });

  it("who asks other terms is not to choose; Antwoorden goes to his row in Uitvragen (0120)", async () => {
    open(oneOpen(), undefined, undefined, {
      project_provisional: { manager: true, answers: [yes("y1", "Sven Rigging"), yes("y2", "Anna Licht", { asksTerms: true, recipientId: "rc2" })] },
    });
    await openDays();
    const list = await can();
    const anna = list.querySelector("[data-can-asking='rc2']") as HTMLElement;
    expect(anna.textContent).toContain("vraagt andere voorwaarden");
    expect(within(anna).queryByRole("checkbox")).toBeNull();
    expect(within(anna).getByRole("link", { name: "Antwoorden" })).toHaveAttribute("href", "/projecten/p1/uitvragen?persoon=rc2");
    expect(screen.queryByRole("checkbox", { name: "Kies Anna Licht op Opbouw" })).toBeNull();
    expect(screen.getByRole("checkbox", { name: "Kies Sven Rigging op Opbouw" })).toBeTruthy();
  });

  it("cannot choose more people than there are open places", async () => {
    const { user } = open(oneOpen(), undefined, undefined, {
      project_provisional: { manager: true, answers: [yes("y1", "Sven Rigging"), named("a1", "Kees Kraan")] },
    });
    await openDays();
    await user.click(await screen.findByRole("checkbox", { name: "Kies Sven Rigging op Opbouw" }));
    expect(screen.getByRole("checkbox", { name: "Kies Kees Kraan op Opbouw" })).toBeDisabled();
    expect(screen.getByText("Je koos er 1: er is 1 plek open.")).toBeTruthy();
    expect(within(document.querySelector("[data-approve-bar]") as HTMLElement).getByText("1 gekozen")).toBeTruthy();
  });

  it("Akkoord geven goes per zzp'er through assign-inquiry and per name through choose-crew-name; a failure does not stop the rest", async () => {
    const calls = functions((name) =>
      name === "choose-crew-name" ? { ok: false, error: { code: "conflict", reason: "full" } } : { ok: true, data: { result: "accepted", assigned: 1 } },
    );
    const { user } = open(plan([shift("s1", "2099-06-10", "Opbouw", [], 2)]), undefined, undefined, {
      project_provisional: { manager: true, answers: [yes("y1", "Sven Rigging"), named("a1", "Kees Kraan")] },
    });
    await openDays();
    await user.click(await screen.findByRole("checkbox", { name: "Kies Sven Rigging op Opbouw" }));
    await user.click(screen.getByRole("checkbox", { name: "Kies Kees Kraan op Opbouw" }));
    const bar = document.querySelector("[data-approve-bar]") as HTMLElement;
    await user.click(within(bar).getByRole("button", { name: "Akkoord geven" }));
    const dialog = await screen.findByRole("dialog", { name: "Akkoord geven op 2 plekken" });
    await user.click(within(dialog).getByRole("button", { name: "Akkoord geven" }));
    expect(await within(dialog).findByText("Akkoord op 1 van 2 plekken. Bij de andere staat waarom het niet kon.")).toBeTruthy();
    expect(within(dialog).getByText("Kees Kraan: Deze plek is al bezet.")).toBeTruthy();
    expect(calls.find((c) => c.name === "assign-inquiry")?.body).toEqual({ recipientId: "rc-y1", projectId: "p1", responseIds: ["y1"], action: "assign" });
    expect(calls.find((c) => c.name === "choose-crew-name")?.body).toEqual({ assignmentId: "a1" });
  });

  it("a full line keeps who can with Laten weten, also in Wat op je wacht; the window names them and lets one off", async () => {
    const calls = functions(() => ({ ok: true, data: {} }));
    const full = plan([shift("s1", "2099-06-10", "Opbouw", [person("p9")], 1)]);
    const { user } = open(full, undefined, undefined, {
      project_provisional: { manager: true, answers: [yes("y1", "Sven Rigging"), named("a1", "Kees Kraan")] },
    });
    const waiting = await screen.findByRole("region", { name: "Wat op je wacht" });
    expect(await within(waiting).findByText(/2 mensen wachten op bericht/)).toBeTruthy();
    await openDays();
    const list = await can();
    expect(within(list).getByText("2 · deze shift is vol")).toBeTruthy();
    expect(within(list).getByText("Zei ja · wacht op bericht van jou")).toBeTruthy();
    expect(within(list).queryByRole("checkbox")).toBeNull();
    await user.click(within(list).getByRole("button", { name: "Laten weten aan 2" }));
    const dialog = await screen.findByRole("dialog", { name: "Laten weten" });
    expect(within(dialog).getByText("Sven Rigging")).toBeTruthy();
    await user.click(within(dialog).getByRole("checkbox", { name: /Kees Kraan/ }));
    await user.click(within(dialog).getByRole("button", { name: "Laten weten" }));
    await waitFor(() => expect(calls).toHaveLength(1));
    expect(calls[0]).toEqual({ name: "assign-inquiry", body: { recipientId: "rc-y1", projectId: "p1", responseIds: ["y1"], action: "not_this_time" } });
    expect(await screen.findByText("1 persoon weet dat het dit keer niet doorgaat.")).toBeTruthy();
  });

  it("Dit keer niet stands in the menu of a line; for a name of a supplier it goes through withdraw-crew-slot", async () => {
    const calls = functions(() => ({ ok: true, data: {} }));
    const { user } = open(oneOpen(), undefined, undefined, {
      project_provisional: { manager: true, answers: [named("a1", "Kees Kraan")] },
    });
    await openDays();
    await can();
    await user.click(screen.getByRole("button", { name: "Meer voor Kees Kraan" }));
    await user.click(await screen.findByRole("menuitem", { name: "Dit keer niet" }));
    const dialog = await screen.findByRole("dialog", { name: "Dit keer niet voor Kees Kraan" });
    expect(within(dialog).getByText(/Meers krijgt een melding/)).toBeTruthy();
    await user.click(within(dialog).getByRole("button", { name: "Dit keer niet" }));
    await waitFor(() => expect(calls).toEqual([{ name: "withdraw-crew-slot", body: { assignmentId: "a1" } }]));
  });

  it("the line at the top and the overview count honestly", async () => {
    open(plan([shift("s1", "2099-06-10", "Opbouw", [], 1)]), undefined, undefined, {
      project_provisional: {
        manager: true,
        answers: [yes("y1", "Sven Rigging"), yes("y2", "Sven Rigging", { connectionId: "c-y1", shiftId: "s1", roleId: "r1" }), named("a1", "Kees Kraan")],
      },
    });
    expect(await screen.findByText("2 mensen kunnen, 1 plek open.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Hoe werkt dit" })).toBeTruthy();
    const overview = document.querySelector("[data-overview]") as HTMLElement;
    expect(within(overview).getByText("Kunnen, wachten op jouw keuze")).toBeTruthy();
    expect(within(overview).queryByText("Alle plekken zijn bezet.")).toBeNull();
  });

  it("a lapsed yes says Vervallen op, without a box, next to a yes that stands", async () => {
    open(oneOpen(), undefined, undefined, {
      project_provisional: {
        manager: true,
        answers: [yes("y1", "Sven Rigging", { lapsed: true, lapsedOn: "2099-05-21" }), yes("y2", "Anna Licht")],
      },
    });
    await openDays();
    const list = await can();
    const sven = list.querySelector("[data-can-entry='y1']") as HTMLElement;
    expect(within(sven).getByText("Vervallen op 21-05-2099")).toBeTruthy();
    expect(within(sven).queryByRole("checkbox")).toBeNull();
  });

  it("with only lapsed answers there is no Kan", async () => {
    open(oneOpen(), undefined, undefined, {
      project_provisional: { manager: true, answers: [yes("y1", "Sven Rigging", { lapsed: true, lapsedOn: "2099-05-21" })] },
    });
    await openDays();
    await waitFor(() => expect(document.querySelector("[data-open-place]")).toBeTruthy());
    expect(document.querySelector("[data-can]")).toBeNull();
  });

  it("the project lead sees Kan without terms and without boxes", async () => {
    open(oneOpen(), undefined, undefined, {
      project_provisional: { manager: false, answers: [yes("y1", "Sven Rigging", { terms: null })] },
    });
    await openDays();
    const list = await can();
    expect(within(list).getByText("Wacht op akkoord van de planner")).toBeTruthy();
    expect(list.querySelector("[data-terms-source]")).toBeNull();
    expect(within(list).queryByRole("checkbox")).toBeNull();
    expect(within(list).queryByRole("button")).toBeNull();
  });

  it("from ten people Kan folds in with Toon alle", async () => {
    const many = Array.from({ length: 12 }, (_, i) => yes(`y${i}`, `Persoon ${i}`));
    const { user } = open(plan([shift("s1", "2099-06-10", "Opbouw", [], 3)]), undefined, undefined, {
      project_provisional: { manager: true, answers: many },
    });
    await openDays();
    const list = await can();
    expect(list.querySelectorAll("[data-can-entry]")).toHaveLength(10);
    await user.click(within(list).getByRole("button", { name: "Toon alle 12" }));
    expect(list.querySelectorAll("[data-can-entry]")).toHaveLength(12);
  });
});

describe("J2 Inplannen, a proposed replacement and waiting on a signature (R.4, 3.139)", () => {
  const offered = (extra: Record<string, unknown> = {}) => ({
    id: "rp1",
    bookingId: "b1",
    proposerName: "Sven Rigging",
    name: "Vera Vervanger",
    email: "vera@test.nl",
    connectionId: null,
    createdAt: "2099-06-01T10:00:00Z",
    shifts: [{ shiftId: "s1", roleId: "r1", assignmentId: "a1" }],
    ...extra,
  });
  const signedOff = person("a1", { kind: "booking", state: "signed_off", bookingId: "b1", memberId: null, name: "Sven Rigging" });

  it("stands in Wat op je wacht and on the open place, with in je netwerk when the company knows that person", async () => {
    functions(() => ({ ok: true, data: {} }));
    open(plan([shift("s1", "2099-06-10", "Opbouw", [signedOff], 1)]), undefined, candidates, {
      project_replacement_proposals: [offered({ connectionId: "c9" })],
    });
    expect(await screen.findByText("Sven Rigging draagt Vera Vervanger voor op 1 shift")).toBeTruthy();
    await openDays();
    const place = await waitFor(() => {
      const el = document.querySelector("[data-open-proposal='rp1']");
      expect(el).toBeTruthy();
      return el!;
    });
    expect(place.textContent).toBe("Sven Rigging draagt Vera Vervanger voor · in je netwerk");
  });

  it("Uitnodigen takes it and opens Persoon inhuren; Dit keer niet tells him; a lapsed one says so", async () => {
    let answer: unknown = { ok: true, data: { result: "taken", connectionId: null, email: "vera@test.nl", name: "Vera Vervanger", projectId: "p1", shifts: [{ shiftId: "s1", roleId: "r1" }], mailed: 0 } };
    const calls = functions((name) => (name === "decide-replacement" ? answer : { ok: true, data: {} }));
    const { user } = open(plan([shift("s1", "2099-06-10", "Opbouw", [signedOff], 1)]), undefined, candidates, {
      project_replacement_proposals: [offered()],
    });
    await user.click(await screen.findByRole("button", { name: "Uitnodigen" }));
    await waitFor(() => expect(calls.at(-1)).toEqual({ name: "decide-replacement", body: { proposalId: "rp1", decision: "take" } }));
    expect(await screen.findByRole("dialog", { name: "Persoon inhuren" })).toBeTruthy();
    await user.keyboard("{Escape}");

    answer = { ok: true, data: { result: "declined", mailed: 1 } };
    await user.click(screen.getByRole("button", { name: "Dit keer niet" }));
    expect(await screen.findByText("Sven Rigging hoort dat je zelf een vervanger kiest.")).toBeTruthy();
    expect(calls.at(-1)).toEqual({ name: "decide-replacement", body: { proposalId: "rp1", decision: "decline" } });

    answer = { ok: false, error: { code: "conflict", reason: "lapsed" } };
    await user.click(screen.getByRole("button", { name: "Uitnodigen" }));
    expect(await screen.findByText("De shifts van dit voorstel zijn begonnen.")).toBeTruthy();
  });

  it("a zzp'er on a place says whether he waits on his dossier or on a signature", async () => {
    functions(() => ({ ok: true, data: {} }));
    open(plan([shift("s1", "2099-06-10", "Opbouw", [
      person("a1", { kind: "booking", state: "accepted", bookingId: "b1", memberId: null, name: "Sven Rigging", waiting: "signature", waitingDossier: true }),
      person("a2", { kind: "booking", state: "accepted", bookingId: "b2", memberId: null, name: "Rik Licht", waitingDossier: true }),
    ])]));
    await openDays();
    await waitFor(() => expect(document.querySelector("[data-waiting-dossier='signature']")?.textContent).toBe("Wacht op handtekening"));
    expect(document.querySelector("[data-waiting-dossier='dossier']")?.textContent).toBe("Wacht op dossier");
  });
});
