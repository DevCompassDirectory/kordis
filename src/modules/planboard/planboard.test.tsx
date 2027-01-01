// J5 Het Planbord (P.15), inside the shell of the app with a pretend Supabase: the board reads, and changes nothing.
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import AppLayout from "~/app/AppLayout";
import RequirePlanBoard from "~/app/guards/RequirePlanBoard";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import type { Board } from "~/modules/planboard/board";
import { board, crew, person, shift } from "~/modules/planboard/fixtures.test-data";
import PlanBoardPage from "~/modules/planboard/pages/PlanBoardPage";
import { fakeSupabase, membership } from "~/test/fakeSupabase";

const week = board({
  shifts: [
    shift("s1", "2027-01-11", [
      person("a1", {
        confirmedAt: "2027-01-01T10:00:00Z",
        clash: { kind: "own_project", projectId: "p2", projectName: "Festival Noord" },
      }),
    ]),
    shift(
      "s2",
      "2027-01-11",
      [person("a2", { roleId: "r2", clash: { kind: "own_project", projectId: "p1", projectName: "Andre Rieu" } })],
      { projectId: "p2", needs: [{ roleId: "r2", count: 1, asked: 0, yes: 0 }] },
    ),
    shift("s3", "2027-01-12", [
      crew("a3", "Kim Crew", { clash: { kind: "busy" }, confirmedAt: "2027-01-01T10:00:00Z", state: "crew_change" }),
      // Sven has his own times on this place: 07:00 to 13:00 in place of the shift's 08:00 to 17:00.
      person("a4", {
        kind: "booking",
        state: "accepted",
        personKey: "b:z1",
        name: "Sven Rigging",
        startsAt: "2027-01-12T06:00:00Z",
        endsAt: "2027-01-12T12:00:00Z",
      }),
    ]),
    shift("s4", "2027-01-15", [], { name: "Afbouw", needs: [{ roleId: "r1", count: 2, asked: 2, yes: 0 }] }),
  ],
});

function open(
  role: "owner" | "planner" | "project_lead" | "employee" = "planner",
  data: Board | null = week,
  path = "/planning?week=2027-01-11",
) {
  const fake = fakeSupabase({
    user: { id: "u1", email: "planner@dijkman.test" },
    tables: {
      org_members: [membership("a", "Dijkman Events", "company", role)],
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
      org_owner_name: "Ilse Verhoef",
      planning_board: data,
    },
  });
  const router = createMemoryRouter(
    [
      {
        Component: AppLayout,
        children: [
          {
            Component: RequirePlanBoard,
            children: [{ path: "/planning", Component: PlanBoardPage }],
          },
          { path: "/projecten/:id/team", element: <p>Inhuur</p> },
          { path: "/projecten/:id/uitvragen", element: <p>Uitvragen</p> },
        ],
      },
    ],
    { initialEntries: [path] },
  );
  render(<RouterProvider router={router} />);
  return { ...fake, router, user: userEvent.setup() };
}

afterEach(() => {
  resetSessionForTest();
  setSupabaseForTest(undefined);
  document.body.innerHTML = "";
  localStorage.clear();
  sessionStorage.clear();
});

const page = () =>
  document.querySelector<HTMLElement>('[data-page="plan-board"]')!;

describe("J5 Het Planbord", () => {
  it("reads the week from the address with planning_board, and calls nothing else that changes", async () => {
    const { calls, writes } = open();
    await screen.findByText("Wat open is");
    expect(writes).toEqual([]);
    const board = calls.filter((c) => c.name === "planning_board");
    expect(board[0]!.args).toEqual({
      p_org: "a",
      p_from: "2027-01-11",
      p_to: "2027-01-17",
    });
    // The shell reads its own counters; the page calls planning_board and nothing else.
    expect([...new Set(calls.map((c) => c.name))].sort()).toEqual([
      "admin_step",
      "my_conversations_unread",
      "notification_count",
      "planning_board",
      "signing_waiting",
    ]);
    // No primary action: nothing on the board changes anything.
    expect(
      within(page()).queryByRole("button", {
        name: /^(Opslaan|Inplannen|Bevestigen)$/,
      }),
    ).toBeNull();
  });

  it("the count reads in one line, with its ? and a clash only when there is one", async () => {
    open();
    const count = await waitFor(() => {
      const el = document.querySelector("[data-count]");
      expect(el).toBeTruthy();
      return el!;
    });
    expect(count.textContent).toContain(
      "2 projecten in deze week · 7 plekken · 4 bezet · 3 open, waarvan 2 gevraagd · 1 botsing",
    );
  });

  it("Wat open is: the clash first with Oplossen bij the voorlopig place, then the open places per bundle", async () => {
    const { router, user } = open();
    const list = await screen.findByRole("region", { name: /Wat open is/ });
    const lines = within(list).getAllByRole("listitem");
    expect(lines.map((l) => l.getAttribute("data-open-line"))).toEqual(["clash", "open", "open"]);
    const clash = lines[0]!;
    expect(clash.textContent).toContain("Eva de Vries staat op ma 11 jan bij Festival Noord");
    expect(within(clash).getByRole("link", { name: "Oplossen bij Festival Noord" }).getAttribute("href")).toBe(
      "/projecten/p2/team?shift=s2",
    );
    expect(within(clash).getByRole("link", { name: "of bij Andre Rieu" }).getAttribute("href")).toBe(
      "/projecten/p1/team?shift=s1",
    );
    const asked = lines.find((l) => l.textContent?.includes("Afbouw"))!;
    expect(asked.textContent).toContain("2 gevraagd, wacht op antwoord");
    await user.click(within(asked).getByRole("link", { name: "Naar Uitvragen" }));
    await waitFor(() => expect(router.state.location.pathname).toBe("/projecten/p1/uitvragen"));
  });

  it("per person: a band per group, vast filled and voorlopig dashed, kan only at own people", async () => {
    open();
    await screen.findByText("Wat open is");
    const groups = [...document.querySelectorAll("[data-day-grid-group]")].map((g) => g.textContent);
    expect(groups).toEqual(["Eigen medewerkers", "Zzp'ers", "Via Ilse Verhoef"]);
    const firm = document.querySelector('[data-entry="a1"] [data-day-grid-entry]')!;
    expect(firm.getAttribute("data-day-grid-entry")).toBe("firm");
    expect(firm.getAttribute("title")).toBe("Andre Rieu · Opbouw 08:00 tot 17:00 · Stagehand · Vast");
    expect(document.querySelector('[data-entry="a4"] [data-day-grid-entry]')!.getAttribute("data-day-grid-entry")).toBe(
      "provisional",
    );
    // Crew of a supplier never has a clash mark.
    expect(document.querySelector('[data-entry="a3"] [data-grid-mark=""]')).toBeNull();
    expect(document.querySelector('[data-entry="a1"] [data-grid-mark]')).toBeTruthy();
    // Bram stands nowhere: kan on his free days, not on the 13th, when his own agenda is busy.
    const bram = [...document.querySelectorAll("tbody tr")].find((r) => r.textContent?.includes("Bram Akkers"))!;
    expect(bram.querySelectorAll("[data-cell-free]")).toHaveLength(6);
    const sven = [...document.querySelectorAll("tbody tr")].find((r) => r.textContent?.includes("Sven Rigging"))!;
    expect(sven.querySelectorAll("[data-cell-free]")).toHaveLength(0);
    expect(sven.textContent).toContain("zzp'er");
    // Every place reads as the person has it: his own times in the cell and in Per dag.
    expect(document.querySelector('[data-entry="a4"] [data-day-grid-entry]')!.getAttribute("title")).toContain(
      "07:00 tot 13:00",
    );
    expect(document.querySelector('[data-day-person="a4"]')!.textContent).toContain("07:00 tot 13:00");
    // A change nobody answered: the clock in the cell and the words in its title; the place stays vast.
    const kim = document.querySelector('[data-entry="a3"] [data-day-grid-entry]')!;
    expect(kim.getAttribute("data-day-grid-entry")).toBe("firm");
    expect(kim.querySelector('[data-grid-mark="quiet"]')).toBeTruthy();
    expect(kim.getAttribute("title")).toContain("Vast · gewijzigd, nog geen antwoord");
    expect(document.querySelector('[data-entry="a1"] [data-grid-mark="quiet"]')).toBeNull();
    expect(document.querySelector('[data-legend="person"]')!.textContent).toContain("Gewijzigd, nog geen antwoord");
  });

  it("Alleen botsingen keeps the people with a clash, and puts ?toon= in the address", async () => {
    const { router, user } = open();
    await screen.findByText("Wat open is");
    await user.click(screen.getByRole("combobox", { name: "Tonen" }));
    await user.click(await screen.findByRole("option", { name: "Alleen botsingen" }));
    await waitFor(() => expect(router.state.location.search).toContain("toon=botsing"));
    const names = [...document.querySelectorAll("tbody th[scope=row]")].map((th) => th.textContent);
    expect(names.some((n) => n?.includes("Eva de Vries"))).toBe(true);
    expect(names.some((n) => n?.includes("Sven Rigging"))).toBe(false);
  });

  it("no green or orange, and never a price", async () => {
    open();
    await screen.findByText("Wat open is");
    expect(page().innerHTML).not.toMatch(/(green|orange|success|warning)-/);
    expect(page().textContent).not.toMatch(/€/);
  });

  it("an empty week says so, with the way to Projecten", async () => {
    open("owner", board());
    expect(await screen.findByText("Geen projecten in deze week")).toBeTruthy();
    expect(
      screen.getByRole("link", { name: "Naar Projecten" }).getAttribute("href"),
    ).toBe("/projecten");
  });

  it("all filled and nobody twice: the notice says it", async () => {
    open(
      "owner",
      board({
        shifts: [
          shift("s1", "2027-01-11", [
            person("a1"),
            person("a2", { personKey: "m:m2", name: "Bram Akkers" }),
          ]),
        ],
      }),
    );
    expect(
      await screen.findByText(
        "Alle plekken zijn bezet en niemand staat dubbel.",
      ),
    ).toBeTruthy();
    expect(screen.queryByText("Wat open is")).toBeNull();
  });

  it("a project lead and an employee get Geen toegang, and the board is not read", async () => {
    for (const role of ["project_lead", "employee"] as const) {
      const { calls } = open(role);
      expect(await screen.findByText("Hier staat een hek voor")).toBeTruthy();
      expect(calls.some((c) => c.name === "planning_board")).toBe(false);
      document.body.innerHTML = "";
      resetSessionForTest();
    }
  });
});
