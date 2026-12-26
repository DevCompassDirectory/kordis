// H8 Onze rollen (step 2.3, ARCHITECTUUR 3.63), inside the shell of the app, with a pretend Supabase.
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import AppLayout from "~/app/AppLayout";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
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
        children: [{ path: "/instellingen/rollen", Component: RolesPage }],
      },
    ],
    {
      initialEntries: ["/instellingen/rollen"],
    },
  );
  render(<RouterProvider router={router} />);
  return { ...fake, user: userEvent.setup() };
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

  it("adds a role with a name and requirements", async () => {
    const page = open();
    await page.user.click(
      await screen.findByRole("button", { name: "Rol toevoegen" }),
    );
    const dialog = screen.getByRole("dialog");
    await page.user.click(
      within(dialog).getByRole("button", { name: "Opslaan" }),
    );
    expect(within(dialog).getByText("Vul dit in.")).toBeTruthy();
    await page.user.type(
      within(dialog).getByLabelText("Naam"),
      "Lichttechnicus",
    );
    await page.user.click(
      within(dialog).getByRole("checkbox", { name: "Heftruck" }),
    );
    await page.user.click(
      within(dialog).getByRole("button", { name: "Opslaan" }),
    );
    await waitFor(() =>
      expect(
        page.calls.find((c) => c.name === "save_work_role")?.args,
      ).toMatchObject({
        p_org: "a",
        p_role: null,
        p_name: "Lichttechnicus",
        p_certificates: [{ type_key: "forklift", custom_name: null }],
      }),
    );
  });

  it("changing a role used on projects says that those keep the old version", async () => {
    const page = open();
    await screen.findByText("Ploegleider");
    await page.user.click(screen.getAllByRole("button", { name: "Meer" })[0]!);
    await page.user.click(screen.getByRole("menuitem", { name: "Wijzigen" }));
    expect(
      screen.getByText(/Op 3 projecten blijft de oude versie staan/),
    ).toBeTruthy();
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
    expect(screen.queryByRole("button", { name: "Rol toevoegen" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Overnemen" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Meer" })).toBeNull();
  });
});
