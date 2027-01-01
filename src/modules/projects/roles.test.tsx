// E4.6, E11 Rollen (step 2.3, ARCHITECTUUR 3.63), inside the shell of the app, with a pretend Supabase.
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import AppLayout from "~/app/AppLayout";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import JobRolePage from "~/modules/projects/pages/JobRolePage";
import ProjectPage from "~/modules/projects/pages/ProjectPage";
import ProjectRoleNewPage from "~/modules/projects/pages/ProjectRoleNewPage";
import ProjectRolePage from "~/modules/projects/pages/ProjectRolePage";
import ProjectRolesTab from "~/modules/projects/pages/ProjectRolesTab";
import { fakeSupabase, membership } from "~/test/fakeSupabase";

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
  work_role_id: "w1",
  used_on: 3,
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
      answer_role_question: "ok",
      role_questions: [question("q1", 1), question("q2", 2, { review_at_completion: true }), question("q3", 3)],
      work_role_projects: [
        {
          project_id: "p1",
          name: "Festival Noord",
          starts_on: "2099-06-10",
          ends_on: "2099-06-14",
          location_name: "Stadspark",
          city: "Groningen",
          client_confirmed_at: "2099-01-01T10:00:00Z",
          planning_confirmed_at: null,
          places: 8,
          shifts: 2,
        },
      ],
      ...rpc,
    },
  });
  const router = createMemoryRouter(
    [
      {
        Component: AppLayout,
        children: [
          { path: "/klussen/:id/rol/:roleId", Component: JobRolePage },
          { path: "/projecten/:id/rollen/nieuw", Component: ProjectRoleNewPage },
          { path: "/projecten/:id/rollen/:roleId", Component: ProjectRolePage },
          { path: "/dossiers/:id/afronden", Component: () => null },
          {
            path: "/projecten/:id",
            Component: ProjectPage,
            children: [{ path: "rollen", Component: ProjectRolesTab }],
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
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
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
    await page.user.click(screen.getByRole("button", { name: "Verwijderen" }));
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

describe("E11 Een nieuwe rol (O.48)", () => {
  it("starts with question 1 open; a name is enough to save, with the answers and the certificates, then back to Opzet", async () => {
    const page = open("/projecten/p1/rollen/nieuw");
    expect(await screen.findByText("Een rol voor Festival Noord, en daarna in Onze rollen")).toBeTruthy();
    expect(document.querySelector('[data-question="1"]')?.hasAttribute("data-open")).toBe(true);
    const save = screen.getByRole("button", { name: "Rol opslaan" }) as HTMLButtonElement;
    expect(save.disabled).toBe(true);
    expect(screen.getByText("Geef de rol een naam")).toBeTruthy();
    await page.user.type(screen.getByLabelText("Naam"), "Ploegleider");
    expect(save.disabled).toBe(false);
    expect(screen.getByText("0 van 11")).toBeTruthy();
    // A choice closes the question and opens the next one without an answer.
    await page.user.click(screen.getByRole("radio", { name: "Situatie B1" }));
    expect(document.querySelector('[data-question="2"]')?.hasAttribute("data-open")).toBe(true);
    expect(document.querySelector('[data-question="1"]')?.textContent).toContain("Situatie B1");
    // The terms questions say they are looked at again per person.
    expect(screen.getByText(/Deze vraag gaat over de afspraak/)).toBeTruthy();
    expect(screen.getByText("1 van 11")).toBeTruthy();
    await page.user.click(screen.getByRole("button", { name: "VCA Basis" }));
    await page.user.click(screen.getByRole("button", { name: "Anders" }));
    await page.user.type(screen.getByLabelText("Naam van het certificaat"), "Eigen pas");
    await page.user.click(screen.getByRole("button", { name: "Toevoegen" }));
    expect(within(document.querySelector("[data-certificates]") as HTMLElement).getByText("Eigen pas")).toBeTruthy();
    await page.user.click(save);
    await waitFor(() => expect(page.router.state.location.pathname).toBe("/projecten/p1/rollen"));
    expect(page.calls.find((c) => c.name === "create_project_role")?.args).toMatchObject({
      p_source: "new",
      p_name: "Ploegleider",
      p_headcount: 1,
      p_listed: true,
      p_certificates: [
        { type_key: "vca_basic", custom_name: null },
        { type_key: "other", custom_name: "Eigen pas" },
      ],
      p_answers: [{ question_id: "q1", value: "b", note: null }],
    });
    expect(await screen.findByText("Ploegleider staat bij Rollen van Festival Noord, en bij je rollen.")).toBeTruthy();
  });

  it("a name that stands in Onze rollen already is said under the name, and nothing goes", async () => {
    const taken = Object.assign(new Error("name_taken"), { code: "23505" });
    const page = open("/projecten/p1/rollen/nieuw", { rpc: { create_project_role: taken } });
    await page.user.type(await screen.findByLabelText("Naam"), "Rigger");
    await page.user.click(screen.getByRole("button", { name: "Rol opslaan" }));
    expect(await screen.findByText(/Bij Onze rollen staat al een rol met deze naam/)).toBeTruthy();
    expect(page.router.state.location.pathname).toBe("/projecten/p1/rollen/nieuw");
  });

  it("a project lead makes a role for this project only", async () => {
    const page = open("/projecten/p1/rollen/nieuw", { role: "project_lead" });
    expect(await screen.findByText("Een rol voor Festival Noord")).toBeTruthy();
    await page.user.type(screen.getByLabelText("Naam"), "Runner");
    await page.user.click(screen.getByRole("button", { name: "Rol opslaan" }));
    await waitFor(() => expect(page.calls.find((c) => c.name === "create_project_role")?.args).toMatchObject({ p_listed: false }));
  });
});

describe("E11 De rol (O.48)", () => {
  it("is one page: De rol, the certificates, the questions and Komende projecten; nothing changed, nothing to save", async () => {
    open("/projecten/p1/rollen/r1");
    expect(await screen.findByRole("heading", { level: 1, name: "Rigger" })).toBeTruthy();
    expect(screen.getByText("Rol van Podiumbouw Noord · op 3 projecten")).toBeTruthy();
    expect((screen.getByLabelText("Naam") as HTMLInputElement).value).toBe("Rigger");
    expect(screen.getByText("Nog niets veranderd")).toBeTruthy();
    expect((screen.getByRole("button", { name: "Opslaan" }) as HTMLButtonElement).disabled).toBe(true);
    const projects = document.querySelector("[data-role-projects]") as HTMLElement;
    expect(within(projects).getByText("8 plekken in 2 shifts")).toBeTruthy();
    expect(within(projects).getByRole("link").getAttribute("href")).toBe("/projecten/p1");
    // No period, no country, no way to hire here: that is Opzet and Uitvragen.
    expect(screen.queryByLabelText("Eerste dag")).toBeNull();
    expect(screen.queryByText("Persoon inhuren voor deze rol")).toBeNull();
  });

  it("a proposal from an earlier project opens with its answer chosen; Klopt checks it; Opslaan sends everything at once", async () => {
    const page = open("/projecten/p1/rollen/r1");
    await screen.findByText("Vraag over het werk 2");
    const second = document.querySelector('[data-question="2"]') as HTMLElement;
    expect(within(second).getByText("Na te lopen")).toBeTruthy();
    expect(screen.getByText("1 na te lopen")).toBeTruthy();
    await page.user.click(within(second).getByRole("button", { name: "Wijzigen" }));
    expect((screen.getByRole("radio", { name: "Situatie B2" }) as HTMLInputElement).checked).toBe(true);
    await page.user.click(within(second).getByRole("button", { name: "Klopt" }));
    expect(within(second).queryByText("Na te lopen")).toBeNull();
    // Nothing left to check: Alles klopt goes.
    expect(screen.queryByRole("button", { name: "Alles klopt" })).toBeNull();
    const perShift = screen.getByLabelText("Per shift");
    // The field keeps at least 1, so the number is chosen and typed over.
    await page.user.tripleClick(perShift);
    await page.user.keyboard("6");
    expect(screen.getByText("2 wijzigingen")).toBeTruthy();
    await page.user.click(screen.getByRole("button", { name: "Opslaan (2)" }));
    await waitFor(() => expect(page.router.state.location.pathname).toBe("/projecten/p1/rollen"));
    expect(page.calls.find((c) => c.name === "save_project_role")?.args).toMatchObject({
      p_role: "r1",
      p_name: "Rigger",
      p_headcount: 6,
      p_certificates: [{ type_key: "vca_basic", custom_name: null }],
      p_answers: [{ question_id: "q2", value: "b", note: null }],
    });
    expect(page.calls.some((c) => c.name === "answer_role_question")).toBe(false);
  });

  it("Alles klopt checks every proposal with its answer, without opening a question; Opslaan sends them", async () => {
    const page = open("/projecten/p1/rollen/r1");
    await screen.findByText("Vraag over het werk 2");
    await page.user.click(screen.getByRole("button", { name: "Alles klopt" }));
    expect(screen.queryByText("Na te lopen")).toBeNull();
    expect(screen.getByText("1 wijziging")).toBeTruthy();
    await page.user.click(screen.getByRole("button", { name: "Opslaan (1)" }));
    await waitFor(() =>
      expect(page.calls.find((c) => c.name === "save_project_role")?.args).toMatchObject({
        p_answers: [{ question_id: "q2", value: "b", note: null }],
      }),
    );
  });

  it("sent here by Afronden: Opslaan opens Afronden of that person again, not Opzet (0140)", async () => {
    const page = open("/projecten/p1/rollen/r1?afronden=b1", { rpc: { open_dossier: { code: "ok", dossierId: "d1" } } });
    await screen.findByText("Vraag over het werk 2");
    await page.user.click(screen.getByRole("button", { name: "Alles klopt" }));
    await page.user.click(screen.getByRole("button", { name: "Opslaan (1)" }));
    await waitFor(() => expect(page.calls.find((c) => c.name === "open_dossier")?.args).toEqual({ p_booking: "b1" }));
    await waitFor(() => expect(page.router.state.location.pathname).toBe("/dossiers/d1/afronden"));
  });

  it("once people are invited the name stays and a certificate that stood keeps no ×; adding one can", async () => {
    const page = open("/projecten/p1/rollen/r1", {
      rpc: { project_role_detail: [detail({ has_invites: true, invited: 2 })] },
    });
    expect(await screen.findByText(/De naam staat in hun uitnodiging/)).toBeTruthy();
    expect((screen.getByLabelText("Naam") as HTMLInputElement).readOnly).toBe(true);
    expect(screen.queryByRole("button", { name: "VCA Basis weghalen" })).toBeNull();
    await page.user.click(screen.getByRole("button", { name: "Heftruck" }));
    expect(screen.getByRole("button", { name: "Heftruck weghalen" })).toBeTruthy();
    expect(screen.getByText(/Een werkgever moet zorgen/)).toBeTruthy();
    await page.user.click(screen.getByRole("button", { name: "Opslaan (1)" }));
    await waitFor(() =>
      expect(page.calls.find((c) => c.name === "save_project_role")?.args).toMatchObject({
        p_certificates: [
          { type_key: "vca_basic", custom_name: null },
          { type_key: "forklift", custom_name: null },
        ],
      }),
    );
  });

  it("when people were invited meanwhile, the page says so and stays", async () => {
    const page = open("/projecten/p1/rollen/r1", { rpc: { save_project_role: "locked" } });
    const name = await screen.findByLabelText("Naam");
    await page.user.clear(name);
    await page.user.type(name, "Rigger hoog");
    await page.user.click(screen.getByRole("button", { name: "Opslaan (1)" }));
    expect(await screen.findByText(/Er zijn intussen mensen uitgenodigd/)).toBeTruthy();
    expect(page.router.state.location.pathname).toBe("/projecten/p1/rollen/r1");
  });

  describe("the role on a job of a zzp'er, where each answer is saved at once", () => {
    const sent = (calls: Array<{ name: string; args: unknown }>) => calls.filter((c) => c.name === "answer_role_question").map((c) => c.args);

    it("Klopt sends the proposal once, with its answer", async () => {
      const page = open("/klussen/j1/rol/r1");
      await screen.findByText("Vraag over het werk 2");
      const second = document.querySelector('[data-question="2"]') as HTMLElement;
      await page.user.click(within(second).getByRole("button", { name: "Wijzigen" }));
      await page.user.click(within(second).getByRole("button", { name: "Klopt" }));
      await waitFor(() => expect(sent(page.calls)).toEqual([{ p_role: "r1", p_question: "q2", p_value: "b", p_note: "" }]));
      expect(within(second).queryByText("Na te lopen")).toBeNull();
    });

    it("a note still waiting and then Alles klopt send each answer once, the note with it", async () => {
      const page = open("/klussen/j1/rol/r1", {
        rpc: {
          project_role_detail: [
            detail({
              answers: [
                { question_id: "q1", value: "a", note: null, is_proposal: true },
                { question_id: "q2", value: "b", note: null, is_proposal: true },
              ],
            }),
          ],
        },
      });
      await screen.findByText("Vraag over het werk 2");
      const second = document.querySelector('[data-question="2"]') as HTMLElement;
      await page.user.click(within(second).getByRole("button", { name: "Wijzigen" }));
      await page.user.click(within(second).getAllByText("Toelichting toevoegen")[0]!);
      await page.user.type(within(second).getByRole("textbox"), "Per dag");
      // The note checked q2; q1 is still to check.
      await page.user.click(screen.getByRole("button", { name: "Alles klopt" }));
      await waitFor(() => expect(sent(page.calls)).toHaveLength(2));
      await new Promise((done) => setTimeout(done, 1000));
      expect(sent(page.calls)).toHaveLength(2);
      expect(sent(page.calls)).toEqual(
        expect.arrayContaining([
          { p_role: "r1", p_question: "q2", p_value: "b", p_note: "Per dag" },
          { p_role: "r1", p_question: "q1", p_value: "a", p_note: "" },
        ]),
      );
      expect(screen.queryByText("Na te lopen")).toBeNull();
    });
  });
});
