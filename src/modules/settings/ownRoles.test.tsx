// H8 Onze rollen (step 2.3, ARCHITECTUUR 3.63), inside the shell of the app, with a pretend Supabase.
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import AppLayout from "~/app/AppLayout";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import WorkRolePage from "~/modules/projects/pages/WorkRolePage";
import RolesPage from "~/modules/settings/pages/RolesPage";
import { fakeSupabase, membership } from "~/test/fakeSupabase";

const user = { id: "u1", email: "sanne@podiumbouw.nl" };
const types = [
  {
    key: "vca_basic",
    name: { nl: "VCA Basis" },
    group_key: "safety",
    typical_validity_months: 120,
    legal_note: null,
    legal_source_url: null,
    sort_order: 1,
    is_active: true,
  },
  {
    key: "forklift",
    name: { nl: "Heftruck" },
    group_key: "equipment",
    typical_validity_months: null,
    legal_note: null,
    legal_source_url: null,
    sort_order: 2,
    is_active: true,
  },
  {
    key: "other",
    name: { nl: "Anders" },
    group_key: "other",
    typical_validity_months: null,
    legal_note: null,
    legal_source_url: null,
    sort_order: 9,
    is_active: true,
  },
];

function open({ role = "planner", rpc = {} as Record<string, unknown> } = {}) {
  const fake = fakeSupabase({
    user,
    tables: {
      org_members: [membership("a", "Podiumbouw Noord", "company", role)],
      certificate_types: types,
      example_roles: [
        {
          key: "rigger",
          name: { nl: "Rigger" },
          sort_order: 1,
          is_active: true,
          example_role_certificates: [{ type_key: "vca_basic" }],
        },
        {
          key: "forklift_driver",
          name: { nl: "Heftruckchauffeur" },
          sort_order: 2,
          is_active: true,
          example_role_certificates: [{ type_key: "forklift" }],
        },
      ],
    },
    rpc: {
      admin_step: "none",
      work_roles_overview: [
        {
          id: "w1",
          name: "Ploegleider",
          example_key: null,
          certificates: [{ type_key: "vca_basic", custom_name: null }],
          used_on: 3,
          has_answers: true,
        },
      ],
      save_work_role: [{ outcome: "ok", id: "w2" }],
      archive_work_role: "ok",
      adopt_example_role: "w3",
      ...rpc,
    },
  });
  const router = createMemoryRouter(
    [
      {
        Component: AppLayout,
        children: [
          { path: "/instellingen/rollen", Component: RolesPage },
          { path: "/instellingen/rollen/*", Component: () => null },
        ],
      },
    ],
    {
      initialEntries: ["/instellingen/rollen"],
    },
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

describe("H8 Onze rollen", () => {
  it("shows the roles with their requirements, how often they were used and the answers; the examples; the kinds", async () => {
    open();
    const row = (await screen.findByText("Ploegleider")).closest(
      "[data-work-role]",
    )!.parentElement!.parentElement as HTMLElement;
    expect(within(row).getByText("VCA Basis")).toBeTruthy();
    expect(screen.getByText("Gebruikt op 3 projecten")).toBeTruthy();
    expect(screen.getByText("Met antwoorden als voorstel")).toBeTruthy();
    expect(screen.getByText("Voorbeeldrollen")).toBeTruthy();
    expect(screen.getByText(/Een begin, geen voorschrift/)).toBeTruthy();
    expect(screen.getByText("Soorten certificaten")).toBeTruthy();
    expect(document.body.textContent).not.toMatch(/€/);
  });

  it("Rol toevoegen and a row open the page of the role; Wijzigen in Meer too (O.48)", async () => {
    const page = open();
    expect((await screen.findByRole("link", { name: "Rol toevoegen" })).getAttribute("href")).toBe("/instellingen/rollen/nieuw");
    expect(screen.getByRole("link", { name: /Ploegleider/ }).getAttribute("href")).toBe("/instellingen/rollen/w1");
    await page.user.click(screen.getAllByRole("button", { name: "Meer" })[0]!);
    await page.user.click(screen.getByRole("menuitem", { name: "Wijzigen" }));
    await waitFor(() => expect(page.router.state.location.pathname).toBe("/instellingen/rollen/w1"));
  });

  it("takes an example over; a name that is there already is said", async () => {
    const page = open({
      rpc: {
        adopt_example_role: new Error(
          "duplicate key value violates unique constraint",
        ),
      },
    });
    await screen.findByText("Heftruckchauffeur");
    await page.user.click(
      screen.getAllByRole("button", { name: "Overnemen" })[1]!,
    );
    expect(
      await screen.findByText(/Bij Onze rollen staat al een rol met deze naam/),
    ).toBeTruthy();
    expect(
      page.calls.find((c) => c.name === "adopt_example_role")?.args,
    ).toMatchObject({ target_org: "a", example: "forklift_driver" });
  });

  it("an example whose name is already one of ours is not offered again", async () => {
    open({
      rpc: {
        work_roles_overview: [
          {
            id: "w9",
            name: "rigger",
            example_key: "rigger",
            certificates: [],
            used_on: 0,
            has_answers: false,
          },
        ],
      },
    });
    await screen.findByText("rigger");
    expect(document.querySelector("[data-example=rigger]")).toBeNull();
    expect(
      document.querySelector("[data-example=forklift_driver]"),
    ).toBeTruthy();
    expect(screen.getByText("Gebruikt op 0 projecten")).toBeTruthy();
  });

  it("a project lead reads the list and changes nothing", async () => {
    open({ role: "project_lead" });
    await screen.findByText("Ploegleider");
    expect(
      screen.getByText(/Wijzigen doet de eigenaar of een planner/),
    ).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Rol toevoegen" })).toBeNull();
    expect(screen.queryByRole("link", { name: /Ploegleider/ })).toBeNull();
    expect(screen.queryByRole("button", { name: "Overnemen" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Meer" })).toBeNull();
  });
});

describe("H8 Een rol in Onze rollen (O.48)", () => {
  const q = (id: string, n: number) => ({
    id,
    sort_order: n,
    viewpoint_name: `Gezichtspunt ${n}`,
    question: `Vraag over het werk ${n}`,
    help: null,
    options: [
      { value: "a", label: `Situatie A${n}` },
      { value: "b", label: `Situatie B${n}` },
      { value: "c", label: `Situatie C${n}` },
    ],
    review_at_completion: false,
    hints: [],
    version: "2027.1",
    source_note: "Afwegingskader",
    source_url: null,
    last_checked_at: "2026-12-10",
  });

  function openRole(rpc: Record<string, unknown> = {}) {
    const fake = fakeSupabase({
      user,
      tables: { org_members: [membership("a", "Podiumbouw Noord", "company", "planner")], certificate_types: types },
      rpc: {
        admin_step: "none",
        work_roles_overview: [
          {
            id: "w1",
            name: "Ploegleider",
            example_key: null,
            certificates: [{ type_key: "vca_basic", custom_name: null }],
            used_on: 1,
            has_answers: true,
            answers: [{ question_id: "q1", value: "a", note: null }],
          },
        ],
        role_questions: [q("q1", 1), q("q2", 2)],
        work_role_projects: [],
        save_work_role: [{ outcome: "ok", id: "w1" }],
        ...rpc,
      },
    });
    const router = createMemoryRouter(
      [
        {
          Component: AppLayout,
          children: [
            { path: "/instellingen/rollen", Component: () => null },
            { path: "/instellingen/rollen/:roleId", Component: WorkRolePage },
          ],
        },
      ],
      { initialEntries: ["/instellingen/rollen/w1"] },
    );
    render(<RouterProvider router={router} />);
    return { ...fake, router, user: userEvent.setup() };
  }

  it("saves the name, the certificates and the changed answer in one call, then goes back to Onze rollen", async () => {
    const page = openRole();
    const name = await screen.findByRole("textbox", { name: "Naam" });
    expect(screen.queryByRole("textbox", { name: "Per shift" })).toBeNull();
    expect(screen.getByText(/Op 1 project blijft de oude versie staan/)).toBeTruthy();
    await page.user.clear(name);
    await page.user.type(name, "Voorman");
    const second = document.querySelector('[data-question="2"]') as HTMLElement;
    await page.user.click(within(second).getByRole("button", { name: "Beantwoorden" }));
    await page.user.click(within(second).getByRole("radio", { name: /Situatie B2/ }));
    await page.user.click(screen.getByRole("button", { name: /Opslaan/ }));
    await waitFor(() => expect(page.router.state.location.pathname).toBe("/instellingen/rollen"));
    expect(page.calls.find((c) => c.name === "save_work_role")?.args).toMatchObject({
      p_org: "a",
      p_role: "w1",
      p_name: "Voorman",
      p_certificates: [{ type_key: "vca_basic", custom_name: null }],
      p_answers: [{ question_id: "q2", value: "b", note: null }],
    });
  });

  it("says it at the name when Onze rollen has that name already, and stays", async () => {
    const page = openRole({ save_work_role: [{ outcome: "name_taken", id: null }] });
    const name = await screen.findByRole("textbox", { name: "Naam" });
    await page.user.type(name, " 2");
    await page.user.click(screen.getByRole("button", { name: /Opslaan/ }));
    expect(await screen.findByText(/staat al een rol met deze naam/)).toBeTruthy();
    expect(page.router.state.location.pathname).toBe("/instellingen/rollen/w1");
  });
});
