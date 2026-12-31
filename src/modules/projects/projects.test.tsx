// E2 to E5 Projecten (step 2.2, ARCHITECTUUR 3.62), inside the shell of the app, with a pretend Supabase.
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider, useRouteError } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import AppLayout from "~/app/AppLayout";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import { isNotFound } from "~/core/routing/notFound";
import ProjectEditPage from "~/modules/projects/pages/ProjectEditPage";
import ProjectIndex from "~/modules/projects/pages/ProjectIndex";
import ProjectNewPage from "~/modules/projects/pages/ProjectNewPage";
import ProjectPage from "~/modules/projects/pages/ProjectPage";
import ProjectDossiersTab from "~/modules/projects/pages/ProjectDossiersTab";
import ProjectRedirect from "~/modules/projects/pages/ProjectRedirect";
import ProjectPlanTab from "~/modules/projects/pages/ProjectPlanTab";
import ProjectsPage from "~/modules/projects/pages/ProjectsPage";
import { daysOutside, filterProjects, type Project, projectTab, projectWait, tabCounts } from "~/modules/projects/projects";
import { openingStep, stepFigures } from "~/modules/projects/projectSteps";
import { fakeSupabase, membership } from "~/test/fakeSupabase";
import { pickOption } from "~/test/pickOption";

const user = { id: "u1", email: "sanne@podiumbouw.nl" };
const step = (state: string, extra: Record<string, unknown> = {}) => ({
  booking_state: state,
  has_open_proposal: false,
  missing_required: 0,
  has_valid_intake: true,
  dossier_state: null,
  dossier_has_outcome: false,
  agreement_state: null,
  ...extra,
});
const row = (id: string, name: string, startsOn: string, endsOn: string, extra: Record<string, unknown> = {}) => ({
  id,
  org_id: "a",
  name,
  reference: null,
  starts_on: startsOn,
  ends_on: endsOn,
  location_name: null,
  city: null,
  country_code: "NL",
  client_name: null,
  is_auto_created: false,
  archived_at: null,
  leads: [],
  people: [],
  viewer: "manager",
  ...extra,
});

const festival = row("p1", "Festival Noord", "2099-06-10", "2099-06-14", {
  reference: "PN-12",
  city: "Groningen",
  leads: [{ profile_id: "l1", first_name: "Lotte", last_name: "Bos" }],
  people: [step("accepted", { dossier_state: "locked", agreement_state: "signed" }), step("accepted"), step("sent")],
});
const beurs = row("p2", "Beurs Zuid", "2099-09-01", "2099-09-03", {
  country_code: "DE",
});
const old = row("p3", "Kerstmarkt", "2020-12-10", "2020-12-12");

function NotFoundProbe() {
  const error = useRouteError();
  return <p>{isNotFound(error) ? "niet gevonden" : "fout"}</p>;
}

function open(path: string, { role = "planner", rpc = {} as Record<string, unknown>, core = true } = {}) {
  const fake = fakeSupabase({
    user,
    tables: {
      org_members: [membership("a", "Podiumbouw Noord", "company", role)],
      organizations: [{ id: "a", free_dossiers_used: 0 }],
      org_entitlements: core
        ? [
            {
              org_id: "a",
              module_key: "core",
              is_active: true,
              source: "pilot",
              valid_until: "2099-12-31",
            },
          ]
        : [],
    },
    rpc: {
      admin_step: "none",
      project_overview: [festival, beurs, old],
      project_detail: (args: { p_project: string }) => [festival, beurs, old].filter((p) => p.id === args.p_project),
      project_lead_candidates: [{ profile_id: "l1", first_name: "Lotte", last_name: "Bos" }],
      create_project: "p9",
      update_project: [{ outcome: "ok", names: null }],
      set_project_archived: "ok",
      project_places: [
        {
          project_id: "p1",
          total: 6,
          filled: 2,
          firm: 1,
          shifts: 3,
          days: 2,
          to_choose: 2,
          can_confirm: false,
          open_ahead: 4,
          contact: { name: "Lotte Bos", phone: "06 12 34 56 78" },
        },
      ],
      // Festival Noord has a role and no shifts yet; Beurs Zuid has nothing yet.
      project_roles_overview: (args: { p_project: string }) =>
        args.p_project === "p1"
          ? [
              {
                id: "r1",
                name: "Rigger",
                headcount: 2,
                hired: 2,
                questions: 11,
                answered: 11,
                proposals: 0,
              },
            ]
          : [],
      project_planning: (args: { p_project: string }) => ({
        projectId: args.p_project,
        startsOn: "2099-06-10",
        endsOn: "2099-06-14",
        confirmedAt: null,
        open: true,
        changedSinceConfirm: false,
        shifts: [],
      }),
      project_people: { viewer: "manager", roles: [], people: [] },
      project_documents: [],
      project_abroad: { active: false, countries: [], people: [] },
      project_chain: { roots: [] },
      ...rpc,
    },
  });
  const router = createMemoryRouter(
    [
      {
        Component: AppLayout,
        children: [
          { path: "/projecten", Component: ProjectsPage },
          { path: "/projecten/nieuw", Component: ProjectNewPage },
          { path: "/projecten/:id/bewerken", Component: ProjectEditPage },
          {
            path: "/projecten/:id",
            Component: ProjectPage,
            ErrorBoundary: NotFoundProbe,
            children: [
              { index: true, Component: ProjectIndex },
              { path: "dossiers", Component: ProjectDossiersTab },
              { path: "rollen", Component: ProjectPlanTab },
              { path: "team", Component: () => <p>inhuur</p> },
              { path: "mensen", Component: ProjectRedirect },
              { path: "dagen", Component: ProjectRedirect },
              { path: "documenten", Component: ProjectRedirect },
              { path: "buitenland", Component: ProjectRedirect },
              { path: "keten", Component: ProjectRedirect },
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

const asProject = (r: ReturnType<typeof row>) =>
  ({
    ...r,
    startsOn: r.starts_on,
    endsOn: r.ends_on,
    archivedAt: r.archived_at,
    people: [],
  }) as unknown as Project;

describe("the count and the lists (2.2)", () => {
  it("counts per step what waits on you, with the same rule as everywhere (3.101)", () => {
    const base = {
      hasOpenProposal: false,
      missingRequired: 0,
      hasValidIntake: true,
      dossierState: null,
      dossierHasOutcome: false,
      agreementState: null,
      viewer: "manager",
    };
    const people = [
      {
        ...base,
        bookingState: "accepted",
        dossierState: "locked",
        dossierHasOutcome: true,
        agreementState: "signed",
      },
      { ...base, bookingState: "accepted" },
      { ...base, bookingState: "sent" },
      { ...base, bookingState: "draft" },
      {
        ...base,
        bookingState: "sent",
        hasOpenProposal: true,
        proposalSide: "worker",
      },
    ] as Project["people"];
    const figures = stepFigures(people);
    // A concept and a proposal wait in Inhuur; who has not answered waits on someone else.
    expect(figures).toEqual({
      hired: 2,
      teamWaiting: 2,
      dossiers: { total: 2, complete: 1 },
      dossiersWaiting: 1,
      jobs: 5,
    });
    // A project lead waits on the planner to lock: that is not his.
    const lead = [
      {
        ...people[1]!,
        dossierState: "draft",
        dossierHasOutcome: true,
        viewer: "project_lead",
      },
    ] as Project["people"];
    expect(stepFigures(lead).dossiersWaiting).toBe(0);
  });

  it("opens where the work is: Opzet, Uitvragen while nobody stands on a place, then where something waits, Inplannen first (E4 5, P.24)", () => {
    const none = stepFigures([]);
    expect(openingStep({ roles: 0, shifts: 0, figures: none })).toBe("setup");
    expect(openingStep({ roles: 2, shifts: 0, figures: none })).toBe("setup");
    expect(openingStep({ roles: 2, shifts: 4, figures: none })).toBe("ask");
    expect(openingStep({ roles: 2, shifts: 4, taken: 3, figures: none })).toBe("team");
    expect(
      openingStep({
        roles: 2,
        shifts: 4,
        figures: { ...none, jobs: 1, dossiersWaiting: 1 },
      }),
    ).toBe("dossiers");
    expect(
      openingStep({
        roles: 2,
        shifts: 4,
        figures: { ...none, jobs: 2, teamWaiting: 1, dossiersWaiting: 1 },
      }),
    ).toBe("team");
    // Hired for whole days, without shifts: past Opzet.
    expect(openingStep({ roles: 2, shifts: 0, figures: { ...none, jobs: 1 } })).toBe("team");
  });

  it("puts a project in a tab by its last day, and sorts the next first or the latest first", () => {
    const list = [
      asProject(beurs),
      asProject(festival),
      asProject(old),
      asProject(
        row("p4", "Opslag", "2098-01-01", "2098-01-02", {
          archived_at: "2098-02-01T10:00:00Z",
        }),
      ),
    ];
    expect(projectTab(list[2]!, "2099-01-01")).toBe("past");
    expect(projectTab(list[3]!, "2099-01-01")).toBe("archive");
    const all = { tab: "current" as const, search: "", period: null, stand: null };
    expect(filterProjects(list, all, "2099-01-01").map((p) => p.id)).toEqual(["p1", "p2"]);
    expect(filterProjects(list, { ...all, search: "pn-12" }, "2099-01-01").map((p) => p.id)).toEqual(["p1"]);
    // Search also finds the place.
    expect(filterProjects(list, { ...all, search: "groning" }, "2099-01-01").map((p) => p.id)).toEqual(["p1"]);
    // Deze maand and Komende 3 maanden: a day between the first of this month and the end of that.
    expect(filterProjects(list, { ...all, period: "month" }, "2099-06-12").map((p) => p.id)).toEqual(["p1"]);
    expect(filterProjects(list, { ...all, period: "month" }, "2099-06-15").map((p) => p.id)).toEqual([]);
    expect(filterProjects(list, { ...all, period: "quarter" }, "2099-07-01").map((p) => p.id)).toEqual(["p2"]);
    expect(filterProjects(list, { ...all, period: "quarter" }, "2099-06-01").map((p) => p.id)).toEqual(["p1"]);
    // Geweest with Deze maand still shows what ended earlier this month.
    expect(filterProjects(list, { ...all, tab: "past", period: "month" }, "2099-06-15").map((p) => p.id)).toEqual(["p1"]);
    // The stand follows from the two moments.
    const confirmed = { ...list[1]!, clientConfirmedAt: "2099-01-01T10:00:00Z" };
    expect(filterProjects([confirmed, list[0]!], { ...all, stand: "provisional" }, "2099-01-01").map((p) => p.id)).toEqual(["p1"]);
    expect(filterProjects([confirmed, list[0]!], { ...all, stand: "option" }, "2099-01-01").map((p) => p.id)).toEqual(["p2"]);
    expect(tabCounts(list, "2099-01-01")).toEqual({ current: 2, past: 1, archive: 1 });
  });

  it("names one thing that waits: names to choose, then the planning, then dossiers, then open places", () => {
    const places = { total: 6, filled: 2, firm: 1, shifts: 3, days: 2, toChoose: 0, canConfirm: false, openAhead: 4 };
    const p = { ...asProject(festival), places };
    expect(projectWait({ ...p, places: { ...places, toChoose: 3, canConfirm: true } }, 1, "2099-01-01")).toEqual({ kind: "choose", count: 3 });
    expect(projectWait({ ...p, places: { ...places, canConfirm: true } }, 1, "2099-01-01")).toEqual({ kind: "confirm" });
    expect(projectWait(p, 1, "2099-01-01")).toEqual({ kind: "dossiers", count: 1 });
    expect(projectWait(p, 0, "2099-01-01")).toEqual({ kind: "open", count: 4 });
    // A place of a day gone by asks for nothing any more: only the open places from today count.
    expect(projectWait({ ...p, places: { ...places, openAhead: 0 } }, 0, "2099-01-01")).toBeNull();
    // What has been has nothing that waits.
    expect(projectWait(p, 1, "2100-01-01")).toBeNull();
  });
});

describe("E2 Projecten", () => {
  it("lists the current projects in columns: period and place, stand, places, and what waits as a link; no colour", async () => {
    open("/projecten");
    // A row of the Accordion list (ARCHITECTUUR 3.102): closed the name and reference, the period and place, the
    // stand, the places and what waits.
    const first = (await screen.findByText("Festival Noord")).closest("li") as HTMLElement;
    const summary = first.querySelector("summary") as HTMLElement;
    expect(within(summary).getByText("PN-12")).toBeTruthy();
    expect(within(summary).getByText(/ tot .*jun 2099$/)).toBeTruthy();
    expect(within(summary).getByText("Groningen")).toBeTruthy();
    expect(within(summary).getByText("Optie")).toBeTruthy();
    expect(within(summary).getByText("2/6")).toBeTruthy();
    const wait = within(summary).getByRole("link", { name: "2 mensen om uit te kiezen" });
    expect(wait.getAttribute("href")).toBe("/projecten/p1/team");
    expect(first.querySelector("details")?.open).toBe(false);
    // Open: the places, the dossiers, the lead with the contact, and the way on.
    const value = (label: string) => within(first).getByText(label).nextElementSibling?.textContent;
    expect(value("Plekken")).toBe("1 vast, 1 voorlopig en 4 open");
    expect(within(first).getByText("3 shifts op 2 dagen")).toBeTruthy();
    expect(value("Dossiers")).toBe("1 van 2 rond");
    expect(value("Kosten")).toBe("Nog geen raming");
    expect(value("Projectleider")).toBe("Lotte Bos");
    expect(within(first).getByText("ook contact op locatie")).toBeTruthy();
    expect(within(first).getByText("06 12 34 56 78")).toBeTruthy();
    expect(within(first).getByRole("link", { name: "Naar Inplannen", hidden: true }).getAttribute("href")).toBe("/projecten/p1/team");
    expect(within(first).getByRole("link", { name: "Project openen", hidden: true }).getAttribute("href")).toBe("/projecten/p1");
    // Beurs Zuid has no shifts yet.
    const second = screen.getByText("Beurs Zuid").closest("li") as HTMLElement;
    expect(within(second.querySelector("summary") as HTMLElement).getByText("Nog geen shifts")).toBeTruthy();
    expect(within(second).getByText("Projectleider").nextElementSibling?.textContent).toBe("Nog geen projectleider");
    expect(screen.getByText(/Duitsland/)).toBeTruthy();
    expect(screen.queryByText("Kerstmarkt")).toBeNull();
    expect(screen.getByRole("tab", { name: /^Geweest/ }).textContent).toContain("1");
    expect(document.querySelector("[data-outcome]")).toBeNull();
  });

  it("Geweest shows the past; searching for nothing gives a way back", async () => {
    const page = open("/projecten");
    await screen.findByText("Festival Noord");
    await page.user.click(screen.getByRole("tab", { name: /^Geweest/ }));
    expect(screen.getByText("Kerstmarkt")).toBeTruthy();
    await page.user.click(screen.getByRole("tab", { name: /^Lopend en komend/ }));
    await page.user.type(screen.getByLabelText("Zoek op naam, plaats of referentie"), "circus");
    expect(screen.getByText("Niets gevonden met deze filters")).toBeTruthy();
    await page.user.click(screen.getByRole("button", { name: "Alles wissen" }));
    expect(screen.getByText("Festival Noord")).toBeTruthy();
  });

  it("a project lead without projects reads that he sees his own projects only", async () => {
    open("/projecten", { role: "project_lead", rpc: { project_overview: [] } });
    expect(await screen.findByText("Je ziet hier de projecten waar jij leider van bent. Dat zijn er nog geen.")).toBeTruthy();
  });
});

describe("E3 Project aanmaken", () => {
  it("asks the three required fields and a last day after the first; then creates with the lead and goes to Rollen", async () => {
    const page = open("/projecten/nieuw");
    await page.user.click((await screen.findAllByRole("button", { name: "Project aanmaken" }))[0]!);
    expect(screen.getAllByText("Vul dit in.").length).toBe(3);
    await page.user.type(screen.getByLabelText("Naam"), "Opbouw hal 2");
    await page.user.type(screen.getByLabelText("Eerste dag"), "2099-05-10");
    await page.user.type(screen.getByLabelText("Laatste dag"), "2099-05-01");
    await page.user.click(screen.getAllByRole("button", { name: "Project aanmaken" })[0]!);
    expect(screen.getByText("De laatste dag ligt voor de eerste.")).toBeTruthy();
    await page.user.clear(screen.getByLabelText("Laatste dag"));
    await page.user.type(screen.getByLabelText("Laatste dag"), "2099-05-12");
    await page.user.click(screen.getByRole("checkbox", { name: "Lotte Bos" }));
    await page.user.click(screen.getAllByRole("button", { name: "Project aanmaken" })[0]!);
    await waitFor(() => expect(page.router.state.location.pathname).toBe("/projecten/p9/rollen"));
    const call = page.calls.find((c) => c.name === "create_project");
    expect(call?.args).toMatchObject({
      target_org: "a",
      p_confirmed: false,
      project_name: "Opbouw hal 2",
      starts: "2099-05-10",
      ends: "2099-05-12",
      country: "NL",
      leads: ["l1"],
    });
  });

  it("the projectleider op locatie: a phone number that is none is refused; then it goes with the project", async () => {
    const page = open("/projecten/nieuw");
    await page.user.type(await screen.findByLabelText("Naam"), "Opbouw hal 2");
    await page.user.type(screen.getByLabelText("Eerste dag"), "2099-05-10");
    await page.user.type(screen.getByLabelText("Laatste dag"), "2099-05-12");
    const contact = document.querySelector("[data-field=contact]") as HTMLElement;
    await page.user.type(within(contact).getByLabelText("Naam van de projectleider"), "Mila de Groot");
    await page.user.type(within(contact).getByLabelText("Telefoon"), "bel me");
    await page.user.type(within(contact).getByLabelText("E-mail"), "mila@podium.nl");
    await page.user.click(screen.getAllByRole("button", { name: "Project aanmaken" })[0]!);
    expect(screen.getByText("Vul een telefoonnummer in, bijvoorbeeld 06 1234 5678.")).toBeTruthy();
    expect(page.calls.some((c) => c.name === "create_project")).toBe(false);
    await page.user.clear(within(contact).getByLabelText("Telefoon"));
    await page.user.type(within(contact).getByLabelText("Telefoon"), "06 1234 5678");
    await page.user.click(screen.getAllByRole("button", { name: "Project aanmaken" })[0]!);
    await waitFor(() => expect(page.calls.find((c) => c.name === "create_project")).toBeTruthy());
    expect(page.calls.find((c) => c.name === "create_project")?.args).toMatchObject({
      contact: {
        name: "Mila de Groot",
        phone: "06 1234 5678",
        email: "mila@podium.nl",
      },
    });
  });

  it("a project lead does not choose leads: he becomes the lead himself", async () => {
    const page = open("/projecten/nieuw", { role: "project_lead" });
    await screen.findByLabelText("Naam");
    expect(document.querySelector("[data-field=leads]")).toBeNull();
    expect(page.calls.some((c) => c.name === "project_lead_candidates")).toBe(false);
  });

  it("the handlings stand once, in the bar at the bottom, outside the form", async () => {
    open("/projecten/nieuw");
    await screen.findByLabelText("Naam");
    const bar = document.querySelector("[data-sticky-action]") as HTMLElement;
    expect(within(bar).getByRole("button", { name: "Project aanmaken" })).toBeTruthy();
    expect(within(bar).getByRole("link", { name: "Annuleren" }).getAttribute("href")).toBe("/projecten");
    const under = screen.getByRole("button", { name: "Project aanmaken" });
    expect(bar.contains(under)).toBe(true);
    // Outside the form, and still the form that is saved: the button submits it.
    expect(document.querySelector("[data-form=project]")!.contains(under)).toBe(false);
  });

  it("without the right to hire: no form but the reason", async () => {
    open("/projecten/nieuw", { core: false });
    const button = await screen.findByRole("button", {
      name: "Project aanmaken",
    });
    expect((button as HTMLButtonElement).disabled).toBe(true);
    expect(screen.queryByLabelText("Naam")).toBeNull();
  });

  it("leaving with filled-in fields asks first", async () => {
    const page = open("/projecten/nieuw");
    await page.user.type(await screen.findByLabelText("Naam"), "Half");
    await page.user.click(screen.getAllByRole("link", { name: "Annuleren" })[0]!);
    expect(await screen.findByText("Je hebt velden ingevuld die nog niet zijn opgeslagen. Wil je weggaan?")).toBeTruthy();
    await page.user.click(screen.getByRole("button", { name: "Blijven" }));
    expect(page.router.state.location.pathname).toBe("/projecten/nieuw");
  });
});

describe("E4 Het project", () => {
  it("shows the head with the facts and four steps, and opens where something waits on you (P.24)", async () => {
    const page = open("/projecten/p1");
    await waitFor(() => expect(page.router.state.location.pathname).toBe("/projecten/p1/dossiers"));
    const steps = await screen.findByRole("navigation", {
      name: "Stappen van dit project",
    });
    expect(within(steps).getByRole("link", { name: /Opzet/ }).getAttribute("href")).toBe("/projecten/p1/rollen");
    expect(
      within(steps)
        .getByRole("link", { name: /Uitvragen/ })
        .getAttribute("href"),
    ).toBe("/projecten/p1/uitvragen");
    expect(
      within(steps)
        .getByRole("link", { name: /Inplannen/ })
        .getAttribute("href"),
    ).toBe("/projecten/p1/team");
    const dossiers = within(steps).getByRole("link", { name: /Dossiers/ });
    expect(dossiers.getAttribute("aria-current")).toBe("page");
    // As in the proef: a number on Dossiers for what waits on you, and the period written short (O.46).
    expect(within(dossiers).getByLabelText(/wacht(en)? op jou$/)).toBeTruthy();
    expect(screen.getByText(/^wo 10 tot zo 14 jun 2099 · /)).toBeTruthy();
  });

  it("the old addresses open the right step: /mensen Dossiers, /documenten its part, /dagen Opzet at Dagen en shifts", async () => {
    const people = open("/projecten/p1/mensen?afgerond=b1");
    await waitFor(() => expect(people.router.state.location.pathname).toBe("/projecten/p1/dossiers"));
    expect(people.router.state.location.search).toBe("?afgerond=b1");
    document.body.innerHTML = "";
    const documents = open("/projecten/p1/documenten");
    await waitFor(() => expect(documents.router.state.location.pathname).toBe("/projecten/p1/dossiers"));
    expect(documents.router.state.location.hash).toBe("#documenten");
    document.body.innerHTML = "";
    for (const part of ["buitenland", "keten"]) {
      const old = open(`/projecten/p1/${part}`);
      await waitFor(() => expect(old.router.state.location.pathname).toBe("/projecten/p1/dossiers"));
      expect(old.router.state.location.hash).toBe(`#${part}`);
      document.body.innerHTML = "";
    }
    const page = open("/projecten/p2/dagen");
    await waitFor(() => expect(page.router.state.location.pathname).toBe("/projecten/p2/rollen"));
    expect(page.router.state.location.hash).toBe("#dagen");
    expect(await screen.findByRole("heading", { name: "Rollen" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Dagen en shifts" })).toBeTruthy();
  });

  it("Opzet shows the projectleider op locatie with phone and e-mail; the other steps start with their work", async () => {
    open("/projecten/p1/rollen", {
      rpc: {
        project_roles_overview: [],
        project_detail: [
          {
            ...festival,
            contact: {
              name: "Mila de Groot",
              phone: "06 1234 5678",
              email: "mila@podium.nl",
            },
          },
        ],
      },
    });
    expect(await screen.findByText("Mila de Groot")).toBeTruthy();
    expect(screen.getByRole("link", { name: "mila@podium.nl" })).toBeTruthy();
    // Nothing to ask for yet: the bar says what misses, and the next step waits.
    expect(screen.getByText("Nog geen rollen")).toBeTruthy();
    expect((screen.getByRole("button", { name: "Volgende: uitvragen" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("a new project without roles opens on Opzet, with Rol toevoegen", async () => {
    const page = open("/projecten/p2");
    await waitFor(() => expect(page.router.state.location.pathname).toBe("/projecten/p2/rollen"));
    expect(await screen.findByText("Welke rollen heb je nodig?")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Rol toevoegen" })).toBeTruthy();
  });

  it("a project you may not see is the same as one that does not exist", async () => {
    open("/projecten/p-other/dossiers");
    expect(await screen.findByText("niet gevonden")).toBeTruthy();
  });

  it("archiving that waits for a running job says why", async () => {
    const page = open("/projecten/p1/dossiers", {
      rpc: { set_project_archived: "busy" },
    });
    await page.user.click(await screen.findByRole("button", { name: "Meer" }));
    await page.user.click(screen.getByRole("menuitem", { name: "Archiveren" }));
    await page.user.click(
      within(screen.getByRole("dialog")).getByRole("button", {
        name: "Archiveren",
      }),
    );
    expect(await screen.findByText("Archiveren kan niet zolang er een klus loopt of op een antwoord wacht.")).toBeTruthy();
  });
});

describe("P.18 Een project hergebruiken (PL-12)", () => {
  const source = {
    startsOn: "2099-06-10",
    roles: 1,
    shiftDays: ["2099-06-10", "2099-06-14"],
  };

  it("counts the days that fall outside the new period once everything shifts to the new first day", () => {
    expect(daysOutside(source, "2100-06-10", "2100-06-14")).toBe(0);
    expect(daysOutside(source, "2100-06-10", "2100-06-12")).toBe(1);
    expect(daysOutside(source, "", "")).toBe(0);
  });

  it("Dupliceren in the menu of the project opens Project aanmaken from that project", async () => {
    const page = open("/projecten/p1/dossiers", {
      rpc: { project_duplicate_source: source },
    });
    await page.user.click(await screen.findByRole("button", { name: "Meer" }));
    await page.user.click(screen.getByRole("menuitem", { name: "Dupliceren" }));
    await waitFor(() => expect(page.router.state.location.search).toBe("?van=p1"));
    expect(page.router.state.location.pathname).toBe("/projecten/nieuw");
  });

  it("fills in everything but the period, says what goes along and never the names, and goes to Inhuur", async () => {
    const page = open("/projecten/nieuw?van=p1", {
      rpc: { project_duplicate_source: source, duplicate_project: "p9" },
    });
    expect(await screen.findByText("Nieuw project uit Festival Noord")).toBeTruthy();
    expect((screen.getByLabelText("Naam") as HTMLInputElement).value).toBe("Festival Noord");
    expect((screen.getByLabelText("Eerste dag") as HTMLInputElement).value).toBe("");
    expect(screen.getByText("Namen, klussen en dossiers gaan nooit mee. Het nieuwe project begint met alleen open plekken.")).toBeTruthy();
    await page.user.type(screen.getByLabelText("Eerste dag"), "2100-06-10");
    await page.user.type(screen.getByLabelText("Laatste dag"), "2100-06-12");
    expect(screen.getByText("1 dag valt buiten de nieuwe periode en gaat niet mee.")).toBeTruthy();
    await page.user.click(
      screen.getByRole("checkbox", {
        name: "De dagen en de shifts, met hoeveel mensen je per rol nodig hebt",
      }),
    );
    await page.user.click(screen.getAllByRole("button", { name: "Project aanmaken" })[0]!);
    await waitFor(() => expect(page.router.state.location.pathname).toBe("/projecten/p9/team"));
    const call = page.calls.find((c) => c.name === "duplicate_project");
    expect(call?.args).toMatchObject({
      p_source: "p1",
      project_name: "Festival Noord",
      starts: "2100-06-10",
      ends: "2100-06-12",
      reference_code: "PN-12",
      p_roles: true,
      p_days: false,
    });
    expect(page.calls.some((c) => c.name === "create_project")).toBe(false);
  });

  it("an old project without roles or shifts says so, and nothing goes along", async () => {
    const page = open("/projecten/nieuw?van=p2", {
      rpc: {
        project_duplicate_source: {
          startsOn: "2099-09-01",
          roles: 0,
          shiftDays: [],
        },
        duplicate_project: "p9",
      },
    });
    expect(await screen.findByText("Beurs Zuid heeft nog geen rollen.")).toBeTruthy();
    expect(screen.getByText("Beurs Zuid heeft nog geen shifts.")).toBeTruthy();
    expect(screen.queryAllByRole("checkbox", { name: /De rollen/ })).toHaveLength(0);
    await page.user.type(screen.getByLabelText("Eerste dag"), "2100-09-01");
    await page.user.type(screen.getByLabelText("Laatste dag"), "2100-09-03");
    await page.user.click(screen.getAllByRole("button", { name: "Project aanmaken" })[0]!);
    await waitFor(() => expect(page.calls.find((c) => c.name === "duplicate_project")?.args).toMatchObject({ p_roles: false, p_days: false }));
  });
});

describe("E5 Project bewerken", () => {
  it("a shorter period with jobs outside it names them, and nothing is saved", async () => {
    const page = open("/projecten/p1/bewerken", {
      rpc: {
        update_project: [{ outcome: "outside_period", names: ["Mark de Wit"] }],
      },
    });
    const from = await screen.findByLabelText("Eerste dag");
    expect((from as HTMLInputElement).value).toBe("2099-06-10");
    await page.user.clear(from);
    await page.user.type(from, "2099-06-12");
    await page.user.click(screen.getAllByRole("button", { name: "Opslaan" })[0]!);
    expect(await screen.findByText("Deze periode kan niet. Er vallen klussen buiten: Mark de Wit. Annuleer die eerst en nodig opnieuw uit.")).toBeTruthy();
    expect(page.router.state.location.pathname).toBe("/projecten/p1/bewerken");
  });

  it("another country says it holds for new roles; saving goes back to the project", async () => {
    const page = open("/projecten/p1/bewerken");
    await pickOption(page.user, await screen.findByLabelText("Werkland"), "Duitsland");
    expect(screen.getByText("Het nieuwe werkland geldt voor rollen die je hierna maakt. Bestaande rollen houden hun eigen werkland.")).toBeTruthy();
    await page.user.click(screen.getAllByRole("button", { name: "Opslaan" })[0]!);
    await waitFor(() => expect(page.router.state.location.pathname).not.toBe("/projecten/p1/bewerken"));
    expect(page.calls.find((c) => c.name === "update_project")?.args).toMatchObject({ p_project: "p1", p_country: "DE", p_leads: ["l1"] });
  });

  it("a lead off and on again is no change, whatever the order", async () => {
    const two = [
      { profile_id: "l1", first_name: "Lotte", last_name: "Bos" },
      { profile_id: "l2", first_name: "Bram", last_name: "Vos" },
    ];
    const page = open("/projecten/p1/bewerken", {
      rpc: { project_detail: [{ ...festival, leads: two }], project_lead_candidates: two },
    });
    const lotte = await screen.findByRole("checkbox", { name: "Lotte Bos" });
    await page.user.click(lotte);
    expect(screen.getByText("1 wijziging")).toBeTruthy();
    await page.user.click(lotte);
    expect(screen.getByText("Nog niets veranderd")).toBeTruthy();
  });

  it("back to an option goes through its own call, and only while the planning is not confirmed (O.42)", async () => {
    const at = "2099-01-01T10:00:00Z";
    const page = open("/projecten/p1/bewerken", {
      rpc: { project_detail: [{ ...festival, client_confirmed_at: at }], set_project_client_confirmed: "ok" },
    });
    const option = await screen.findByRole("radio", { name: "Optie" });
    expect(screen.getByRole("radio", { name: "Bevestigd door je opdrachtgever" })).toBeChecked();
    await page.user.click(option);
    await page.user.click(screen.getByRole("button", { name: "Opslaan" }));
    await waitFor(() => expect(page.calls.find((c) => c.name === "set_project_client_confirmed")?.args).toEqual({ p_project: "p1", p_confirmed: false }));
  });

  it("with a confirmed planning the stand is not in the form (O.42)", async () => {
    const at = "2099-01-01T10:00:00Z";
    open("/projecten/p1/bewerken", { rpc: { project_detail: [{ ...festival, client_confirmed_at: at, planning_confirmed_at: at }] } });
    await screen.findByLabelText("Naam");
    expect(screen.queryByRole("radio", { name: "Optie" })).toBeNull();
  });

  it("the project lead does not see the field Projectleider", async () => {
    const page = open("/projecten/p1/bewerken", {
      role: "project_lead",
      rpc: { project_detail: [{ ...festival, viewer: "project_lead" }] },
    });
    await screen.findByLabelText("Naam");
    expect(document.querySelector("[data-field=leads]")).toBeNull();
    expect(screen.queryByRole("radio", { name: "Optie" })).toBeNull();
    // Nothing changed yet: the bar says so and Opslaan is off (O.40).
    expect(screen.getByText("Nog niets veranderd")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Opslaan" })).toBeDisabled();
    await page.user.type(screen.getByLabelText("Naam"), " 2");
    expect(screen.getByText("1 wijziging")).toBeTruthy();
    await page.user.click(screen.getByRole("button", { name: "Opslaan" }));
    await waitFor(() => expect(page.calls.find((c) => c.name === "update_project")?.args).toMatchObject({ p_leads: null }));
  });
});
