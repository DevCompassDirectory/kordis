// The inquiry per shift at the company (P.11, E13 10, E14 11, E15 10): Uitvraag maken asks the project first, the
// panel Uitvraag in Uitvragen with the chosen places as lines, the panel Bekijk antwoorden with Toewijzen per person
// and project, and /uitvragen/:id that leads to Uitvragen. With a pretend Supabase and pretend functions. That the
// database takes one job per person and project and one agreement per project is N562 and on.
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import AppLayout from "~/app/AppLayout";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import { AnswersPanel, InquiryPanel } from "~/modules/inquiries";
import { chosenProjectPath } from "~/modules/inquiries/components/ChooseProject";
import InquiryEditPage from "~/modules/inquiries/pages/InquiryEditPage";
import InquiryPage from "~/modules/inquiries/pages/InquiryPage";
import { fakeSupabase, membership } from "~/test/fakeSupabase";

const shiftOn = (id: string, day: string, name: string, open = 2) => ({
  id,
  name,
  startsAt: `${day}T06:00:00Z`,
  endsAt: `${day}T15:00:00Z`,
  needs: [
    {
      roleId: "r1",
      roleName: "Rigger",
      needed: open + 1,
      filled: 1,
      open,
      inquired: 0,
    },
  ],
});

const shiftContext = {
  orgId: "a",
  feedbackDays: 5,
  canHire: true,
  project: {
    id: "p1",
    name: "Festival Noord",
    startsOn: "2099-06-10",
    endsOn: "2099-06-11",
    roles: [{ id: "r1", name: "Rigger" }],
    days: [
      { day: "2099-06-10", shifts: [shiftOn("s1", "2099-06-10", "Opbouw")] },
      { day: "2099-06-11", shifts: [] },
    ],
  },
  others: [
    {
      id: "p2",
      name: "Stadsfeest",
      startsOn: "2099-07-01",
      endsOn: "2099-07-01",
      roles: [{ id: "r1", name: "Rigger" }],
      days: [
        { day: "2099-07-01", shifts: [shiftOn("s9", "2099-07-01", "Show", 1)] },
      ],
    },
  ],
  people: [
    {
      connectionId: "c1",
      profileId: "z1",
      name: "Sven",
      orgName: null,
      hasAgreement: true,
      groups: [],
      projects: [],
    },
  ],
  groups: [],
};

const line = (
  id: string,
  shiftId: string,
  day: string,
  extra: Record<string, unknown> = {},
) => ({
  id,
  projectId: "p1",
  projectName: "Festival Noord",
  roleId: "r1",
  roleName: "Rigger",
  startsOn: day,
  endsOn: day,
  places: 2,
  countryCode: "NL",
  place: null,
  projectStartsOn: "2099-06-10",
  shiftId,
  shiftName: "Opbouw",
  startsAt: `${day}T06:00:00Z`,
  endsAt: `${day}T15:00:00Z`,
  slotCount: 2,
  removedAt: null,
  assigned: 0,
  open: 2,
  ...extra,
});
const answer = (
  id: string,
  itemId: string,
  extra: Record<string, unknown> = {},
) => ({
  id,
  itemId,
  answer: "yes",
  note: null,
  respondedAt: "2099-02-28T10:00:00Z",
  changedAt: null,
  validUntil: "2099-12-30",
  outcome: null,
  decidedAt: null,
  alsoProject: null,
  ...extra,
});
const person = (
  recipientId: string,
  name: string,
  answers: unknown[],
  extra: Record<string, unknown> = {},
) => ({
  recipientId,
  connectionId: `c-${recipientId}`,
  name,
  orgName: null,
  viewedAt: "2099-02-28T09:00:00Z",
  respondedAt: "2099-02-28T10:00:00Z",
  remindedAt: null,
  hasAgreement: true,
  skipped: false,
  bookingId: null,
  bookingState: null,
  terms: {
    agreementId: "sa1",
    agreementName: "Rigging 2099",
    proposedTerms: null,
    termsNote: null,
    note: null,
  },
  answers,
  ...extra,
});
const answers = {
  id: "inq1",
  title: "Zomer",
  message: null,
  state: "sent",
  sentAt: "2099-02-27T10:00:00Z",
  closedAt: null,
  feedbackBy: "2099-12-30",
  perShift: true,
  projectId: "p1",
  createdBy: "Petra",
  projects: [
    {
      id: "p1",
      name: "Festival Noord",
      startsOn: "2099-06-10",
      total: 4,
      assigned: 0,
    },
    {
      id: "p2",
      name: "Stadsfeest",
      startsOn: "2099-07-01",
      total: 1,
      assigned: 0,
    },
  ],
  lines: [line("it1", "s1", "2099-06-10"), line("it2", "s2", "2099-06-11")],
  people: [
    person("rc1", "Sven", [
      answer("a1", "it1"),
      answer("a2", "it2", { alsoProject: "Stadsfeest" }),
    ]),
    person(
      "rc2",
      "Anna",
      [answer("a3", "it1", { respondedAt: "2099-02-28T11:00:00Z" })],
      {
        hasAgreement: false,
        terms: {
          agreementId: null,
          agreementName: null,
          proposedTerms: null,
          termsNote: null,
          note: null,
        },
      },
    ),
    person("rc3", "Kees", [], {
      respondedAt: null,
      viewedAt: null,
      terms: null,
    }),
  ],
};

function functions(
  answerOf: (name: string, body: Record<string, unknown>) => unknown,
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
      return new Response(JSON.stringify(answerOf(name, body)));
    }),
  );
  return calls;
}

function NewPanel({ inquiryId = null }: { inquiryId?: string | null }) {
  const [done, setDone] = useState<string | null>(null);
  return (
    <>
      <output data-done={done ?? ""} />
      <InquiryPanel
        open
        projectId="p1"
        slots={
          inquiryId
            ? []
            : [
                { shiftId: "s1", roleId: "r1" },
                { shiftId: "s1", roleId: "r1" },
              ]
        }
        inquiryId={inquiryId}
        connections={["c1"]}
        onClose={() => undefined}
        onSaved={setDone}
        onSent={setDone}
      />
    </>
  );
}

function open(
  path: string,
  {
    rpc = {} as Record<string, unknown>,
    tables = {} as Record<string, Array<Record<string, unknown>>>,
  } = {},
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
      ...tables,
    },
    rpc: { admin_step: "none", ...rpc },
  });
  const router = createMemoryRouter(
    [
      {
        Component: AppLayout,
        children: [
          { path: "/uitvragen/nieuw", Component: InquiryEditPage },
          { path: "/uitvragen/:id/bewerken", Component: InquiryEditPage },
          { path: "/uitvragen/:id", Component: InquiryPage },
          { path: "/proef/nieuw", Component: () => <NewPanel /> },
          {
            path: "/proef/concept",
            Component: () => <NewPanel inquiryId="inq5" />,
          },
          {
            path: "/proef/antwoorden",
            Component: () => (
              <AnswersPanel
                open
                inquiryId="inq1"
                projectId="p1"
                onClose={() => undefined}
                onChanged={() => undefined}
              />
            ),
          },
          { path: "/projecten/:id/uitvragen", Component: () => <p>uitvragen</p> },
          { path: "/projecten/:id/inhuren", Component: () => <p>inhuren</p> },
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

describe("Uitvraag maken vraagt eerst het project (E13 10)", () => {
  it("a project with shifts goes to Uitvragen, one without to E14, and the people go along", () => {
    expect(chosenProjectPath({ id: "p1", hasShifts: true }, ["c1"])).toBe(
      "/projecten/p1/uitvragen?uitvraag=nieuw&verbinding=c1",
    );
    expect(chosenProjectPath({ id: "p2", hasShifts: false })).toBe(
      "/uitvragen/nieuw?project=p2",
    );
  });

  it("/uitvragen/nieuw asks the project, Naar Uitvragen opens the panel in its Uitvragen", async () => {
    const { user, router } = open("/uitvragen/nieuw", {
      tables: {
        projects: [
          {
            id: "p1",
            org_id: "a",
            name: "Festival Noord",
            starts_on: "2099-06-10",
            ends_on: "2099-06-11",
            archived_at: null,
          },
          {
            id: "p2",
            org_id: "a",
            name: "Kantoorfeest",
            starts_on: "2099-08-01",
            ends_on: "2099-08-01",
            archived_at: null,
          },
        ],
        shifts: [{ project_id: "p1", removed_at: null }],
      },
    });
    expect(
      await screen.findByText("Voor welk project is de uitvraag?"),
    ).toBeTruthy();
    await user.selectOptions(
      await screen.findByRole("combobox", { name: "Project" }),
      "Kantoorfeest",
    );
    // The handling stands under the field and in the bar of a phone: the same button twice.
    await user.click(
      screen.getAllByRole("button", { name: "Naar Uitvragen" })[0]!,
    );
    await waitFor(() =>
      expect(router.state.location.search).toBe("?project=p2"),
    );
    await router.navigate("/uitvragen/nieuw");
    await user.selectOptions(
      await screen.findByRole("combobox", { name: "Project" }),
      "Festival Noord",
    );
    // The handling stands under the field and in the bar of a phone: the same button twice.
    await user.click(
      screen.getAllByRole("button", { name: "Naar Uitvragen" })[0]!,
    );
    await waitFor(() =>
      expect(router.state.location.pathname).toBe("/projecten/p1/uitvragen"),
    );
    expect(router.state.location.search).toBe("?uitvraag=nieuw");
  });

  it("without a project that runs it says what comes first", async () => {
    open("/uitvragen/nieuw");
    expect(
      await screen.findByText(/Je hebt geen project met dagen en open plekken/),
    ).toBeTruthy();
  });

  it("a concept per shift opens in Uitvragen of its project", async () => {
    const { router } = open("/uitvragen/inq5/bewerken", {
      rpc: {
        inquiry_draft: {
          id: "inq5",
          title: null,
          message: null,
          feedbackBy: "2099-03-06",
          perShift: true,
          items: [
            {
              roleId: "r1",
              projectId: "p1",
              startsOn: "2099-06-10",
              endsOn: "2099-06-10",
              places: 1,
              shiftId: "s1",
              slotCount: 1,
              day: null,
            },
          ],
          connections: [],
        },
      },
    });
    await waitFor(() =>
      expect(router.state.location.pathname).toBe("/projecten/p1/uitvragen"),
    );
    expect(router.state.location.search).toBe("?uitvraag=inq5");
  });
});

describe("/uitvragen/:id leidt naar Uitvragen (E15 10)", () => {
  it("one project: Uitvragen of that project with the answers", async () => {
    const { router } = open("/uitvragen/inq1", {
      rpc: {
        inquiry_projects: {
          id: "inq1",
          title: "Zomer",
          state: "sent",
          perShift: true,
          projects: [answers.projects[0]],
        },
      },
    });
    await waitFor(() =>
      expect(router.state.location.pathname).toBe("/projecten/p1/uitvragen"),
    );
    expect(router.state.location.search).toBe("?uitvraag=inq1");
  });

  it("more projects: the short list, per project the places and the way to its Uitvragen", async () => {
    open("/uitvragen/inq1", {
      rpc: {
        inquiry_projects: {
          id: "inq1",
          title: "Zomer",
          state: "sent",
          perShift: true,
          projects: answers.projects,
        },
      },
    });
    expect(
      await screen.findByText("Deze uitvraag gaat over 2 projecten"),
    ).toBeTruthy();
    expect(
      screen.getByText(
        "Per project zie je de antwoorden en wijs je toe in Uitvragen.",
      ),
    ).toBeTruthy();
    expect(
      screen
        .getByText("Naar Uitvragen van Stadsfeest")
        .closest("a")!
        .getAttribute("href"),
    ).toBe("/projecten/p2/uitvragen?uitvraag=inq1");
    expect(screen.getAllByText("0 van 4 plekken toegewezen").length).toBe(1);
  });
});

describe("Het paneel Uitvraag in Uitvragen (E14 11)", () => {
  it("the chosen places are one line, a line of another project joins, then saved per shift and sent", async () => {
    const calls = functions(() => ({
      ok: true,
      data: { inquiryId: "inq9", sent: 1, mailed: 1 },
    }));
    const { user, calls: rpc } = open("/proef/nieuw", {
      rpc: {
        inquiry_shift_context: shiftContext,
        save_shift_inquiry_draft: [
          { code: "ok", field: null, inquiry_id: "inq9" },
        ],
      },
    });
    const panel = await screen.findByRole("dialog", { name: "Uitvraag maken" });
    expect(
      await within(panel).findByText(
        "De plekken die je in Uitvragen koos, staan er al.",
      ),
    ).toBeTruthy();
    // One list (27-12): the chosen row is ticked, with its places in the same row.
    // One row per role and shift (27-12): ticked, with its open places in the same row.
    expect(within(panel).getAllByRole("checkbox", { name: /^Rigger/ })[0]).toHaveProperty("checked", true);
    expect(within(panel).getByRole("textbox", { name: "Plekken" })).toHaveProperty("value", "2");
    expect(within(panel).getAllByText(/2 open/).length).toBeGreaterThan(0);
    // Another project: its shifts with an open place.
    await user.click(within(panel).getByText("Stadsfeest"));
    const pickers = panel.querySelectorAll<HTMLElement>("[data-picker]");
    await user.click(within(pickers[pickers.length - 1]!).getAllByRole("checkbox", { name: /^Rigger ·/ })[0]!);
    expect(within(panel).getAllByRole("textbox", { name: "Plekken" })).toHaveLength(2);
    // Nothing of a price, and a recipient never sees a count: that is the database (N570).
    expect(panel.textContent).not.toMatch(/€/);
    await user.type(
      within(panel).getByRole("textbox", { name: /^Titel/ }),
      "Zomer",
    );
    await user.click(
      within(panel).getByRole("button", { name: "Uitvraag versturen" }),
    );
    expect(
      await screen.findByText(
        "De uitvraag is verstuurd naar 1 persoon. De plekken staan in Inplannen op Uitgevraagd.",
      ),
    ).toBeTruthy();
    const saved = rpc.find((c) => c.name === "save_shift_inquiry_draft")!
      .args as Record<string, unknown>;
    expect(saved).toMatchObject({
      p_org: "a",
      p_title: "Zomer",
      p_connections: ["c1"],
      p_items: [
        { shiftId: "s1", roleId: "r1", slotCount: 2 },
        { shiftId: "s9", roleId: "r1", slotCount: 1 },
      ],
    });
    expect(calls.find((c) => c.name === "send-inquiry")!.body).toEqual({
      inquiryId: "inq9",
    });
    expect(document.querySelector("output")!.getAttribute("data-done")).toBe(
      "inq9",
    );
  });

  it("a large project stays short: one row per role and shift over its days, per day when you want; a long network has search (27-12)", async () => {
    const days = ["2099-06-10", "2099-06-11", "2099-06-12"];
    const context = {
      ...shiftContext,
      project: {
        ...shiftContext.project,
        endsOn: "2099-06-12",
        days: days.map((day, i) => ({ day, shifts: [shiftOn(`s${i + 1}`, day, "Opbouw")] })),
      },
      others: [],
      people: [
        { ...shiftContext.people[0]!, connectionId: "c1", name: "Sven" },
        { ...shiftContext.people[0]!, connectionId: "c2", name: "Anna" },
        { ...shiftContext.people[0]!, connectionId: "c3", name: "Bram" },
      ],
    };
    const { user } = open("/proef/concept", {
      rpc: {
        inquiry_shift_context: context,
        inquiry_draft: { id: "inq5", title: null, message: null, feedbackBy: "2099-12-30", perShift: true, items: [], connections: [] },
      },
    });
    const panel = await screen.findByRole("dialog", { name: "Concept bewerken" });
    const row = await within(panel).findByRole("checkbox", { name: /^Rigger · .*3 dagen/ });
    expect(within(panel).getAllByRole("checkbox", { name: /^Rigger ·/ })).toHaveLength(1);
    await user.click(row);
    // All three days with their open places, set together.
    expect(within(panel).getAllByRole("textbox", { name: "Plekken" })).toHaveLength(1);
    await user.click(within(panel).getByRole("button", { name: "Per dag kiezen" }));
    const perDay = within(panel).getAllByRole("checkbox", { name: /nodig, 1 bezet/ });
    expect(perDay).toHaveLength(3);
    await user.click(perDay[1]!);
    expect(within(panel).getByRole("checkbox", { name: /^Rigger ·/ })).toHaveProperty("checked", false);
    expect(within(panel).getAllByRole("textbox", { name: "Plekken" })).toHaveLength(3);
    // Aan wie: search on a name, and Kies deze for what the list shows.
    await user.type(within(panel).getByRole("textbox", { name: "Zoek op naam" }), "an");
    expect(within(panel).queryByRole("checkbox", { name: /Bram/ })).toBeNull();
    await user.click(within(panel).getByRole("button", { name: "Kies deze 1" }));
    expect(within(panel).getByRole("checkbox", { name: /Anna/ })).toHaveProperty("checked", true);
    expect(within(panel).getByText("1 gekozen")).toBeTruthy();
  });

  it("who already stands on this project says so, also before a line is chosen", async () => {
    const people = [{ ...shiftContext.people[0]!, projects: ["p1"] }];
    open("/proef/concept", {
      rpc: {
        inquiry_shift_context: { ...shiftContext, people },
        inquiry_draft: {
          id: "inq5",
          title: "Zomer",
          message: null,
          feedbackBy: "2099-12-30",
          perShift: true,
          items: [],
          connections: [],
        },
      },
    });
    const panel = await screen.findByRole("dialog", {
      name: "Concept bewerken",
    });
    expect(
      await within(panel).findByText(
        /Staat al op Festival Noord\. Die regel gaat niet naar Sven\./,
      ),
    ).toBeTruthy();
    // In the row of a role on a shift the shift does not name the day: the days stand under it.
    const shift = panel.querySelector('[data-group^="shift|"]')!;
    expect(shift.querySelector("[data-shift-day]")!.textContent).not.toMatch(
      /jun/,
    );
  });

  it("without lines it asks a shift or a day; a concept waits at Wat op je wacht", async () => {
    const { user, calls } = open("/proef/concept", {
      rpc: {
        inquiry_shift_context: shiftContext,
        inquiry_draft: {
          id: "inq5",
          title: "Zomer",
          message: null,
          feedbackBy: "2099-12-30",
          perShift: true,
          items: [],
          connections: ["c1"],
        },
        save_shift_inquiry_draft: [
          { code: "ok", field: null, inquiry_id: "inq5" },
        ],
      },
    });
    const panel = await screen.findByRole("dialog", {
      name: "Concept bewerken",
    });
    await user.click(
      await within(panel).findByRole("button", { name: "Uitvraag versturen" }),
    );
    expect(
      await within(panel).findByText(
        "Kies minstens een shift of dag met een open plek.",
      ),
    ).toBeTruthy();
    // A day without shifts can be asked as a day line.
    await user.click(
      within(panel).getAllByRole("checkbox", { name: /^Rigger\s?1 dag/ })[0]!,
    );
    await user.click(
      within(panel).getByRole("button", { name: "Als concept bewaren" }),
    );
    expect(
      await screen.findByText(
        "Het concept is bewaard. Je vindt het in Uitvragen bij Wat op je wacht.",
      ),
    ).toBeTruthy();
    const saved = calls.find((c) => c.name === "save_shift_inquiry_draft")!
      .args as Record<string, unknown>;
    expect(saved).toMatchObject({
      p_inquiry: "inq5",
      p_items: [{ roleId: "r1", day: "2099-06-11", slotCount: 1 }],
    });
  });
});

describe("Het paneel Bekijk antwoorden (E15 10)", () => {
  it("per place who can, the other project with its link, and Toewijzen on a part of his yeses", async () => {
    const calls = functions(() => ({
      ok: true,
      data: {
        result: "accepted",
        bookingIds: ["b1"],
        bookingId: "b1",
        projectId: "p1",
        assigned: 1,
        notThisTime: 1,
      },
    }));
    const { user } = open("/proef/antwoorden", {
      rpc: { project_inquiry_answers: answers },
    });
    const panel = await screen.findByRole("dialog", {
      name: "Antwoorden op de uitvraag",
    });
    expect(
      await within(panel).findByText(
        "Deze uitvraag gaat ook over 1 ander project.",
      ),
    ).toBeTruthy();
    expect(
      within(panel)
        .getByText("Naar Uitvragen van Stadsfeest")
        .closest("a")!
        .getAttribute("href"),
    ).toBe("/projecten/p2/uitvragen?uitvraag=inq1");
    expect(
      within(panel).getAllByText("Zei ook ja op Stadsfeest, op dezelfde tijd")
        .length,
    ).toBeGreaterThan(0);
    // Arrival order, no ranking: Sven, then Anna, then who did not answer.
    const names = [
      ...panel.querySelectorAll("[data-person] > span:first-child"),
    ].map((e) => e.textContent);
    expect(names).toEqual(["Sven", "Anna", "Kees"]);
    expect(
      within(panel).getByText(
        "Nog geen antwoord · Heeft de uitvraag nog niet geopend",
      ),
    ).toBeTruthy();
    const sven = panel.querySelector("[data-person=rc1]") as HTMLElement;
    expect(
      within(sven).getByText("Volgens jullie vaste afspraak Rigging 2099"),
    ).toBeTruthy();
    await user.click(within(sven).getAllByRole("checkbox")[1]!);
    expect(
      within(sven).getByText(
        "Toewijzen zet Sven op de shifts die hij kon. De rest blijft open.",
      ),
    ).toBeTruthy();
    await user.click(within(sven).getByRole("button", { name: "Toewijzen" }));
    expect(calls.find((c) => c.name === "assign-inquiry")!.body).toEqual({
      recipientId: "rc1",
      projectId: "p1",
      responseIds: ["a1"],
      action: "assign",
    });
    expect(
      await screen.findByText(
        "Sven is toegewezen en staat op de plekken als Geaccepteerd.",
      ),
    ).toBeTruthy();
  });

  it("without an agreement Toewijzen makes a concept and opens Persoon inhuren on it", async () => {
    const calls = functions(() => ({
      ok: true,
      data: {
        result: "draft",
        bookingIds: ["b7"],
        bookingId: "b7",
        projectId: "p1",
      },
    }));
    const { user, router } = open("/proef/antwoorden", {
      rpc: { project_inquiry_answers: answers },
    });
    await screen.findAllByText("Anna");
    const anna = screen
      .getByRole("dialog")
      .querySelector("[data-person=rc2]") as HTMLElement;
    expect(
      within(anna).getByText(/Er is geen vaste afspraak met Anna/),
    ).toBeTruthy();
    await user.click(within(anna).getByRole("button", { name: "Toewijzen" }));
    await waitFor(() =>
      expect(router.state.location.pathname).toBe("/projecten/p1/inhuren"),
    );
    expect(router.state.location.search).toBe("?concept=b7");
    expect(calls[0]!.body).toEqual({
      recipientId: "rc2",
      projectId: "p1",
      responseIds: ["a3"],
      action: "assign",
    });
  });

  it("Dit keer niet takes every open yes of him; Sluiten says it holds for the other project too", async () => {
    const calls = functions(() => ({
      ok: true,
      data: { result: "not_this_time", projectId: "p1", count: 2 },
    }));
    const { user } = open("/proef/antwoorden", {
      rpc: { project_inquiry_answers: answers },
    });
    const panel = await screen.findByRole("dialog");
    await within(panel).findAllByText("Sven");
    const sven = panel.querySelector("[data-person=rc1]") as HTMLElement;
    await user.click(
      within(sven).getByRole("button", { name: "Dit keer niet" }),
    );
    expect(calls[0]!.body).toEqual({
      recipientId: "rc1",
      projectId: "p1",
      responseIds: ["a1", "a2"],
      action: "not_this_time",
    });
    await user.click(
      within(panel).getByRole("button", { name: "Uitvraag sluiten" }),
    );
    const closing = await screen.findByRole("dialog", {
      name: "Uitvraag sluiten",
    });
    expect(
      within(closing).getByText(
        "Dit geldt ook voor het andere project van deze uitvraag.",
      ),
    ).toBeTruthy();
  });

  it("a full line says so, and offers no Toewijzen on it", async () => {
    functions(() => ({ ok: true, data: {} }));
    const full = {
      ...answers,
      lines: [line("it1", "s1", "2099-06-10", { assigned: 2, open: 0 })],
      people: [person("rc2", "Anna", [answer("a3", "it1")])],
    };
    open("/proef/antwoorden", { rpc: { project_inquiry_answers: full } });
    const panel = await screen.findByRole("dialog");
    expect(await within(panel).findByText(/Deze regel is vol/)).toBeTruthy();
    expect(
      within(panel).queryByRole("button", { name: "Toewijzen" }),
    ).toBeNull();
    expect(
      within(panel).getByRole("button", { name: "Dit keer niet" }),
    ).toBeTruthy();
  });
});
