// J2 Inhuur (P.9, ARCHITECTUUR 3.100), inside the shell of the app, with a pretend Supabase and pretend functions.
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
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
  filterCandidates,
  placeBreakdown,
  waitingNoAnswer,
  waitingOnTimes,
  waitingSignedOff,
} from "~/modules/projects/team";
import { fakeSupabase, membership } from "~/test/fakeSupabase";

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
      return new Response(JSON.stringify(await answer(name, body)));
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

  it("knows who has not answered new times", () => {
    expect(
      waitingOnTimes(p, new Date("2099-01-01")).map((w) => w.person.id),
    ).toEqual(["a2"]);
    expect(waitingOnTimes(p, new Date("2099-12-01"))).toEqual([]);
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

describe("D.7b Overzicht in Dossiers", () => {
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

});

describe("J2 Inhuur, the tab", () => {

  it("without roles or without days says what comes first", async () => {
    open(plan([]), []);
    expect(
      await screen.findByText("Eerst de rollen: welke mensen heb je nodig?"),
    ).toBeTruthy();
  });

  it("Herinner for new times without an answer; Planning bevestigen in the bar", async () => {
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
    // Planning bevestigen stands in the bar under the places (O.50), as in the proef.
    expect(within(document.querySelector("[data-board-bar]") as HTMLElement).getByRole("button", { name: "Iedereen vastleggen" })).toBeTruthy();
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
    expect(within(list).getByText("Kan op 1 van 1")).toBeTruthy();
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
    expect(await screen.findByRole("heading", { name: "Mensen of plekken vragen" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Annuleren" }));
    expect(screen.queryByRole("heading", { name: "Mensen of plekken vragen" })).toBeNull();
    // Back to who you asked, from the top of the asking.
    await user.click(screen.getByRole("button", { name: /Mensen of plekken vragen/ }));
    await user.click(await screen.findByRole("button", { name: "Terug naar wie je vroeg" }));
    expect(screen.queryByRole("heading", { name: "Mensen of plekken vragen" })).toBeNull();
    expect(screen.getByRole("region", { name: "Wie je vroeg" })).toBeTruthy();
  });

  it("a party whose request was withdrawn is no longer in Wie je vroeg", async () => {
    const party = (name: string, requestId: string, state: string) => ({
      supplierConnectionId: `sc-${requestId}`, name, requestId, state, filled: 0, total: state === "closed" ? 0 : 1,
      unavailable: 0, remindable: false, counts: [], names: [], preferred: [],
    });
    open(
      plan([shift("s1", "2099-06-10", "Opbouw")]),
      undefined,
      undefined,
      {
        project_asks: { inquiries: [askRow({ suppliers: [party("Dijkman Crew", "cr1", "new"), party("Crew Oost", "cr2", "closed")] })] },
        ask_network: { workers: [], suppliers: [] },
      },
      "/projecten/p1/uitvragen",
    );
    const list = await screen.findByRole("region", { name: "Wie je vroeg" });
    expect(within(list).getByText("Dijkman Crew")).toBeTruthy();
    expect(within(list).queryByText("Crew Oost")).toBeNull();
  });

  it("Uitvragen without an inquiry starts in the asking, with what is open per role and the bar (O.49b)", async () => {
    open(plan([shift("s1", "2099-06-10", "Opbouw")]), undefined, undefined, { project_asks: { inquiries: [] }, ask_network: { workers: [], suppliers: [] } }, "/projecten/p1/uitvragen");
    expect(await screen.findByRole("heading", { name: "Mensen of plekken vragen" })).toBeTruthy();
    expect(within(screen.getByRole("region", { name: "Nog open" })).getByText(/2 plekken zonder vraag/)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Versturen" })).toBeDisabled();
    expect(screen.queryByRole("button", { name: "Annuleren" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Terug naar wie je vroeg" })).toBeNull();
  });

  it("?uitvraag=nieuw, also on the old address /team, opens the asking in Uitvragen", async () => {
    open(plan([shift("s1", "2099-06-10", "Opbouw")]), undefined, undefined, { project_asks: { inquiries: [] }, ask_network: { workers: [], suppliers: [] } }, "/projecten/p1/team?uitvraag=nieuw");
    expect(await screen.findByRole("heading", { name: "Mensen of plekken vragen" })).toBeTruthy();
  });
});

describe("J2 Inplannen, a proposed replacement and a signature still to come (R.4, O.51)", () => {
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

  it("stands in Wat op je wacht", async () => {
    functions(() => ({ ok: true, data: {} }));
    open(plan([shift("s1", "2099-06-10", "Opbouw", [signedOff], 1)]), undefined, candidates, {
      project_replacement_proposals: [offered({ connectionId: "c9" })],
    });
    expect(await screen.findByText("Sven Rigging draagt Vera Vervanger voor op 1 shift")).toBeTruthy();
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

});

describe("O.50 Inplannen, the board", () => {
  const terms = { source: "own", values: { rate_cents: 4000, rate_unit: "hour" }, note: null };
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
    terms,
    ...extra,
  });
  const named = (id: string, name: string) => ({
    kind: "crew",
    assignmentId: id,
    slotId: `sl-${id}`,
    requestId: "q1",
    shiftId: "s1",
    roleId: "r1",
    name,
    supplierName: "Dijkman Crew",
    answeredAt: "2099-05-03T10:00:00Z",
    lapsed: false,
    missing: null,
  });
  const provisional = (answers: unknown[]) => ({ project_provisional: { manager: true, answers } });
  const place = async (shiftId: string) =>
    waitFor(() => {
      const el = document.querySelector(`[data-board-place='${shiftId}|r1']`) as HTMLElement | null;
      expect(el).toBeTruthy();
      return el!;
    });

  it("counts filled, vast and voorlopig, shows who stands and the open places, never a price", async () => {
    open(
      plan([
        shift("s1", "2099-06-10", "Opbouw", [person("a1", { confirmedAt: "2099-06-01T10:00:00Z" }), person("a2", { memberId: "m2", name: "Bram Akkers" })], 3),
      ]),
    );
    const row = await place("s1");
    expect(within(row).getByText("Eva de Vries")).toBeTruthy();
    expect(row.querySelectorAll("[data-board-slot='firm']")).toHaveLength(1);
    expect(row.querySelectorAll("[data-board-slot='tentative']")).toHaveLength(1);
    expect(within(row).getAllByRole("button", { name: /^Open plek, .* Opbouw/ })).toHaveLength(1);
    expect(document.querySelector("[data-board-tally]")?.textContent).toBe("2 gevuld · 1 vast · 1 voorlopig");
    expect(within(document.querySelector("[data-board-bar]") as HTMLElement).getByText(/2 van 3 gevuld/)).toBeTruthy();
    expect(document.body.textContent).not.toMatch(/€/);
  });

  it("?shift= from the Planbord scrolls to that place", async () => {
    const scrolled = vi.fn();
    Element.prototype.scrollIntoView = scrolled;
    open(plan([shift("s1", "2099-06-10", "Opbouw"), shift("s2", "2099-06-11", "Show")]), undefined, undefined, {}, "/projecten/p1/team?shift=s2");
    await place("s2");
    await waitFor(() => expect(scrolled).toHaveBeenCalled());
    expect(scrolled.mock.contexts.at(-1)).toBe(document.querySelector("[data-board-place='s2|r1']"));
  });

  it("an open place lists who said yes on that shift and your own people; a yes goes through assign-inquiry, a name of a supplier through choose-crew-name", async () => {
    const calls = functions(() => ({ ok: true, data: { result: "accepted", assigned: 1 } }));
    const { user } = open(plan([shift("s1", "2099-06-10", "Opbouw", [], 2), shift("s2", "2099-06-11", "Show", [], 1)]), undefined, candidates, provisional([
      yes("y1", "Sven Rigging"),
      named("a1", "Kees Kraan"),
      yes("y3", "Anna Licht", { shiftId: "s2" }),
    ]));
    const row = await place("s1");
    await user.click(within(row).getAllByRole("button", { name: /^Open plek, .* Opbouw/ })[0]!);
    const menu = await screen.findByRole("menu");
    expect(within(menu).getByText("Sven Rigging")).toBeTruthy();
    expect(within(menu).getByText("via Dijkman Crew")).toBeTruthy();
    // Anna said yes on Show only: she is not to choose on Opbouw.
    expect(within(menu).queryByText("Anna Licht")).toBeNull();
    expect(within(menu).getByText("Bram Akkers")).toBeTruthy();
    await user.click(within(menu).getByRole("menuitem", { name: /Sven Rigging/ }));
    await waitFor(() =>
      expect(calls.find((c) => c.name === "assign-inquiry")?.body).toEqual({ recipientId: "rc-y1", projectId: "p1", responseIds: ["y1"], action: "assign" }),
    );
    expect(await screen.findByText("Sven Rigging staat voorlopig op deze plek.")).toBeTruthy();
    await user.click(within(row).getAllByRole("button", { name: /^Open plek, .* Opbouw/ })[0]!);
    await user.click(within(await screen.findByRole("menu")).getByRole("menuitem", { name: /Kees Kraan/ }));
    await waitFor(() => expect(calls.find((c) => c.name === "choose-crew-name")?.body).toEqual({ assignmentId: "a1" }));
  });

  it("one of your own people goes on any shift through plan-member, without a yes", async () => {
    const calls = functions(() => ({ ok: true, data: { planned: 1 } }));
    const { user } = open(plan([shift("s1", "2099-06-10", "Opbouw", [], 1)]), undefined, candidates);
    const row = await place("s1");
    await user.click(within(row).getByRole("button", { name: /^Open plek, .* Opbouw/ }));
    const menu = await screen.findByRole("menu");
    expect(within(menu).getByText("Niemand anders zei ja op deze shift.")).toBeTruthy();
    await user.click(within(menu).getByRole("menuitem", { name: /Bram Akkers/ }));
    await waitFor(() =>
      expect(calls.find((c) => c.name === "plan-member")?.body).toEqual({ memberId: "m2", slots: [{ shiftId: "s1", roleId: "r1" }] }),
    );
  });

  it("the name stands on the place at once, while the save is still busy", async () => {
    let release = () => {};
    const held = new Promise<void>((done) => (release = done));
    functions(async () => {
      await held;
      return { ok: true, data: { planned: 1 } };
    });
    const { user } = open(plan([shift("s1", "2099-06-10", "Opbouw", [], 1)]), undefined, candidates);
    const row = await place("s1");
    await user.click(within(row).getByRole("button", { name: /^Open plek, .* Opbouw/ }));
    await user.click(within(await screen.findByRole("menu")).getByRole("menuitem", { name: /Bram Akkers/ }));
    const busy = await waitFor(() => {
      const el = row.querySelector("[data-board-slot='pending']");
      expect(el).toBeTruthy();
      return el!;
    });
    expect(busy.textContent).toMatch(/Bram Akkers/);
    // The open place it took is gone while it saves.
    expect(within(row).queryByRole("button", { name: /^Open plek, .* Opbouw/ })).toBeNull();
    release();
    await waitFor(() => expect(row.querySelector("[data-board-slot='pending']")).toBeNull());
  });
  it("someone dragged from a place back to Wie kan goes off it; only your own people go to another place", async () => {
    let answerClear = () => {};
    const held = new Promise<void>((done) => (answerClear = done));
    const calls = functions(async (name) => {
      if (name === "clear-assignment") await held;
      return { ok: true, data: {} };
    });
    const sven = (id: string) => person(id, { kind: "booking", state: "provisional", bookingId: "b1", memberId: null, name: "Sven Rigging" });
    open(plan([shift("s1", "2099-06-10", "Opbouw", [sven("a1")], 1), shift("s2", "2099-06-11", "Show", [sven("a2")], 2)]));
    const chip = within(await place("s1")).getByRole("button", { name: /Sven Rigging/ });
    const whoCan = document.querySelector("[data-board-whocan]") as HTMLElement;
    const dataTransfer = { setData: () => {}, effectAllowed: "", dropEffect: "" };
    // Onto another place: not for a zzp'er.
    fireEvent.dragStart(chip, { dataTransfer });
    expect(await screen.findByText("Laat los om Sven Rigging van de plek te halen")).toBeTruthy();
    const open2 = within(await place("s2")).getAllByRole("button", { name: /^Open plek/ })[0]!;
    fireEvent.drop(open2, { dataTransfer });
    expect(await screen.findByText(/Alleen eigen mensen sleep je naar een andere plek/)).toBeTruthy();
    expect(calls.find((c) => c.name === "plan-member")).toBeUndefined();
    // Back to Wie kan: off this place.
    fireEvent.dragStart(chip, { dataTransfer });
    fireEvent.dragOver(whoCan, { dataTransfer });
    expect(whoCan.dataset.dropOff).toBe("over");
    fireEvent.drop(whoCan, { dataTransfer });
    // Off the place at once, before the server answers.
    expect(within(await place("s1")).queryByRole("button", { name: /Sven Rigging/ })).toBeNull();
    answerClear();
    await waitFor(() => expect(calls.find((c) => c.name === "clear-assignment")?.body).toEqual({ assignmentIds: ["a1"], tell: false }));
    expect(document.querySelector("[data-board-whocan]")?.getAttribute("data-drop-off")).toBeNull();
  });

  it("Afmelden voor al zijn shifts is one call with all his places; when they are all his job has left, cancelling opens", async () => {
    let answer: { ok: boolean; data?: unknown; error?: unknown } = { ok: false, error: { code: "conflict", reason: "last_shift" } };
    const calls = functions((name) => (name === "clear-assignment" ? answer : { ok: true, data: {} }));
    const sven = (id: string) => person(id, { kind: "booking", state: "accepted", bookingId: "b1", memberId: null, name: "Sven Rigging", confirmedAt: "2099-01-01T00:00:00Z" });
    const { user } = open(plan([shift("s1", "2099-06-10", "Opbouw", [sven("a1")], 1), shift("s2", "2099-06-11", "Show", [sven("a2")], 1)]));
    const signOffAll = async () => {
      await user.click(within(await place("s1")).getByRole("button", { name: /Sven Rigging/ }));
      await user.click(await screen.findByRole("menuitem", { name: "Afmelden voor al zijn shifts (2)" }));
      const dialog = await screen.findByRole("dialog", { name: "Sven Rigging afmelden" });
      await user.click(within(dialog).getByRole("button", { name: "Afmelden" }));
    };
    await signOffAll();
    expect(calls.filter((c) => c.name === "clear-assignment").map((c) => c.body)).toEqual([{ assignmentIds: ["a1", "a2"] }]);
    expect(await screen.findByText(/Afmelden is de klus annuleren/)).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Annuleren" }));
    answer = { ok: true, data: { cleared: 2, mailed: 1 } };
    await signOffAll();
    expect(await screen.findByText("Sven Rigging is afgemeld voor 2 shifts en krijgt bericht.")).toBeTruthy();
  });

  it("Vast maken on a person goes through confirm-planning with only his places; on all his shifts when he has more", async () => {
    const calls = functions(() => ({ ok: true, data: { confirmed: 2 } }));
    const sven = (id: string) => person(id, { kind: "booking", state: "provisional", bookingId: "b1", memberId: null, name: "Sven Rigging" });
    const { user } = open(plan([shift("s1", "2099-06-10", "Opbouw", [sven("a1")], 1), shift("s2", "2099-06-11", "Show", [sven("a2")], 1)]));
    const row = await place("s1");
    await user.click(within(row).getByRole("button", { name: /Sven Rigging/ }));
    const menu = await screen.findByRole("menu");
    await user.click(within(menu).getByRole("menuitem", { name: "Vast maken op al zijn shifts (2)" }));
    await waitFor(() => expect(calls.find((c) => c.name === "confirm-planning")?.body).toEqual({ projectId: "p1", assignmentIds: ["a1", "a2"] }));
    expect(await screen.findByText("Sven Rigging staat vast op 2 shifts en krijgt bericht.")).toBeTruthy();
  });

  it("crew from one supplier with one name gets Vast maken and Afmelden op al zijn shifts, like a zzp'er; Rol op deze shift is only for your own people", async () => {
    const calls = functions(() => ({ ok: true, data: { confirmed: 2 } }));
    const kees = (id: string) => person(id, { kind: "crew", state: "crew", memberId: null, name: "Kees Kraan" });
    const twoRoles = (s: ReturnType<typeof shift>) => ({ ...s, needs: [...s.needs, { roleId: "r2", count: 1, inquired: 0 }] });
    const slots = ["x1", "x2"].map((id, i) => ({ assignmentId: id, slotId: `sl-${id}`, requestId: "q1", shiftId: `s${i + 1}`, roleId: "r1", state: "crew", name: "Kees Kraan" }));
    const { user } = open(
      plan([twoRoles(shift("s1", "2099-06-10", "Opbouw", [kees("x1")], 1)), twoRoles(shift("s2", "2099-06-11", "Show", [kees("x2")], 1))]),
      [roleRow("r1", "Stagehand"), roleRow("r2", "Rigger")],
      undefined,
      { crew_request_names: { requests: [{ id: "q1", supplierConnectionId: "sc1", supplierName: "Dijkman Crew", state: "answered" }], slots } },
    );
    await user.click(within(await place("s1")).getByRole("button", { name: /Kees Kraan/ }));
    const menu = await screen.findByRole("menu");
    expect(within(menu).getByRole("menuitem", { name: "Afmelden voor al zijn shifts (2)" })).toBeTruthy();
    expect(within(menu).queryByRole("menuitem", { name: "Rol op deze shift" })).toBeNull();
    await user.click(within(menu).getByRole("menuitem", { name: "Vast maken op al zijn shifts (2)" }));
    await waitFor(() => expect(calls.find((c) => c.name === "confirm-planning")?.body).toEqual({ projectId: "p1", assignmentIds: ["x1", "x2"] }));
  });

  it("Wie kan keeps who stands on a place, with a block per shift he said yes to: filled where he stands, open where not; Laten weten skips his placed yes", async () => {
    const sven = person("a1", { kind: "booking", state: "provisional", bookingId: "b1", memberId: null, name: "Sven Rigging" });
    open(plan([shift("s1", "2099-06-10", "Opbouw", [sven], 1), shift("s2", "2099-06-11", "Show", [], 1)]), undefined, undefined, provisional([
      yes("y1", "Sven Rigging", { placed: true, connectionId: "c1" }),
      yes("y2", "Sven Rigging", { connectionId: "c1", shiftId: "s2", startsAt: "2099-06-11T08:00:00Z", endsAt: "2099-06-11T12:00:00Z" }),
    ]));
    const whoCan = await waitFor(() => {
      const el = document.querySelector("[data-board-whocan]") as HTMLElement | null;
      expect(el && within(el).queryByText("Sven Rigging")).toBeTruthy();
      return el!;
    });
    expect(within(whoCan).getByText("Op 1 shift")).toBeTruthy();
    const days = [...whoCan.querySelectorAll("[data-board-yesdays] li")];
    expect(days.map((d) => d.getAttribute("aria-label"))).toEqual(["wo 10 jun, staat erop", "do 11 jun, nog niet ingepland"]);
    expect(days.map((d) => d.hasAttribute("data-on"))).toEqual([true, false]);
    expect(within(whoCan).getByText("do 11 jun: 10:00 tot 14:00")).toBeTruthy();
  });

  it("one of your own people on a place as zzp'er counts by who he is, not by a namesake; Nog mensen nodig shows when nobody who said yes can fill an open place", async () => {
    const asZzp = person("a1", { kind: "booking", state: "provisional", bookingId: "b1", memberId: null, name: "Bram Akkers", profileId: "z9" });
    open(plan([shift("s1", "2099-06-10", "Opbouw", [asZzp], 1), shift("s2", "2099-06-11", "Show", [], 1)]), undefined, candidates, provisional([
      yes("y1", "Bram Akkers", { placed: true }),
    ]));
    const whoCan = await waitFor(() => {
      const el = document.querySelector("[data-board-whocan]") as HTMLElement | null;
      expect(el && within(el).queryByText("Eigen mensen")).toBeTruthy();
      return el!;
    });
    // The zzp'er Bram Akkers is not your Bram Akkers (e2): your own stands nowhere.
    const own = [...whoCan.querySelectorAll("[data-board-cand]")].find((r) => r.textContent?.includes("Bram Akkers") && !r.querySelector("[data-board-yesdays]"));
    expect(own?.textContent).toContain("Nog nergens");
    expect(await screen.findByText("Nog mensen nodig? Vraag ze uit bij Uitvragen.")).toBeTruthy();
  });

  it("who asks other terms is not to choose; Antwoorden goes to his row in Uitvragen (0120)", async () => {
    const { user } = open(plan([shift("s1", "2099-06-10", "Opbouw", [], 1)]), undefined, undefined, provisional([
      yes("y1", "Sven Rigging"),
      yes("y2", "Anna Licht", { asksTerms: true, recipientId: "rc2" }),
    ]));
    const asking = await waitFor(() => {
      const el = document.querySelector("[data-board-asking]") as HTMLElement | null;
      expect(el).toBeTruthy();
      return el!;
    });
    expect(asking.textContent).toContain("vraagt andere voorwaarden");
    expect(within(asking).getByRole("link", { name: "Antwoorden" })).toHaveAttribute("href", "/projecten/p1/uitvragen?persoon=rc2");
    await user.click(within(await place("s1")).getByRole("button", { name: /^Open plek, .* Opbouw/ }));
    const menu = await screen.findByRole("menu");
    expect(within(menu).queryByText("Anna Licht")).toBeNull();
    expect(within(menu).getByText("Sven Rigging")).toBeTruthy();
  });

  it("a lapsed yes is not in Wie kan and not to choose", async () => {
    const { user } = open(plan([shift("s1", "2099-06-10", "Opbouw", [], 1)]), undefined, undefined, provisional([
      yes("y1", "Sven Rigging", { lapsed: true, lapsedOn: "2099-05-20" }),
    ]));
    await user.click(within(await place("s1")).getByRole("button", { name: /^Open plek, .* Opbouw/ }));
    expect(within(await screen.findByRole("menu")).queryByText("Sven Rigging")).toBeNull();
    expect(within(document.querySelector("[data-board-whocan]") as HTMLElement).queryByText("Sven Rigging")).toBeNull();
  });

  it("a full shift keeps who can with Laten weten in Wat op je wacht", async () => {
    open(plan([shift("s1", "2099-06-10", "Opbouw", [person("p9")], 1)]), undefined, undefined, provisional([yes("y1", "Sven Rigging"), named("a1", "Kees Kraan")]));
    const waiting = await screen.findByRole("region", { name: "Wat op je wacht" });
    expect(await within(waiting).findByText(/2 mensen wachten op bericht/)).toBeTruthy();
  });

  it("who stands on the full shift, by this yes or another role, waits on no Laten weten (0136)", async () => {
    const sven = person("a1", { kind: "booking", state: "provisional", bookingId: "b1", memberId: null, name: "Sven Rigging" });
    const full = { ...shift("s1", "2099-06-10", "Opbouw", [sven, person("p9", { roleId: "r2" })], 1), needs: [{ roleId: "r1", count: 1, inquired: 0 }, { roleId: "r2", count: 1, inquired: 0 }] };
    open(plan([full]), [roleRow("r1", "Stagehand"), roleRow("r2", "Rigger")], undefined, provisional([
      yes("y1", "Sven Rigging", { placed: true, connectionId: "c1" }),
      yes("y2", "Sven Rigging", { connectionId: "c1", roleId: "r2" }),
      yes("y3", "Anna Licht", { roleId: "r2" }),
    ]));
    const waiting = await screen.findByRole("region", { name: "Wat op je wacht" });
    // Only Anna waits: Sven stands on it, also for his yes on the other role.
    expect(await within(waiting).findByText(/1 persoon wacht op bericht/)).toBeTruthy();
  });

  it("one of your own people on a place as zzp'er counts as standing on that shift, by who he is", async () => {
    const asZzp = person("a1", { kind: "booking", state: "provisional", bookingId: "b1", memberId: null, name: "B. Akkers", profileId: "e2" });
    open(plan([shift("s1", "2099-06-10", "Opbouw", [asZzp], 2)]), undefined, candidates);
    const whoCan = await waitFor(() => {
      const el = document.querySelector("[data-board-whocan]") as HTMLElement | null;
      expect(el && within(el).queryByText("Bram Akkers")).toBeTruthy();
      return el!;
    });
    const own = [...whoCan.querySelectorAll("[data-board-cand]")].find((r) => r.textContent?.includes("Bram Akkers"));
    expect(own?.textContent).toContain("Op 1 shift");
  });
});
