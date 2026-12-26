// G1 Agenda (step 3.2, ARCHITECTUUR 3.83), inside the shell of the app, with a pretend Supabase.
// Today is Wednesday 3 March 2027 in these tests: week 9. Next week, 8 to 14 March, is week 10.
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, MemoryRouter, RouterProvider } from "react-router";
import { ToastProvider } from "~/core/ui";
import { ShiftDialog } from "~/modules/agenda/components/ShiftDialog";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import AppLayout from "~/app/AppLayout";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import {
  type Agenda,
  agendaItems,
  monthGrid,
  periodOf,
  runs,
  stepAnchor,
  weekBars,
  weekNumber,
  weekOf,
} from "~/modules/agenda/agenda";
import AgendaPage from "~/modules/agenda/pages/AgendaPage";
import { initialView, showKey, viewKey } from "~/modules/agenda/useAgendaView";
import { fakeSupabase, membership } from "~/test/fakeSupabase";

const user = { id: "u1", email: "mark@dewitlicht.nl" };

const workerAgenda: Agenda = {
  viewer: "worker",
  jobs: [
    {
      id: "b1",
      projectName: "Festival",
      orgName: "Stagelight BV",
      startsOn: "2027-03-09",
      endsOn: "2027-03-11",
      pending: false,
    },
    {
      id: "b2",
      projectName: "Beurs",
      orgName: "Expo Events",
      startsOn: "2027-03-10",
      endsOn: "2027-03-10",
      pending: true,
    },
  ],
  held: [
    {
      orgName: "Bedrijf X",
      until: "2027-03-06",
      days: ["2027-03-20", "2027-03-21"],
    },
  ],
  blocks: [{ startsOn: "2027-03-25", endsOn: "2027-03-26" }],
  projects: [],
};

const companyAgenda: Agenda = {
  viewer: "manager",
  jobs: [],
  held: [],
  blocks: [],
  projects: [
    {
      id: "p1",
      name: "Festival",
      startsOn: "2027-03-09",
      endsOn: "2027-03-11",
      people: ["Mark de Wit", "Eva Jansen"],
    },
    {
      id: "p2",
      name: "Beurs",
      startsOn: "2027-03-17",
      endsOn: "2027-03-17",
      people: ["Kees Bakker"],
    },
  ],
};

const empty = (viewer: Agenda["viewer"]): Agenda => ({
  viewer,
  jobs: [],
  held: [],
  blocks: [],
  projects: [],
});

/** A screen of a phone or of a laptop, as the media query of the agenda asks it. */
function screenWidth(phone: boolean) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("max-width") ? phone : !phone,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
}

function open(
  agenda: Agenda,
  member = membership("z1", "Mark de Wit Licht", "sole_trader"),
) {
  const fake = fakeSupabase({
    user,
    tables: { org_members: [member] },
    rpc: { admin_step: "none", agenda_items: agenda },
  });
  const router = createMemoryRouter(
    [
      {
        Component: AppLayout,
        children: [{ path: "/agenda", Component: AgendaPage }],
      },
    ],
    {
      initialEntries: ["/agenda"],
    },
  );
  render(<RouterProvider router={router} />);
  return { ...fake, user: userEvent.setup() };
}

const agendaCalls = (calls: Array<{ name: string; args: unknown }>) =>
  calls.filter((c) => c.name === "agenda_items").map((c) => c.args);
const title = () => document.querySelector("[data-agenda-title]")!.textContent;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2027-03-03T10:00:00Z"));
  screenWidth(false);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  resetSessionForTest();
  setSupabaseForTest(undefined);
  document.body.innerHTML = "";
  localStorage.clear();
  sessionStorage.clear();
});

describe("G1 Agenda (3.2)", () => {
  it("a sole trader sees his jobs, the job waiting for his answer dotted, what he holds and his blocks, without filling in anything", async () => {
    const { calls } = open(workerAgenda);
    const job = await screen.findByRole("link", {
      name: "Festival, Stagelight BV",
    });
    expect(job.getAttribute("href")).toBe("/klussen/b1");
    expect(job.getAttribute("data-agenda-item")).toBe("job");
    const pending = screen.getByRole("link", {
      name: "Wacht op je antwoord: Beurs",
    });
    expect(pending.getAttribute("data-agenda-item")).toBe("pending");
    expect(pending.className).toContain("border-dashed");
    expect(
      screen.getByText("Vastgehouden voor Bedrijf X tot 06-03-2027"),
    ).toBeTruthy();
    expect(screen.getByText("Geblokkeerd")).toBeTruthy();
    expect(title()).toBe("maart 2027");
    // The whole weeks of March: Monday 1 March to Sunday 4 April.
    expect(agendaCalls(calls)[0]).toEqual({
      p_org: "z1",
      from_day: "2027-03-01",
      to_day: "2027-04-04",
    });
    expect(
      screen
        .getByRole("link", { name: "Je beschikbaarheid" })
        .getAttribute("href"),
    ).toBe("/beschikbaarheid");
    expect(
      screen
        .getByRole("link", { name: "Zet je klussen in je eigen agenda" })
        .getAttribute("href"),
    ).toBe("/instellingen/agenda-koppeling");
    expect(
      screen.getByText(
        "De agenda volgt je klussen. Een klus verplaatsen kan hier niet.",
      ),
    ).toBeTruthy();
    // No price and no state of a dossier anywhere (G1 8).
    expect(document.body.textContent).not.toMatch(/€|dossier/i);
    // No switch between jobs and projects for a sole trader who does not hire.
    expect(screen.queryByRole("group", { name: "Laten zien" })).toBeNull();
  });

  it("on a phone the list opens: he sees where he works next week and for whom", async () => {
    screenWidth(true);
    open(workerAgenda);
    const week = await screen.findByRole("heading", { name: "Week 10" });
    const group = within(week.closest("li")!);
    expect(
      group
        .getByRole("link", { name: /Festival, Stagelight BV/ })
        .getAttribute("href"),
    ).toBe("/klussen/b1");
    expect(group.getByText("di 9 mrt tot en met do 11 mrt")).toBeTruthy();
    expect(group.getByText("Wacht op je antwoord: Beurs")).toBeTruthy();
    expect(
      screen
        .getByRole("button", { name: "Lijst" })
        .getAttribute("aria-pressed"),
    ).toBe("true");
    // This week has nothing: a line says so.
    expect(
      within(
        screen.getByRole("heading", { name: "Week 9" }).closest("li")!,
      ).getByText("Niets in deze periode."),
    ).toBeTruthy();
  });

  it("remembers the view in the browser, and Vorige, Volgende and Vandaag move the week", async () => {
    const { calls, user: u } = open(workerAgenda);
    await screen.findByRole("link", { name: "Festival, Stagelight BV" });
    await u.click(screen.getByRole("button", { name: "Week" }));
    expect(localStorage.getItem(viewKey)).toBe("week");
    expect(title()).toBe("Week 9");
    expect(screen.getByText("ma 1 mrt tot en met zo 7 mrt")).toBeTruthy();
    await u.click(screen.getByRole("button", { name: "Volgende" }));
    expect(title()).toBe("Week 10");
    await waitFor(() =>
      expect(agendaCalls(calls)).toContainEqual({
        p_org: "z1",
        from_day: "2027-03-08",
        to_day: "2027-03-14",
      }),
    );
    // Two jobs on one day both stand there: Wednesday 10 March.
    const wednesday = await waitFor(() => {
      const li = document.querySelector<HTMLElement>(
        '[data-agenda-view="week"] li[data-day="2027-03-10"]',
      )!;
      expect(li.querySelectorAll("[data-agenda-item]")).toHaveLength(2);
      return li;
    });
    expect(within(wednesday).getByText("Festival, Stagelight BV")).toBeTruthy();
    await u.click(screen.getByRole("button", { name: "Vandaag" }));
    expect(title()).toBe("Week 9");
  });

  it("opens with the view chosen before, also on a phone", async () => {
    localStorage.setItem(viewKey, "week");
    screenWidth(true);
    open(workerAgenda);
    await waitFor(() => expect(title()).toBe("Week 9"));
  });

  it("a company sees its projects with how many people; a click shows who and the way to the project", async () => {
    const { user: u } = open(
      companyAgenda,
      membership("a1", "Stagelight BV", "company"),
    );
    const festival = await screen.findByRole("button", {
      name: "Festival, 2 mensen",
    });
    expect(
      screen.getByRole("button", { name: "Beurs, 1 persoon" }),
    ).toBeTruthy();
    await u.click(festival);
    const dialog = await screen.findByRole("dialog", { name: "Festival" });
    expect(within(dialog).getByText("Mark de Wit")).toBeTruthy();
    expect(within(dialog).getByText("Eva Jansen")).toBeTruthy();
    expect(
      within(dialog)
        .getByRole("link", { name: "Naar het project" })
        .getAttribute("href"),
    ).toBe("/projecten/p1");
    // A company has no link to Beschikbaarheid: that is the sole trader's own. Nor to Agenda koppelen:
    // that address holds his own jobs, and a project gets its own address from the project (H6 6).
    expect(
      screen.queryByRole("link", { name: "Je beschikbaarheid" }),
    ).toBeNull();
    expect(
      screen.queryByRole("link", { name: "Zet je klussen in je eigen agenda" }),
    ).toBeNull();
  });

  it("a sole trader who hires chooses his jobs, his projects or both, and the choice is remembered", async () => {
    const { user: u } = open(
      { ...workerAgenda, projects: companyAgenda.projects },
      membership("z1", "Mark de Wit Licht", "sole_trader", "owner", true),
    );
    await screen.findByRole("link", { name: "Festival, Stagelight BV" });
    expect(
      screen.getByRole("button", { name: "Festival, 2 mensen" }),
    ).toBeTruthy();
    const group = screen.getByRole("group", { name: "Laten zien" });
    expect(
      within(group)
        .getByRole("button", { name: "Allebei" })
        .getAttribute("aria-pressed"),
    ).toBe("true");
    await u.click(
      within(group).getByRole("button", { name: "Mijn projecten" }),
    );
    expect(
      screen.queryByRole("link", { name: "Festival, Stagelight BV" }),
    ).toBeNull();
    expect(screen.queryByText("Geblokkeerd")).toBeNull();
    expect(
      screen.getByRole("button", { name: "Festival, 2 mensen" }),
    ).toBeTruthy();
    expect(localStorage.getItem(showKey)).toBe("projects");
  });

  it("empty: an empty period says so inside the grid, the same for every kind of account", async () => {
    // A company with a project in another month must not read that it has none (G1 5): the line only says
    // that this period is empty. First use is the Startpunt's.
    const cases = [
      [empty("worker"), undefined],
      [empty("manager"), membership("a1", "Stagelight BV", "company")],
      [
        empty("member"),
        membership("a1", "Stagelight BV", "company", "employee"),
      ],
      [
        empty("worker"),
        membership("z1", "Mark de Wit Licht", "sole_trader", "owner", true),
      ],
    ] as const;
    for (const [data, member] of cases) {
      document.body.innerHTML = "";
      resetSessionForTest();
      open(data, member);
      const line = await screen.findByText("Niets in deze periode.");
      expect(line.closest("[data-month-grid]")).not.toBeNull();
      expect(screen.queryByText(/zodra je er een/)).toBeNull();
    }
  });

  it("an employee sees the days he stands on a project, without a link to a page he has no access to", async () => {
    open(
      {
        ...empty("member"),
        jobs: [
          {
            id: "b9",
            projectName: "Festival",
            orgName: "Stagelight BV",
            startsOn: "2027-03-09",
            endsOn: "2027-03-09",
            pending: false,
          },
        ],
      },
      membership("a1", "Stagelight BV", "company", "employee"),
    );
    expect(await screen.findByText("Festival, Stagelight BV")).toBeTruthy();
    expect(
      screen.queryByRole("link", { name: "Festival, Stagelight BV" }),
    ).toBeNull();
  });
});

describe("G1 shifts in the agenda (P.10)", () => {
  const myShift = {
    id: "a1",
    kind: "booking",
    shiftId: "s1",
    shiftName: "Opbouw",
    day: "2027-03-09",
    startsAt: "2027-03-09T07:00:00Z",
    endsAt: "2027-03-09T16:00:00Z",
    state: "accepted",
    confirmed: false,
    projectId: "p1",
    projectName: "Festival",
    orgName: "Stagelight BV",
    bookingId: "b1",
    roleName: "Rigger",
  };

  it("a job with shifts shows as its shifts with their time; the card signs off without a reason", async () => {
    vi.stubEnv("VITE_SUPABASE_URL", "https://proef.supabase.co");
    vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_proef");
    const calls: Array<{ name: string; body: unknown }> = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string, init: RequestInit) => {
        calls.push({
          name: url.split("/").pop()!,
          body: JSON.parse(String(init.body)),
        });
        return new Response(JSON.stringify({ ok: true, data: { mailed: 1 } }));
      }),
    );
    const fake = fakeSupabase({
      user,
      tables: {
        org_members: [membership("z1", "Mark de Wit Licht", "sole_trader")],
      },
      rpc: {
        admin_step: "none",
        agenda_items: workerAgenda,
        my_shifts: [myShift],
      },
    });
    const router = createMemoryRouter(
      [
        {
          Component: AppLayout,
          children: [{ path: "/agenda", Component: AgendaPage }],
        },
      ],
      { initialEntries: ["/agenda"] },
    );
    render(<RouterProvider router={router} />);
    const u = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const item = await screen.findByRole("button", { name: /08:00 Festival/ });
    expect(item.getAttribute("data-confirmed")).toBe("false");
    expect(screen.queryByText("Festival, Stagelight BV")).toBeNull();
    await u.click(item);
    const card = await screen.findByRole("dialog");
    expect(within(card).getByText("Rigger")).toBeTruthy();
    await u.click(
      within(card).getByRole("button", { name: "Afmelden voor deze shift" }),
    );
    const sign = await screen.findByRole("dialog");
    await u.click(within(sign).getByRole("button", { name: "Afmelden" }));
    await waitFor(() =>
      expect(calls.at(-1)).toEqual({
        name: "answer-shifts",
        body: { action: "signOff", assignmentIds: ["a1"] },
      }),
    );
    void fake;
  });
});

describe("G1 the card of a shift and the chat (P.14)", () => {
  const shiftOf = (kind: "employee" | "crew") => ({
    id: "a1",
    kind,
    shiftId: "s1",
    shiftName: "Opbouw",
    day: "2099-03-09",
    startsAt: "2099-03-09T07:00:00Z",
    endsAt: "2099-03-09T16:00:00Z",
    state: "accepted",
    confirmed: true,
    projectId: "p1",
    projectName: "Festival",
    orgName: "Stagelight BV",
    bookingId: null,
    roleName: "Rigger",
  });

  it("an employee gets the link to the chat of the project; a crewlid of a supplier does not", () => {
    const { unmount } = render(
      <MemoryRouter>
        <ToastProvider>
          <ShiftDialog
            shift={shiftOf("employee")}
            onClose={() => undefined}
            onChanged={() => undefined}
          />
        </ToastProvider>
      </MemoryRouter>,
    );
    expect(
      screen.getByRole("link", { name: "Naar de chat" }).getAttribute("href"),
    ).toBe("/berichten/project/p1");
    unmount();
    render(
      <MemoryRouter>
        <ToastProvider>
          <ShiftDialog
            shift={shiftOf("crew")}
            onClose={() => undefined}
            onChanged={() => undefined}
          />
        </ToastProvider>
      </MemoryRouter>,
    );
    expect(screen.queryByRole("link", { name: "Naar de chat" })).toBeNull();
  });
});

describe("the days of the agenda", () => {
  it("counts the weeks as the calendar in the Netherlands does", () => {
    expect(weekNumber("2027-01-04")).toBe(1);
    expect(weekNumber("2027-03-03")).toBe(9);
    expect(weekNumber("2027-03-08")).toBe(10);
    expect(weekNumber("2026-12-31")).toBe(53);
    expect(weekNumber("2027-01-03")).toBe(53);
    expect(weekNumber("2025-12-29")).toBe(1);
  });

  it("lays a month out in whole weeks, Monday first, and steps per month, week or four weeks", () => {
    const weeks = monthGrid("2027-03");
    expect(weeks).toHaveLength(5);
    expect(weeks[0]![0]).toBe("2027-03-01");
    expect(weeks[4]![6]).toBe("2027-04-04");
    expect(weekOf("2027-03-03")).toEqual([
      "2027-03-01",
      "2027-03-02",
      "2027-03-03",
      "2027-03-04",
      "2027-03-05",
      "2027-03-06",
      "2027-03-07",
    ]);
    expect(periodOf("list", "2027-03-03")).toEqual({
      from: "2027-03-01",
      to: "2027-03-28",
    });
    expect(stepAnchor("month", "2027-12-15", 1)).toBe("2028-01-01");
    expect(stepAnchor("week", "2027-03-03", -1)).toBe("2027-02-22");
    expect(stepAnchor("list", "2027-03-03", 1)).toBe("2027-03-29");
  });

  it("puts two items on one day under each other, and cuts a bar at the edge of the week", () => {
    const items = agendaItems(workerAgenda);
    const bars = weekBars(items, weekOf("2027-03-08"));
    const festival = bars.find((b) => b.item.id === "b1")!;
    const beurs = bars.find((b) => b.item.id === "b2")!;
    expect(festival).toMatchObject({
      start: 1,
      span: 3,
      lane: 0,
      before: false,
      after: false,
    });
    expect(beurs).toMatchObject({ start: 2, span: 1, lane: 1 });
    // Held on Saturday 20 and Sunday 21; in the next week nothing of it.
    const held = weekBars(items, weekOf("2027-03-15")).find(
      (b) => b.item.kind === "held",
    )!;
    expect(held).toMatchObject({ start: 5, span: 2 });
    const long = weekBars(
      [
        {
          key: "x",
          kind: "project",
          startsOn: "2027-03-05",
          endsOn: "2027-03-10",
        },
      ],
      weekOf("2027-03-08"),
    )[0]!;
    expect(long).toMatchObject({
      start: 0,
      span: 3,
      before: true,
      after: false,
    });
  });

  it("turns days that follow each other into periods", () => {
    expect(
      runs(["2027-03-06", "2027-03-03", "2027-03-04", "2027-03-04"]),
    ).toEqual([
      { from: "2027-03-03", to: "2027-03-04" },
      { from: "2027-03-06", to: "2027-03-06" },
    ]);
  });

  it("opens with the list on a phone, the month elsewhere, unless a view was chosen", () => {
    expect(initialView(null, true)).toBe("list");
    expect(initialView(null, false)).toBe("month");
    expect(initialView("week", true)).toBe("week");
    expect(initialView("rubbish", false)).toBe("month");
  });
});
