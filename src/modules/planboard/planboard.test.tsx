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
import { board, person, shift } from "~/modules/planboard/fixtures.test-data";
import PlanBoardPage from "~/modules/planboard/pages/PlanBoardPage";
import { fakeSupabase, membership } from "~/test/fakeSupabase";

const week = board({
  shifts: [
    shift("s1", "2027-01-11", [
      person("a1", {
        clash: {
          kind: "own_project",
          projectId: "p2",
          projectName: "Festival Noord",
        },
      }),
    ]),
    shift(
      "s2",
      "2027-01-11",
      [
        person("a2", {
          roleId: "r2",
          clash: {
            kind: "own_project",
            projectId: "p1",
            projectName: "Andre Rieu",
          },
        }),
      ],
      { projectId: "p2", needs: [{ roleId: "r2", count: 1, inquired: 0 }] },
    ),
    shift("s3", "2027-01-12", [
      person("a3", {
        kind: "crew",
        state: "crew",
        personKey: "c:Kim",
        name: "Kim Crew",
        clash: { kind: "busy" },
      }),
      person("a4", {
        kind: "booking",
        state: "accepted",
        personKey: "b:z1",
        name: "Sven Rigging",
      }),
    ]),
  ],
});

function open(
  role: "owner" | "planner" | "project_lead" | "employee" = "planner",
  data: Board | null = week,
  path = "/planning?week=2027-01-11",
) {
  const fake = fakeSupabase({
    user: { id: "u1", email: "petra@podium.nl" },
    tables: {
      org_members: [membership("a", "Meers EventSupport", "company", role)],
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
      org_owner_name: "Pascal Meers",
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

  it("the count reads in words", async () => {
    open();
    expect(
      await screen.findByText(
        "2 projecten, 5 plekken, 4 bezet, 0 gevraagd, 1 open, 1 botsing",
      ),
    ).toBeTruthy();
  });

  it("Naar Inplannen opens Inplannen of the project with ?shift=", async () => {
    const { router, user } = open();
    const list = await screen.findByRole("region", { name: /Wat open is/ });
    const lines = within(list).getAllByRole("listitem");
    const openLine = lines.find(
      (l) => l.getAttribute("data-open-line") === "open",
    )!;
    const link = within(openLine).getByRole("link", { name: "Naar Inplannen" });
    expect(link.getAttribute("href")).toBe("/projecten/p1/team?shift=s1");
    await user.click(link);
    await waitFor(() =>
      expect(router.state.location.pathname).toBe("/projecten/p1/team"),
    );
    expect(router.state.location.search).toBe("?shift=s1");
  });

  it("a clash between two own places lets the planner choose which to open", async () => {
    const { user } = open();
    const list = await screen.findByRole("region", { name: /Wat open is/ });
    const clash = within(list)
      .getAllByRole("listitem")
      .find((l) => l.getAttribute("data-open-line") === "clash")!;
    expect(clash.textContent).toContain("Botsing bij Eva de Vries, Stagehand");
    await user.click(
      within(clash).getByRole("button", { name: "Naar Inplannen" }),
    );
    const dialog = await screen.findByRole("dialog", {
      name: "Welk project open je?",
    });
    const links = within(dialog).getAllByRole("link");
    expect(links.map((l) => l.getAttribute("href"))).toEqual([
      "/projecten/p1/team?shift=s1",
      "/projecten/p2/team?shift=s2",
    ]);
  });

  it("crew of a supplier never has a clash mark, only its word", async () => {
    open();
    await screen.findByText("Wat open is");
    const crewRow = document.querySelector('[data-board-group="crew"]')!;
    expect(crewRow.textContent).toContain("Kim Crew");
    expect(crewRow.textContent).toContain("Crew van een leverancier");
    expect(crewRow.querySelector("[data-clash]")).toBeNull();
    // The own person who stands twice has the mark with its word.
    const staff = document.querySelector('[data-board-group="staff"]')!;
    expect(staff.querySelector("[data-clash='own_project']")).toBeTruthy();
    expect(staff.textContent).toContain(
      "Staat op deze tijd al op Festival Noord",
    );
    // The own person without a shift this week stands there too.
    expect(staff.textContent).toContain("Bram Akkers");
    expect(staff.textContent).toContain("Deze week nog nergens ingepland");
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
