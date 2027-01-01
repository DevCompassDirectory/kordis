// G1 Agenda (step 3.2, O.57, ARCHITECTUUR 3.83 and 3.206), inside the shell of the app, with a pretend Supabase.
// Today is Wednesday 3 March 2027 in these tests: week 9. Next week, 8 to 14 March, is week 10.
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, MemoryRouter, RouterProvider } from "react-router";
import { ToastProvider } from "~/core/ui";
import type { CalendarEvent } from "~/core/patterns";
import { DayWindow } from "~/modules/agenda/components/DayWindow";
import { ProjectsList } from "~/modules/agenda/components/ProjectsList";
import { ShiftDialog } from "~/modules/agenda/components/ShiftDialog";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import AppLayout from "~/app/AppLayout";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import {
  type Agenda,
  type AgendaPerson,
  type AgendaProject,
  periodOf,
  periodTitle,
  runs,
  stepAnchor,
  weekNumber,
  weekOf,
} from "~/modules/agenda/agenda";
import { personLabel } from "~/modules/agenda/agendaEvents";
import type { TextFunction } from "~/core/i18n/useText";
import { i18next } from "~/core/i18n/i18n";
import "~/core/i18n/agenda";

const t: TextFunction = (key, values) =>
  i18next.t(key as never, values as never) as unknown as string;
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

/** A project as agenda_items gives it since 0146: the stand, the places and who stands on them. */
function project(
  id: string,
  name: string,
  startsOn: string,
  endsOn: string,
  extra: Partial<AgendaProject> = {},
): AgendaProject {
  return {
    id,
    name,
    startsOn,
    endsOn,
    clientConfirmedAt: "2027-02-01T10:00:00Z",
    planningConfirmedAt: "2027-02-10T10:00:00Z",
    needed: 0,
    filled: 0,
    open: 0,
    peopleCount: 0,
    canPlan: true,
    people: [],
    ...extra,
  };
}

const person = (
  key: string,
  kind: AgendaPerson["kind"],
  name: string,
  extra: Partial<AgendaPerson> = {},
): AgendaPerson => ({
  key,
  kind,
  name,
  lead: false,
  ...extra,
});

/** Nine lines: the lead, an own employee, five zzp'ers, a supplier who stands on it himself and one who does not. */
const lowlandsPeople: AgendaPerson[] = [
  person("m:1", "employee", "Jeroen Kok", { lead: true }),
  person("m:2", "employee", "Sven de Vries"),
  person("b:1", "booking", "Ilse Verhoef"),
  person("b:2", "booking", "Mark de Wit"),
  person("b:3", "booking", "Eva Jansen"),
  person("b:4", "booking", "Kees Bakker"),
  person("b:5", "booking", "Noor Smit"),
  person("s:1", "crew", "Dijkman Events", {
    supplierId: "o1",
    supplierName: "Dijkman Events",
    supplierSelf: true,
    count: 4,
  }),
  person("s:2", "crew", "Podium Crew BV", {
    supplierId: "o2",
    supplierName: "Podium Crew BV",
    supplierSelf: false,
    count: 5,
  }),
];

const companyAgenda: Agenda = {
  viewer: "manager",
  jobs: [],
  held: [],
  blocks: [],
  projects: [
    // Vast, with places still open.
    project("p1", "Lowlands", "2027-03-09", "2027-03-11", {
      needed: 31,
      filled: 21,
      open: 10,
      peopleCount: 21,
      people: lowlandsPeople,
    }),
    // An option: confirmed by nobody yet, and full.
    project("p2", "Festival Zuid", "2027-03-12", "2027-03-13", {
      clientConfirmedAt: null,
      planningConfirmedAt: null,
      needed: 16,
      filled: 16,
      peopleCount: 16,
      people: [person("b:9", "booking", "Ilse Verhoef")],
    }),
    // Four on Wednesday 17 March: three lanes and "+1 meer". He may not plan Beurs Hal 5.
    project("p3", "Beurs Hal 5", "2027-03-17", "2027-03-17", {
      needed: 6,
      filled: 4,
      open: 2,
      peopleCount: 4,
      canPlan: false,
    }),
    project("p4", "Borrel", "2027-03-17", "2027-03-17", {
      needed: 3,
      filled: 3,
      peopleCount: 3,
    }),
    project("p5", "Congres", "2027-03-17", "2027-03-17", {
      planningConfirmedAt: null,
      needed: 2,
      filled: 1,
      open: 1,
      peopleCount: 1,
    }),
    project("p6", "Gala", "2027-03-17", "2027-03-17", {
      needed: 4,
      filled: 4,
      peopleCount: 4,
    }),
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
        children: [
          { path: "/agenda", Component: AgendaPage },
          { path: "*", Component: () => null },
        ],
      },
    ],
    {
      initialEntries: ["/agenda"],
    },
  );
  render(<RouterProvider router={router} />);
  return { ...fake, router, user: userEvent.setup() };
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
  it("a sole trader sees his jobs, the job waiting for his answer dashed, what he holds and his blocks, without filling in anything", async () => {
    const { calls, router, user: u } = open(workerAgenda);
    // A job is a link to the job (F4), so it also opens in a new tab.
    const job = await screen.findByRole("link", {
      name: "Festival, Stagelight BV",
    });
    expect(job.getAttribute("href")).toBe("/klussen/b1");
    expect(job.getAttribute("data-agenda-item")).toBe("job");
    expect(job.getAttribute("data-kind")).toBe("klus");
    const pending = screen.getByRole("link", {
      name: "Wacht op je antwoord: Beurs",
    });
    expect(pending.getAttribute("href")).toBe("/klussen/b2");
    expect(pending.getAttribute("data-agenda-item")).toBe("pending");
    expect(pending.getAttribute("data-kind")).toBe("ja");
    // What he holds only shows: no button and no link.
    const held = document.querySelector<HTMLElement>(
      '[data-agenda-item="held"]',
    )!;
    expect(held.tagName).toBe("SPAN");
    expect(held.hasAttribute("data-static")).toBe(true);
    expect(held.textContent).toBe("Vastgehouden voor Bedrijf X tot 06-03-2027");
    expect(held.getAttribute("data-kind")).toBe("vraag");
    expect(
      screen.queryByRole("button", { name: /Vastgehouden voor/ }),
    ).toBeNull();
    // Blocked days are striped in the month.
    expect(
      document
        .querySelector("[data-day='2027-03-25']")!
        .hasAttribute("data-blocked"),
    ).toBe(true);
    expect(
      document
        .querySelector("[data-day='2027-03-26']")!
        .hasAttribute("data-blocked"),
    ).toBe(true);
    expect(
      document
        .querySelector("[data-day='2027-03-27']")!
        .hasAttribute("data-blocked"),
    ).toBe(false);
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
    // No price and no state of a dossier anywhere (G1 8), no legend and no ? of the company.
    expect(document.body.textContent).not.toMatch(/€|dossier/i);
    expect(document.querySelector("[data-calendar-legend]")).toBeNull();
    expect(screen.queryByRole("button", { name: "Uitleg" })).toBeNull();
    // No switch between jobs and projects for a sole trader who does not hire.
    expect(screen.queryByRole("group", { name: "Laten zien" })).toBeNull();
    // A job opens the job (F4).
    await u.click(job);
    await waitFor(() =>
      expect(router.state.location.pathname).toBe("/klussen/b1"),
    );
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
    expect(title()).toBe("1 tot 7 mrt 2027");
    await u.click(screen.getByRole("button", { name: "Volgende" }));
    expect(title()).toBe("8 tot 14 mrt 2027");
    await waitFor(() =>
      expect(agendaCalls(calls)).toContainEqual({
        p_org: "z1",
        from_day: "2027-03-08",
        to_day: "2027-03-14",
      }),
    );
    // Two jobs on one day both stand there: Wednesday 10 March.
    const wednesday = await waitFor(() => {
      const day = document.querySelector<HTMLElement>(
        '[data-week-calendar] [data-day="2027-03-10"]',
      )!;
      expect(day.querySelectorAll("[data-agenda-item]")).toHaveLength(2);
      return day;
    });
    expect(within(wednesday).getByText("Festival, Stagelight BV")).toBeTruthy();
    // His blocked days are striped in the week too, not a block of their own (decision 11).
    for (let i = 0; i < 2; i++)
      await u.click(screen.getByRole("button", { name: "Volgende" }));
    expect(title()).toBe("22 tot 28 mrt 2027");
    const week = await waitFor(() => {
      const found = document.querySelector<HTMLElement>(
        '[data-week-calendar] [data-day="2027-03-25"]',
      )!;
      expect(found.hasAttribute("data-blocked")).toBe(true);
      return found.closest<HTMLElement>("[data-week-calendar]")!;
    });
    expect(
      week
        .querySelector('[data-day="2027-03-26"]')!
        .hasAttribute("data-blocked"),
    ).toBe(true);
    expect(
      week
        .querySelector('[data-day="2027-03-27"]')!
        .hasAttribute("data-blocked"),
    ).toBe(false);
    expect(week.querySelector('[data-agenda-item="blocked"]')).toBeNull();
    expect(week.querySelector('[data-kind="eigen"]')).toBeNull();
    await u.click(screen.getByRole("button", { name: "Vandaag" }));
    expect(title()).toBe("1 tot 7 mrt 2027");
  });

  it("on a phone the list opens, also after the week was chosen before; switching is remembered", async () => {
    localStorage.setItem(viewKey, "week");
    screenWidth(true);
    const { user: u } = open(workerAgenda);
    await screen.findByRole("heading", { name: "Week 10" });
    expect(
      screen
        .getByRole("button", { name: "Lijst" })
        .getAttribute("aria-pressed"),
    ).toBe("true");
    await u.click(screen.getByRole("button", { name: "Maand" }));
    expect(localStorage.getItem(viewKey)).toBe("month");
    expect(title()).toBe("maart 2027");
  });

  it("a company sees its projects in the colour of their stand, with filled of needed or how many people", async () => {
    open(companyAgenda, membership("a1", "Stagelight BV", "company"));
    const lowlands = await screen.findByRole("button", { name: /^Lowlands/ });
    expect(lowlands.getAttribute("data-kind")).toBe("project");
    expect(lowlands.getAttribute("data-agenda-item")).toBe("project");
    expect(lowlands.textContent).toContain("21 van 31");
    expect(lowlands.textContent).toContain("Nog plekken open");
    const festival = screen.getByRole("button", { name: /^Festival Zuid/ });
    expect(festival.getAttribute("data-kind")).toBe("voorlopig");
    expect(festival.textContent).toContain("16 mensen");
    expect(festival.querySelector("[data-open]")).toBeNull();
    // Voorlopig (the client confirmed, the planning not yet) is as light as an option.
    expect(
      screen
        .getByRole("button", { name: /^Congres/ })
        .getAttribute("data-kind"),
    ).toBe("voorlopig");
    const legend = document.querySelector("[data-calendar-legend]")!;
    expect(legend.textContent).toContain("Vast");
    expect(legend.textContent).toContain("Optie of voorlopig");
    expect(legend.textContent).toContain(
      "Nog plekken open, met bezet van nodig",
    );
    // The ? says what the agenda shows.
    expect(screen.getByRole("button", { name: "Uitleg" })).toBeTruthy();
    // A company has no link to Beschikbaarheid: that is the sole trader's own. Nor to Agenda koppelen:
    // that address holds his own jobs, and a project gets its own address from the project (H6 6).
    expect(
      screen.queryByRole("link", { name: "Je beschikbaarheid" }),
    ).toBeNull();
    expect(
      screen.queryByRole("link", { name: "Zet je klussen in je eigen agenda" }),
    ).toBeNull();
  });

  it("a click on a bar opens the window: the lead first, own people, zzp'ers, each supplier, 4 anderen, the open places and the project", async () => {
    const { user: u } = open(
      companyAgenda,
      membership("a1", "Stagelight BV", "company"),
    );
    const bar = await screen.findByRole("button", { name: /^Lowlands/ });
    await u.click(bar);
    const window = await screen.findByRole("dialog", { name: "Lowlands" });
    const lines = () =>
      within(window)
        .getAllByRole("listitem")
        .filter((li) => !li.closest("[hidden]"))
        .map((li) => li.textContent);
    expect(lines()).toEqual([
      "Jeroen Kok · projectleider",
      "Sven de Vries",
      "Ilse Verhoef",
      "Mark de Wit",
      "Eva Jansen",
    ]);
    const more = within(window).getByRole("button", { name: "4 anderen" });
    expect(more.getAttribute("aria-expanded")).toBe("false");
    await u.click(more);
    expect(more.getAttribute("aria-expanded")).toBe("true");
    expect(lines().slice(5)).toEqual([
      "Kees Bakker",
      "Noor Smit",
      "Dijkman Events en 3 mensen",
      "Podium Crew BV, 5 mensen",
    ]);
    expect(
      within(window)
        .getByRole("link", { name: "10 plekken nog open" })
        .getAttribute("href"),
    ).toBe("/projecten/p1/team");
    expect(
      within(window)
        .getByRole("link", { name: "Naar het project" })
        .getAttribute("href"),
    ).toBe("/projecten/p1/rollen");
    // Escape closes it and the focus goes back to the bar.
    await u.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(bar);
  });

  it("without the right to plan the project there is no link to the open places; +1 meer opens the whole day", async () => {
    const { user: u } = open(
      companyAgenda,
      membership("a1", "Stagelight BV", "company"),
    );
    await screen.findByRole("button", { name: /^Lowlands/ });
    // Four projects on Wednesday 17 March: three bars and +1 meer.
    const wednesday = [
      ...document.querySelectorAll<HTMLElement>("[data-kind]"),
    ].filter((b) => b.title.match(/Beurs|Borrel|Congres|Gala/));
    expect(wednesday).toHaveLength(3);
    const more = screen.getByRole("button", { name: "1 meer op wo 17 mrt" });
    expect(more.textContent).toContain("+1 meer");
    // Again on "+1 meer" closes the window of the day.
    await u.click(more);
    expect(
      await screen.findByRole("dialog", { name: "wo 17 mrt" }),
    ).toBeTruthy();
    await u.click(more);
    expect(screen.queryByRole("dialog", { name: "wo 17 mrt" })).toBeNull();
    await u.click(more);
    const day = await screen.findByRole("dialog", { name: "wo 17 mrt" });
    const rows = within(day).getAllByRole("button");
    expect(rows.map((b) => b.textContent)).toEqual([
      "Beurs Hal 54 van 6",
      "Borrel3 mensen",
      "Congres1 van 2",
      "Gala4 mensen",
    ]);
    await u.click(within(day).getByRole("button", { name: /^Beurs Hal 5/ }));
    const window = await screen.findByRole("dialog", { name: "Beurs Hal 5" });
    expect(within(window).getByText("Nog niemand ingepland.")).toBeTruthy();
    expect(
      within(window).queryByRole("link", { name: /plekken nog open/ }),
    ).toBeNull();
    expect(
      within(window)
        .getByRole("link", { name: "Naar het project" })
        .getAttribute("href"),
    ).toBe("/projecten/p3/rollen");
  });

  it("on a phone a company opens the list of the month, also with a view chosen before: the count, the stand and the days", async () => {
    localStorage.setItem(viewKey, "month");
    screenWidth(true);
    const { calls, user: u } = open(
      companyAgenda,
      membership("a1", "Stagelight BV", "company"),
    );
    const heading = await screen.findByRole("heading", { name: /^Maart 2027/ });
    expect(heading.querySelector("[data-card-count]")!.textContent).toBe(
      "6 projecten",
    );
    expect(
      screen
        .getByRole("button", { name: "Lijst" })
        .getAttribute("aria-pressed"),
    ).toBe("true");
    expect(title()).toBe("maart 2027");
    // The list asks the month itself.
    expect(agendaCalls(calls)[0]).toEqual({
      p_org: "a1",
      from_day: "2027-03-01",
      to_day: "2027-03-31",
    });
    const list = document.querySelector<HTMLElement>(
      '[data-agenda-view="list"]',
    )!;
    const lowlands = within(list).getByRole("link", { name: /Lowlands/ });
    expect(lowlands.getAttribute("href")).toBe("/projecten/p1/rollen");
    expect(lowlands.getAttribute("data-kind")).toBe("project");
    expect(lowlands.textContent).toContain("di 9 mrt tot do 11 mrt");
    expect(lowlands.textContent).toContain("21 van 31");
    const festival = within(list).getByRole("link", { name: /Festival Zuid/ });
    expect(festival.getAttribute("data-kind")).toBe("voorlopig");
    expect(festival.textContent).toContain("16 mensen");
    expect(
      within(list).getByRole("link", { name: /Gala/ }).textContent,
    ).toContain("wo 17 mrt");
    // Volgende goes a month on; April has nothing.
    await u.click(screen.getByRole("button", { name: "Volgende" }));
    expect(title()).toBe("april 2027");
    await waitFor(() =>
      expect(agendaCalls(calls)).toContainEqual({
        p_org: "a1",
        from_day: "2027-04-01",
        to_day: "2027-04-30",
      }),
    );
    expect(await screen.findByText("Niets in deze periode.")).toBeTruthy();
    expect(
      screen
        .getByRole("heading", { name: /^April 2027/ })
        .querySelector("[data-card-count]")!.textContent,
    ).toBe("0 projecten");
  });

  it("the week of a company: blocks per day in the kinds of the month, and a week over two months", async () => {
    const { user: u } = open(
      companyAgenda,
      membership("a1", "Stagelight BV", "company"),
    );
    await screen.findByRole("button", { name: /^Lowlands/ });
    await u.click(screen.getByRole("button", { name: "Week" }));
    await u.click(screen.getByRole("button", { name: "Volgende" }));
    expect(title()).toBe("8 tot 14 mrt 2027");
    const week = document.querySelector<HTMLElement>("[data-week-calendar]")!;
    // Lowlands stands on each of its three days, Festival Zuid on two.
    expect(week.querySelectorAll('[data-kind="project"]')).toHaveLength(3);
    expect(week.querySelectorAll('[data-kind="voorlopig"]')).toHaveLength(2);
    await u.click(
      within(
        week.querySelector<HTMLElement>('[data-day="2027-03-10"]')!,
      ).getByRole("button", { name: /^Lowlands/ }),
    );
    expect(
      await screen.findByRole("dialog", { name: "Lowlands" }),
    ).toBeTruthy();
    for (let i = 0; i < 3; i++)
      await u.click(screen.getByRole("button", { name: "Volgende" }));
    expect(title()).toBe("29 mrt tot 4 apr 2027");
  });

  it("a sole trader who hires chooses his jobs, his projects or both, and the choice is remembered", async () => {
    const { user: u } = open(
      { ...workerAgenda, projects: companyAgenda.projects },
      membership("z1", "Mark de Wit Licht", "sole_trader", "owner", true),
    );
    await screen.findByRole("link", { name: "Festival, Stagelight BV" });
    expect(screen.getByRole("button", { name: /^Lowlands/ })).toBeTruthy();
    // His projects have the colours of their stand, so the legend says what they mean.
    expect(
      document.querySelector("[data-calendar-legend]")!.textContent,
    ).toContain("Optie of voorlopig");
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
    expect(document.querySelector("[data-blocked]")).toBeNull();
    expect(screen.getByRole("button", { name: /^Lowlands/ })).toBeTruthy();
    expect(localStorage.getItem(showKey)).toBe("projects");
    // Only his jobs: no project, so no legend.
    await u.click(within(group).getByRole("button", { name: "Mijn klussen" }));
    expect(screen.queryByRole("button", { name: /^Lowlands/ })).toBeNull();
    expect(document.querySelector("[data-calendar-legend]")).toBeNull();
  });

  it("empty: an empty period says so inside the calendar, the same for every kind of account", async () => {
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
      expect(line.closest("[data-agenda-view='month']")).not.toBeNull();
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
    const job = await screen.findByText("Festival, Stagelight BV");
    expect(
      screen.queryByRole("link", { name: "Festival, Stagelight BV" }),
    ).toBeNull();
    // It only shows: no button that does nothing.
    expect(
      screen.queryByRole("button", { name: "Festival, Stagelight BV" }),
    ).toBeNull();
    expect(job.closest("[data-static]")).not.toBeNull();
    // No list per month and no legend: those are for whoever runs the projects.
    expect(document.querySelector("[data-calendar-legend]")).toBeNull();
  });

  it("a crewlid of a company gets the list of four weeks with the days he stands on, not the agenda of whoever runs projects", async () => {
    screenWidth(true);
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
      membership("a1", "Stagelight BV", "company", "crew"),
    );
    const week = await screen.findByRole("heading", { name: "Week 10" });
    expect(
      within(week.closest("li")!).getByText("Festival, Stagelight BV"),
    ).toBeTruthy();
    expect(screen.queryByRole("heading", { name: /^Maart 2027/ })).toBeNull();
    expect(document.querySelector("[data-card-count]")).toBeNull();
    expect(screen.queryByRole("button", { name: "Uitleg" })).toBeNull();
  });

  it("in the list of four weeks the people of a project part with a semicolon, because a supplier has a comma", async () => {
    screenWidth(true);
    open(
      {
        ...workerAgenda,
        projects: [companyAgenda.projects[0]!],
      },
      membership("z1", "Mark de Wit Licht", "sole_trader", "owner", true),
    );
    const week = await screen.findByRole("heading", { name: "Week 10" });
    expect(
      within(week.closest("li")!).getByText(
        "Jeroen Kok · projectleider; Sven de Vries; Ilse Verhoef; Mark de Wit; Eva Jansen; Kees Bakker; Noor Smit; Dijkman Events en 3 mensen; Podium Crew BV, 5 mensen",
      ),
    ).toBeTruthy();
  });

  it("the list per month of whoever runs projects has his own shifts under the projects, and is not empty with only a shift", async () => {
    screenWidth(true);
    const shiftOn = (id: string, day: string) => ({
      id,
      kind: "employee",
      shiftId: `s-${id}`,
      shiftName: "Opbouw",
      day,
      startsAt: `${day}T07:00:00Z`,
      endsAt: `${day}T16:00:00Z`,
      state: "employee",
      confirmed: true,
      projectId: "p9",
      projectName: "Kerstmarkt",
      orgName: "Stagelight BV",
      bookingId: null,
      roleName: "Rigger",
    });
    fakeSupabase({
      user,
      tables: {
        org_members: [membership("a1", "Stagelight BV", "company")],
      },
      rpc: {
        admin_step: "none",
        agenda_items: {
          ...companyAgenda,
          projects: [companyAgenda.projects[0]!],
        },
        my_shifts: [shiftOn("x1", "2027-03-22")],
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
    const heading = await screen.findByRole("heading", { name: /^Maart 2027/ });
    const card = heading.closest<HTMLElement>('[data-agenda-view="list"]')!;
    expect(within(card).getByRole("link", { name: /Lowlands/ })).toBeTruthy();
    const shifts = await waitFor(() => {
      const found = card.querySelector<HTMLElement>("[data-agenda-shifts]");
      expect(found).not.toBeNull();
      return found!;
    });
    expect(
      shifts.querySelector('[data-agenda-item="shift"]')!.textContent,
    ).toBe("08:00 Kerstmarkt");
    expect(within(shifts).getByText("ma 22 mrt")).toBeTruthy();
    // The count is of the projects.
    expect(heading.querySelector("[data-card-count]")!.textContent).toBe(
      "1 project",
    );
    expect(within(card).queryByText("Niets in deze periode.")).toBeNull();
  });

  it("a month with only his own shift is not empty in the list", () => {
    render(
      <MemoryRouter>
        <ProjectsList
          month="2027-04"
          projects={[]}
          shifts={[
            {
              key: "shift-x1",
              kind: "shift",
              startsOn: "2027-04-06",
              endsOn: "2027-04-06",
              projectName: "Kerstmarkt",
              shift: {
                id: "x1",
                kind: "employee",
                shiftId: "s1",
                shiftName: "Opbouw",
                day: "2027-04-06",
                startsAt: "2027-04-06T07:00:00Z",
                endsAt: "2027-04-06T16:00:00Z",
                state: "employee",
                confirmed: true,
                projectId: "p9",
                projectName: "Kerstmarkt",
                orgName: "Stagelight BV",
                bookingId: null,
                roleName: "Rigger",
              },
            },
          ]}
        />
      </MemoryRouter>,
    );
    expect(screen.queryByText("Niets in deze periode.")).toBeNull();
    expect(screen.getByText("09:00 Kerstmarkt")).toBeTruthy();
    expect(document.querySelector("[data-card-count]")!.textContent).toBe(
      "0 projecten",
    );
  });

  it("while a month loads the list counts nothing", () => {
    render(
      <MemoryRouter>
        <ProjectsList month="2027-04" projects={[]} loading />
      </MemoryRouter>,
    );
    expect(screen.getByRole("heading", { name: /^April 2027/ })).toBeTruthy();
    expect(document.querySelector("[data-card-count]")).toBeNull();
    expect(screen.queryByText("Niets in deze periode.")).toBeNull();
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

describe("G1 a shift from the window of a day", () => {
  it("the card of a shift opened from +N meer gives the focus back to +N meer when it closes", async () => {
    const shiftAt = (id: string, hour: string) => ({
      id,
      kind: "booking",
      shiftId: `s-${id}`,
      shiftName: "Opbouw",
      day: "2027-03-09",
      startsAt: `2027-03-09T${hour}:00:00Z`,
      endsAt: "2027-03-09T22:00:00Z",
      state: "accepted",
      confirmed: true,
      projectId: "p1",
      projectName: "Festival",
      orgName: "Stagelight BV",
      bookingId: "b1",
      roleName: "Rigger",
    });
    fakeSupabase({
      user,
      tables: {
        org_members: [membership("z1", "Mark de Wit Licht", "sole_trader")],
      },
      rpc: {
        admin_step: "none",
        agenda_items: { ...empty("worker") },
        my_shifts: ["06", "08", "10", "12"].map((hour, i) =>
          shiftAt(`a${i}`, hour),
        ),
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
    const more = await screen.findByRole("button", {
      name: "1 meer op di 9 mrt",
    });
    await u.click(more);
    const day = await screen.findByRole("dialog", { name: "di 9 mrt" });
    await u.click(within(day).getByRole("button", { name: /13:00 Festival/ }));
    const card = await screen.findByRole("dialog");
    expect(within(card).getByText("Rigger")).toBeTruthy();
    await u.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(document.activeElement).toBe(more);
  });
});

describe("G1 the window of a day", () => {
  it("a line is a link when the bar is a link, plain text when the bar only shows, and a button otherwise", async () => {
    const anchor = document.createElement("button");
    document.body.append(anchor);
    const onEvent = vi.fn();
    const at = (key: string, extra: Partial<CalendarEvent>): CalendarEvent => ({
      key,
      from: "2027-03-09",
      to: "2027-03-09",
      title: key,
      kind: "klus",
      ...extra,
    });
    render(
      <MemoryRouter>
        <DayWindow
          day="2027-03-09"
          anchor={anchor}
          onClose={() => undefined}
          onEvent={onEvent}
          events={[
            at("Festival", { href: "/klussen/b1" }),
            at("Vastgehouden", { kind: "vraag", static: true }),
            at("Opbouw", {}),
          ]}
        />
      </MemoryRouter>,
    );
    const day = await screen.findByRole("dialog", { name: "di 9 mrt" });
    expect(
      within(day).getByRole("link", { name: "Festival" }).getAttribute("href"),
    ).toBe("/klussen/b1");
    expect(
      within(day).queryByRole("button", { name: "Vastgehouden" }),
    ).toBeNull();
    expect(
      within(day).queryByRole("link", { name: "Vastgehouden" }),
    ).toBeNull();
    expect(
      within(day).getByText("Vastgehouden").closest("[data-static]"),
    ).not.toBeNull();
    await userEvent
      .setup()
      .click(within(day).getByRole("button", { name: "Opbouw" }));
    expect(onEvent).toHaveBeenCalledWith(
      expect.objectContaining({ key: "Opbouw" }),
      anchor,
    );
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

  it("lays a month out in whole weeks, Monday first, and steps per month, week, the month or four weeks of the list", () => {
    expect(periodOf("month", "2027-03-14")).toEqual({
      from: "2027-03-01",
      to: "2027-04-04",
    });
    expect(weekOf("2027-03-03")).toEqual([
      "2027-03-01",
      "2027-03-02",
      "2027-03-03",
      "2027-03-04",
      "2027-03-05",
      "2027-03-06",
      "2027-03-07",
    ]);
    expect(periodOf("week", "2027-03-03")).toEqual({
      from: "2027-03-01",
      to: "2027-03-07",
    });
    expect(periodOf("list", "2027-03-03")).toEqual({
      from: "2027-03-01",
      to: "2027-03-28",
    });
    // Whoever runs projects: the list is the month.
    expect(periodOf("list", "2027-02-10", true)).toEqual({
      from: "2027-02-01",
      to: "2027-02-28",
    });
    expect(stepAnchor("month", "2027-12-15", 1)).toBe("2028-01-01");
    expect(stepAnchor("week", "2027-03-03", -1)).toBe("2027-02-22");
    expect(stepAnchor("list", "2027-03-03", 1)).toBe("2027-03-29");
    expect(stepAnchor("list", "2027-03-03", 1, true)).toBe("2027-04-01");
  });

  it("writes the period of the head: the month, a week, and a week over two months and two years", () => {
    expect(periodTitle(t, "month", "2027-01-13")).toBe("januari 2027");
    expect(periodTitle(t, "list", "2027-01-13", true)).toBe("januari 2027");
    expect(periodTitle(t, "week", "2027-01-13")).toBe("11 tot 17 jan 2027");
    expect(periodTitle(t, "week", "2027-03-31")).toBe("29 mrt tot 4 apr 2027");
    expect(periodTitle(t, "week", "2027-01-01")).toBe(
      "28 dec 2026 tot 3 jan 2027",
    );
  });

  it("names a supplier with how many of his people: himself and the others, or only the others", () => {
    const crew = (self: boolean, count: number) =>
      personLabel(
        t,
        person("s:1", "crew", "Dijkman Events", {
          supplierName: "Dijkman Events",
          supplierSelf: self,
          count,
        }),
      );
    expect(crew(true, 4)).toBe("Dijkman Events en 3 mensen");
    expect(crew(true, 2)).toBe("Dijkman Events en 1 persoon");
    expect(crew(true, 1)).toBe("Dijkman Events");
    expect(crew(false, 1)).toBe("Dijkman Events, 1 persoon");
    expect(
      personLabel(t, person("m:1", "employee", "Jeroen Kok", { lead: true })),
    ).toBe("Jeroen Kok · projectleider");
  });

  it("turns days that follow each other into periods", () => {
    expect(
      runs(["2027-03-06", "2027-03-03", "2027-03-04", "2027-03-04"]),
    ).toEqual([
      { from: "2027-03-03", to: "2027-03-04" },
      { from: "2027-03-06", to: "2027-03-06" },
    ]);
  });

  it("opens with the list on a phone, also over a view chosen before; elsewhere the chosen view or the month", () => {
    expect(initialView(null, true)).toBe("list");
    expect(initialView("week", true)).toBe("list");
    expect(initialView(null, false)).toBe("month");
    expect(initialView("week", false)).toBe("week");
    expect(initialView("rubbish", false)).toBe("month");
  });
});
