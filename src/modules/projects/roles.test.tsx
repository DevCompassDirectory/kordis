// E4.6, E11 Rollen (step 2.3, ARCHITECTUUR 3.63), inside the shell of the app, with a pretend Supabase.
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import AppLayout from "~/app/AppLayout";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import ProjectPage from "~/modules/projects/pages/ProjectPage";
import ProjectRoleNewPage from "~/modules/projects/pages/ProjectRoleNewPage";
import ProjectRolePage from "~/modules/projects/pages/ProjectRolePage";
import ProjectRolesTab from "~/modules/projects/pages/ProjectRolesTab";
import { fakeSupabase, membership } from "~/test/fakeSupabase";
import { pickOption } from "~/test/pickOption";

const user = { id: "u1", email: "sanne@podiumbouw.nl" };
const project = {
  id: "p1",
  org_id: "a",
  name: "Festival Noord",
  reference: null,
  starts_on: "2099-06-10",
  ends_on: "2099-06-14",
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
    legal_note: {
      nl: "Een werkgever moet zorgen dat de bestuurder deskundig is.",
    },
    legal_source_url: "https://wetten.overheid.nl/x",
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
const roleRow = {
  id: "r1",
  name: "Rigger",
  headcount: 4,
  hired: 1,
  starts_on: "2099-06-11",
  ends_on: "2099-06-13",
  country_code: "DE",
  certificates: [
    { type_key: "vca_basic", custom_name: null },
    { type_key: "other", custom_name: "Eigen pas" },
  ],
  answered: 8,
  proposals: 0,
  questions: 11,
  has_invites: true,
};
const detail = (extra: Record<string, unknown> = {}) => ({
  id: "r1",
  project_id: "p1",
  hiring_org_id: "a",
  name: "Rigger",
  headcount: 4,
  starts_on: "2099-06-11",
  ends_on: "2099-06-13",
  country_code: "NL",
  certificates: [{ type_key: "vca_basic", custom_name: null }],
  answers: [{ question_id: "q2", value: "b", note: null, is_proposal: true }],
  has_invites: false,
  invited: 0,
  locked_dossiers: 0,
  work_role_listed: false,
  from_example: false,
  ...extra,
});
const question = (
  id: string,
  n: number,
  extra: Record<string, unknown> = {},
) => ({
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
  ...extra,
});

function open(
  path: string,
  { role = "planner", rpc = {} as Record<string, unknown> } = {},
) {
  const fake = fakeSupabase({
    user,
    tables: {
      org_members: [membership("a", "Podiumbouw Noord", "company", role)],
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
      certificate_types: types,
      example_roles: [
        {
          key: "stagehand",
          name: { nl: "Stagehand" },
          sort_order: 1,
          is_active: true,
          example_role_certificates: [],
        },
        { key: "rigger", name: { nl: "Rigger" }, sort_order: 2, is_active: true, example_role_certificates: [] },
      ],
    },
    rpc: {
      admin_step: "none",
      project_detail: [project],
      project_roles_overview: [roleRow],
      project_role_detail: [detail()],
      project_role_questions: [
        question("q1", 1),
        question("q2", 2, { review_at_completion: true }),
      ],
      project_role_choices: [
        {
          id: "w1",
          name: "Ploegleider",
          certificates: [{ type_key: "vca_basic", custom_name: null }],
          answered: 11,
          last_project: "Lowlands Opbouw",
        },
      ],
      add_project_roles: 2,
      create_project_role: "r9",
      save_project_role: "ok",
      remove_project_role: "ok",
      add_role_requirement: [{ outcome: "ok", notified: 2 }],
      answer_role_question: "ok",
      keep_work_role: "ok",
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
              { path: "rollen", Component: ProjectRolesTab },
              { path: "rollen/nieuw", Component: ProjectRoleNewPage },
              { path: "rollen/:roleId", Component: ProjectRolePage },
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
  resetSessionForTest();
  setSupabaseForTest(undefined);
  document.body.innerHTML = "";
  localStorage.clear();
  sessionStorage.clear();
});

describe("E4.6 Rollen", () => {
  it("lists each role with how many per shift, the requirements and the open questions; no price", async () => {
    open("/projecten/p1/rollen");
    const link = await screen.findByRole("link", { name: "Rigger" });
    expect(link.getAttribute("href")).toBe("/projecten/p1/rollen/r1");
    expect(screen.getByText(/^4 per shift/)).toBeTruthy();
    const labels = document.querySelector("[data-certificates]") as HTMLElement;
    expect(await within(labels).findByText("VCA Basis")).toBeTruthy();
    expect(within(labels).getByText("Eigen pas")).toBeTruthy();
    expect(screen.getByText("3 vragen na te lopen")).toBeTruthy();
    expect(document.body.textContent).not.toMatch(/€/);
  });

  it("Rol toevoegen: more roles at once, with what comes along; the button counts", async () => {
    const page = open("/projecten/p1/rollen");
    await page.user.click(await screen.findByRole("button", { name: "Rol toevoegen" }));
    const dialog = screen.getByRole("dialog");
    const own = await within(dialog).findByRole("checkbox", { name: /Ploegleider/ });
    expect((own as HTMLInputElement).checked).toBe(false);
    expect(within(dialog).getByText("Lowlands Opbouw · VCA Basis · 11 vragen beantwoord")).toBeTruthy();
    expect((within(dialog).getByRole("button", { name: "Rollen toevoegen" }) as HTMLButtonElement).disabled).toBe(true);
    // The examples are folded away: there are roles of its own. An example that stands on the project is left out.
    expect(within(dialog).getByText("Voorbeelden van Kordis").closest("details")!.open).toBe(false);
    expect(within(dialog).queryByRole("checkbox", { name: /^Rigger/, hidden: true })).toBeNull();
    await page.user.click(own);
    await page.user.click(within(dialog).getByText("Voorbeelden van Kordis"));
    await page.user.click(within(dialog).getByRole("checkbox", { name: /Stagehand/ }));
    await page.user.click(within(dialog).getByRole("button", { name: "2 rollen toevoegen" }));
    expect(await screen.findByText("Ploegleider en Stagehand staan bij Rollen. Zet ze met + Rol op een shift.")).toBeTruthy();
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(page.calls.find((c) => c.name === "add_project_roles")?.args).toEqual({ p_project: "p1", p_org: "a", p_own: ["w1"], p_examples: ["stagehand"] });
  });

  it("Rol toevoegen opens from the address too, for a shift without roles left; closing clears it", async () => {
    const page = open("/projecten/p1/rollen?rol=toevoegen");
    await page.user.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Annuleren" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(page.router.state.location.search).toBe("");
  });

  it("Rol toevoegen: searching finds an example too, and a choice stays when it is out of sight", async () => {
    const page = open("/projecten/p1/rollen");
    await page.user.click(await screen.findByRole("button", { name: "Rol toevoegen" }));
    const dialog = screen.getByRole("dialog");
    await page.user.click(await within(dialog).findByRole("checkbox", { name: /Ploegleider/ }));
    await page.user.type(within(dialog).getByLabelText("Zoek een rol"), "stage");
    expect(within(dialog).queryByRole("checkbox", { name: /Ploegleider/ })).toBeNull();
    expect(within(dialog).getByText("Voorbeelden van Kordis").closest("details")!.open).toBe(true);
    expect(within(dialog).getByRole("button", { name: "1 rol toevoegen" })).toBeTruthy();
    await page.user.type(within(dialog).getByLabelText("Zoek een rol"), "xyz");
    expect(within(dialog).getByText("Geen rol met die naam.")).toBeTruthy();
  });

  it("Rol toevoegen: when it fails the window stays, with the choice", async () => {
    const page = open("/projecten/p1/rollen", { rpc: { add_project_roles: new Error("nee") } });
    await page.user.click(await screen.findByRole("button", { name: "Rol toevoegen" }));
    const own = await screen.findByRole("checkbox", { name: /Ploegleider/ });
    await page.user.click(own);
    await page.user.click(screen.getByRole("button", { name: "1 rol toevoegen" }));
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect((own as HTMLInputElement).checked).toBe(true);
  });

  it("without roles: what a role is, with the examples open and the way to a new one", async () => {
    const page = open("/projecten/p1/rollen", { rpc: { project_roles_overview: [], project_role_choices: [] } });
    expect(await screen.findByText("Welke rollen heb je nodig?")).toBeTruthy();
    await page.user.click(screen.getByRole("button", { name: "Rol toevoegen" }));
    expect(await screen.findByRole("checkbox", { name: /Stagehand/ })).toBeTruthy();
    await page.user.click(screen.getByRole("link", { name: "Een nieuwe rol maken" }));
    expect(await screen.findByLabelText("Naam")).toBeTruthy();
    expect(page.router.state.location.pathname).toBe("/projecten/p1/rollen/nieuw");
  });

  it("a role with people invited is not removed, and says why", async () => {
    const page = open("/projecten/p1/rollen", {
      rpc: { remove_project_role: "invited" },
    });
    await screen.findByRole("link", { name: "Rigger" });
    // The last Meer is that of the role; the first is that of the project.
    await page.user.click(
      screen.getAllByRole("button", { name: "Meer" }).at(-1)!,
    );
    await page.user.click(
      screen.getByRole("menuitem", { name: "Rol verwijderen" }),
    );
    await page.user.click(
      within(screen.getByRole("dialog")).getByRole("button", {
        name: "Rol verwijderen",
      }),
    );
    expect(
      await screen.findByText(
        "Deze rol is niet te verwijderen: er zijn mensen op uitgenodigd.",
      ),
    ).toBeTruthy();
  });
});

describe("E11 Nieuwe rol", () => {
  it("asks a name and a period within the project; then saves with the requirements and opens the role", async () => {
    const page = open("/projecten/p1/rollen/nieuw");
    await page.user.click(
      await screen.findByRole("button", { name: "Rol toevoegen" }),
    );
    expect(screen.getByText("Vul dit in.")).toBeTruthy();
    await page.user.type(screen.getByLabelText("Naam"), "Ploegleider");
    const to = screen.getByLabelText("Laatste dag");
    // The fields stand on two equal columns, so their right edges line up (rule 12): the number and the
    // country as wide as the first day, never over the whole card.
    const days = screen.getByLabelText("Eerste dag").closest(".grid")!;
    expect(days.className).toContain("sm:grid-cols-2");
    expect(days.contains(to)).toBe(true);
    expect(
      screen.getByLabelText("Werkland").closest(".grid")?.className,
    ).toContain("sm:grid-cols-2");
    expect(
      screen
        .getByLabelText("Aantal mensen")
        .closest('[class~="sm:w-[calc(50%-0.5rem)]"]'),
    ).toBeTruthy();
    await page.user.clear(to);
    await page.user.type(to, "2099-06-20");
    await page.user.click(
      screen.getByRole("button", { name: "Rol toevoegen" }),
    );
    expect(
      screen.getByText(
        "De periode van de rol valt buiten die van het project.",
      ),
    ).toBeTruthy();
    await page.user.clear(to);
    await page.user.type(to, "2099-06-12");
    await page.user.click(screen.getByRole("checkbox", { name: "VCA Basis" }));
    await page.user.type(
      screen.getByLabelText("Naam van het certificaat"),
      "Eigen pas",
    );
    await page.user.click(screen.getByRole("button", { name: "Anders" }));
    expect(screen.getByRole("checkbox", { name: "Eigen pas" })).toBeTruthy();
    expect(
      screen.getByText(/Wat de wet hierover zegt: Een werkgever moet zorgen/),
    ).toBeTruthy();
    await page.user.click(
      screen.getByRole("button", { name: "Rol toevoegen" }),
    );
    await waitFor(() =>
      expect(page.router.state.location.pathname).toBe(
        "/projecten/p1/rollen/r9",
      ),
    );
    expect(
      page.calls.find((c) => c.name === "create_project_role")?.args,
    ).toMatchObject({
      p_source: "new",
      p_name: "Ploegleider",
      p_headcount: 1,
      p_starts: "2099-06-10",
      p_ends: "2099-06-12",
      p_country: "NL",
      p_certificates: [
        { type_key: "vca_basic", custom_name: null },
        { type_key: "other", custom_name: "Eigen pas" },
      ],
    });
  });
});

describe("E11 De rol", () => {
  it("Klaar wanneer (BOUWPLAN 2.3): after inviting, name, period, country and requirements are fixed; adding a requirement can", async () => {
    const page = open("/projecten/p1/rollen/r1", {
      rpc: { project_role_detail: [detail({ has_invites: true, invited: 2 })] },
    });
    expect(await screen.findByText("Er zijn mensen uitgenodigd")).toBeTruthy();
    // Wijzigen asks only the number now.
    await page.user.click(
      within(
        document.querySelector("[data-role-summary]") as HTMLElement,
      ).getByRole("button", { name: "Wijzigen" }),
    );
    const edit = screen.getByRole("dialog");
    expect(within(edit).getByLabelText("Aantal mensen")).toBeTruthy();
    expect(within(edit).queryByLabelText("Naam")).toBeNull();
    expect(within(edit).queryByLabelText("Laatste dag")).toBeNull();
    expect(edit.querySelector("[data-certificate-picker]")).toBeNull();
    await page.user.click(
      within(edit).getByRole("button", { name: "Annuleren" }),
    );
    await page.user.click(
      screen.getByRole("button", { name: "Eis toevoegen" }),
    );
    const dialog = screen.getByRole("dialog");
    await pickOption(page.user, 
      within(dialog).getByLabelText("Vereiste certificaten"),
      "Heftruck",
    );
    await page.user.click(
      within(dialog).getByRole("button", { name: "Eis toevoegen" }),
    );
    expect(
      await screen.findByText(
        "De eis is toegevoegd. 2 mensen hebben een bericht gekregen.",
      ),
    ).toBeTruthy();
    expect(
      page.calls.find((c) => c.name === "add_role_requirement")?.args,
    ).toMatchObject({ p_role: "r1", p_type: "forklift" });
  });

  it("after inviting the number can change; saving leaves the requirements as they are", async () => {
    const page = open("/projecten/p1/rollen/r1", {
      rpc: { project_role_detail: [detail({ has_invites: true })] },
    });
    await screen.findByText("Er zijn mensen uitgenodigd");
    await page.user.click(
      within(
        document.querySelector("[data-role-summary]") as HTMLElement,
      ).getByRole("button", { name: "Wijzigen" }),
    );
    const number = within(screen.getByRole("dialog")).getByLabelText(
      "Aantal mensen",
    );
    await page.user.clear(number);
    await page.user.type(number, "6");
    await page.user.click(screen.getByRole("button", { name: "Rol opslaan" }));
    await waitFor(() =>
      expect(
        page.calls.find((c) => c.name === "save_project_role")?.args,
      ).toMatchObject({ p_headcount: 6, p_certificates: null }),
    );
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("the role is an overview: the card with Wijzigen, and the way on to hiring for this role", async () => {
    open("/projecten/p1/rollen/r1");
    expect(await screen.findByRole("heading", { name: "Rigger" })).toBeTruthy();
    expect(screen.queryByLabelText("Naam")).toBeNull();
    expect(screen.getByText("4 mensen")).toBeTruthy();
    expect(
      screen.getByText("11-06-2099 tot en met 13-06-2099 · Nederland"),
    ).toBeTruthy();
    expect(
      screen
        .getByRole("link", { name: "Persoon inhuren voor deze rol" })
        .getAttribute("href"),
    ).toBe("/projecten/p1/inhuren?rol=r1");
  });

  it("answers from an earlier role: an overview, Alles klopt confirms them all, Wijzigen opens one question", async () => {
    const page = open("/projecten/p1/rollen/r1");
    const overview = await waitFor(() => {
      const found = document.querySelector("[data-questions-overview]");
      if (!found) throw new Error("no overview yet");
      return found as HTMLElement;
    });
    expect(within(overview).getAllByRole("listitem")).toHaveLength(2);
    expect(within(overview).getByText("Nog niet beantwoord")).toBeTruthy();
    expect(within(overview).getByText("Voorstel")).toBeTruthy();
    expect(document.body.textContent).not.toMatch(
      /direction|zelfstandig|loondienst/i,
    );
    await page.user.click(
      screen.getByRole("button", { name: "Alles klopt voor dit project" }),
    );
    await waitFor(() =>
      expect(
        page.calls.filter((c) => c.name === "answer_role_question").at(-1)
          ?.args,
      ).toMatchObject({ p_question: "q2", p_value: "b" }),
    );
    expect(
      page.calls.filter((c) => c.name === "answer_role_question"),
    ).toHaveLength(1);
    expect(within(overview).queryByText("Voorstel")).toBeNull();
    // Question 1 is still open: Wijzigen shows it on its own screen.
    await page.user.click(
      within(overview).getAllByRole("button", { name: "Wijzigen" })[0]!,
    );
    expect(screen.getByText("Vraag 1 van 2")).toBeTruthy();
    await page.user.click(screen.getByLabelText("Situatie C1"));
    await waitFor(() =>
      expect(
        page.calls.filter((c) => c.name === "answer_role_question").at(-1)
          ?.args,
      ).toMatchObject({ p_question: "q1", p_value: "c" }),
    );
    // The last answer folds the questions away; the button opens the overview again.
    expect(
      await screen.findByText("De elf vragen zijn beantwoord."),
    ).toBeTruthy();
    expect(screen.queryByText("Vraag 1 van 2")).toBeNull();
    await page.user.click(
      screen.getByRole("button", { name: "Antwoorden bekijken" }),
    );
    expect(document.querySelector("[data-questions-overview]")).toBeTruthy();
    await page.user.click(
      screen.getByRole("button", { name: "Antwoorden sluiten" }),
    );
    expect(document.querySelector("[data-questions-overview]")).toBeNull();
  });

  it("a new role without proposals: one question per screen, with the way back to the overview", async () => {
    const page = open("/projecten/p1/rollen/r1", {
      rpc: { project_role_detail: [detail({ answers: [] })] },
    });
    expect(await screen.findByText("Vraag 1 van 2")).toBeTruthy();
    await page.user.click(
      screen.getByRole("button", { name: "Volgende vraag" }),
    );
    expect(screen.getByText("Vraag 2 van 2")).toBeTruthy();
    expect(screen.getByText(/Deze vraag gaat over de afspraak/)).toBeTruthy();
    await page.user.click(
      screen.getByRole("button", { name: "Naar het overzicht" }),
    );
    expect(document.querySelector("[data-questions-overview]")).toBeTruthy();
  });

  it("a role with all questions answered opens with the questions folded away", async () => {
    const answers = ["q1", "q2"].map((id) => ({
      question_id: id,
      value: "a",
      note: null,
      is_proposal: false,
    }));
    const page = open("/projecten/p1/rollen/r1", {
      rpc: { project_role_detail: [detail({ answers })] },
    });
    expect(
      await screen.findByText("De elf vragen zijn beantwoord."),
    ).toBeTruthy();
    expect(screen.queryByText(/Vraag \d van 2/)).toBeNull();
    await page.user.click(
      screen.getByRole("button", { name: "Antwoorden bekijken" }),
    );
    expect(screen.getByText("Vraag 1 van 2")).toBeTruthy();
  });

  it("a planner keeps the role for the company; a name that is there already is said", async () => {
    const page = open("/projecten/p1/rollen/r1", {
      rpc: { keep_work_role: "name_taken" },
    });
    await page.user.click(
      await screen.findByRole("button", {
        name: "Bewaren als rol van ons bedrijf",
      }),
    );
    expect(
      await screen.findByText(/Bij Onze rollen staat al een rol met deze naam/),
    ).toBeTruthy();
  });

  it("a project lead does not keep roles for the company", async () => {
    open("/projecten/p1/rollen/r1", { role: "project_lead" });
    await screen.findByText("Vraag 1 van 2");
    expect(
      screen.queryByRole("button", { name: "Bewaren als rol van ons bedrijf" }),
    ).toBeNull();
  });
});
