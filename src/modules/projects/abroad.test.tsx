// E4.2 Documenten and E4.3 Buitenland (step 2.13, ARCHITECTUUR 3.74), inside the shell of the app, with a
// pretend Supabase. That the items follow the rules, the answers and the jobs is checked in the database
// (N159 to N166); here what the planner sees and what the buttons call.
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import AppLayout from "~/app/AppLayout";
import { resetSessionForTest } from "~/core/auth/session";
import { authorityOf, jobAbroadFrom, rulesFor } from "~/core/data/abroad";
import { setSupabaseForTest } from "~/core/data/supabase";
import { documentsFrom } from "~/modules/projects/documents";
import ProjectAbroadTab from "~/modules/projects/pages/ProjectAbroadTab";
import ProjectDossiersTab from "~/modules/projects/pages/ProjectDossiersTab";
import { ProjectDocumentsCard } from "~/modules/projects/components/documents/ProjectDocumentsCard";
import ProjectDocumentsTab from "~/modules/projects/pages/ProjectDocumentsTab";
import ProjectPage, { useProjectOutlet } from "~/modules/projects/pages/ProjectPage";
import { fakeSupabase, membership } from "~/test/fakeSupabase";

const project = {
  id: "p1",
  org_id: "a",
  name: "Festival Zürich",
  reference: null,
  starts_on: "2099-06-10",
  ends_on: "2099-06-14",
  location_name: null,
  city: null,
  country_code: "CH",
  client_name: null,
  is_auto_created: false,
  archived_at: null,
  leads: [],
  people: [],
  viewer: "manager",
};

const rule = (extra: Record<string, unknown>) => ({
  id: `r-${String(extra.key)}`,
  name: "A1-verklaring",
  description: "Het bewijs dat je in Nederland sociaal verzekerd blijft.",
  certainty: "confirmed",
  isRequired: true,
  responsible: "worker",
  daysBefore: null,
  portalUrl: null,
  sourceUrl: "https://www.svb.nl/nl/a1",
  sourceNote: "SVB",
  lastCheckedAt: "2026-12-10",
  version: "1",
  questionKey: null,
  createsItem: true,
  ...extra,
});

const ch = {
  code: "CH",
  known: true,
  checkedAt: "2026-12-10",
  rules: [
    rule({ key: "a1" }),
    rule({
      key: "meldeverfahren",
      name: "Online melding van de klus",
      daysBefore: 8,
      sourceUrl: "https://www.sem.admin.ch/meldeverfahren",
    }),
    rule({
      key: "ch_90_days",
      name: "Grens van 90 werkdagen",
      createsItem: false,
    }),
    rule({
      key: "zelf",
      name: "Iets om na te gaan",
      certainty: "self_check",
      sourceUrl: "https://www.zoll.de/x",
    }),
  ],
  questions: [],
  changed: [],
};

const abroad = {
  active: true,
  countries: [ch],
  people: [
    {
      bookingId: "b1",
      name: "Sven de Vries",
      state: "accepted",
      countryCode: "CH",
      startsOn: "2099-06-10",
      answers: {},
      items: [
        {
          ...rule({ key: "a1" }),
          itemId: "i1",
          state: "submitted",
          dueOn: "2099-06-10",
          submittedAt: "2099-05-01T10:00:00Z",
          filePath: "b1/a1.pdf",
          reference: "SVB-1",
          remindedToday: false,
        },
        {
          ...rule({
            key: "meldeverfahren",
            name: "Online melding van de klus",
            daysBefore: 8,
          }),
          itemId: "i2",
          state: "to_submit",
          dueOn: "2099-06-02",
          submittedAt: null,
          filePath: null,
          reference: null,
          remindedToday: false,
        },
      ],
    },
  ],
};

const role = {
  id: "r1",
  name: "Rigger",
  headcount: 2,
  hired: 0,
  starts_on: "2099-06-10",
  ends_on: "2099-06-14",
  country_code: "NL",
  certificates: [],
  answered: 0,
  proposals: 0,
  questions: 11,
  has_invites: false,
};
const documents = [
  {
    id: "d1",
    title: "Huisreglement",
    createdAt: "2099-05-01T10:00:00Z",
    requiresAll: true,
    state: "awaiting_signature",
    withdrawnAt: null,
    filePath: "a/huis.pdf",
    signed: 1,
    total: 2,
    signers: [
      {
        requestId: "q1",
        name: "Sven de Vries",
        state: "signed",
        signedAt: "2099-05-02T10:00:00Z",
        canRemind: false,
      },
      {
        requestId: "q2",
        name: "Lot Jansen",
        state: "waiting",
        signedAt: null,
        canRemind: true,
      },
    ],
  },
];

function open(path: string, rpc: Record<string, unknown> = {}) {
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
    },
    rpc: {
      admin_step: "none",
      project_detail: [project],
      project_abroad: abroad,
      project_documents: documents,
      project_chain: { roots: [] },
      project_people: { viewer: "manager", roles: [], people: [] },
      job_proposals: [],
      booking_messages_for: [],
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
              { path: "documenten", Component: ProjectDocumentsTab },
              { path: "opzet", Component: () => <ProjectDocumentsCard project={useProjectOutlet().project} /> },
              { path: "buitenland", Component: ProjectAbroadTab },
              { path: "dossiers", Component: ProjectDossiersTab },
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
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  resetSessionForTest();
  setSupabaseForTest(undefined);
  document.body.innerHTML = "";
  localStorage.clear();
  sessionStorage.clear();
});

describe("de regels van een land", () => {
  it("een regel met een vraag geldt alleen bij het antwoord ja; het loket is de host van de bron", () => {
    const parsed = jobAbroadFrom({
      ...ch,
      rules: [rule({ key: "limosa", questionKey: "be_q" })],
      items: [],
      answers: {},
    })!;
    expect(rulesFor(parsed, {})).toHaveLength(0);
    expect(rulesFor(parsed, { be_q: true })).toHaveLength(1);
    expect(authorityOf("https://www.socialsecurity.be/site_nl/x")).toBe(
      "socialsecurity.be",
    );
  });

  it("documenten: alleen wie nog niet tekende kan een herinnering krijgen", () => {
    const parsed = documentsFrom(documents)!;
    expect(parsed[0]!.signers.map((s) => s.canRemind)).toEqual([false, true]);
    expect(documentsFrom(null)).toBeNull();
  });
});

describe("E4.3 Buitenland", () => {
  it("per land de regels met bron, en Zelf nagaan met het loket", async () => {
    open("/projecten/p1/buitenland");
    const rules = await screen.findByText("Wat er voor Zwitserland geldt");
    const card = rules.closest("section")!;
    expect(
      within(card).getByText(/voor het laatst nagekeken op 10-12-2026/),
    ).toBeTruthy();
    expect(
      within(card).getByText(/Uiterlijk 8 dagen voor de klus begint/),
    ).toBeTruthy();
    expect(
      within(card).getByText(/Om te weten, niets in te dienen/),
    ).toBeTruthy();
    expect(within(card).getByText(/Ga het zelf na bij zoll\.de/)).toBeTruthy();
    expect(document.body.textContent).not.toMatch(/Niet nodig/);
  });

  it("per persoon: het bewijs en Herinner bij wat nog openstaat", async () => {
    const { user, calls } = open("/projecten/p1/buitenland", {});
    // Each person is an item of the Accordion of Per persoon; what still waits stands open.
    const card = (await screen.findByText("Sven de Vries")).closest("li")!;
    expect(card.querySelector("details")!.open).toBe(true);
    expect(within(card).getByText("1 nog te regelen")).toBeTruthy();
    expect(within(card).getByText("Wat Sven de Vries regelt")).toBeTruthy();
    expect(
      within(card).getByRole("button", { name: "Bewijs bekijken" }),
    ).toBeTruthy();
    expect(within(card).getByText("Kenmerk: SVB-1")).toBeTruthy();
    const reminders = within(card).getAllByRole("button", { name: "Herinner" });
    expect(reminders).toHaveLength(1);
    const sent: Array<{ name: string; body: unknown }> = [];
    vi.stubEnv("VITE_SUPABASE_URL", "https://proef.supabase.co");
    vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_proef");
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string, init: RequestInit) => {
        sent.push({
          name: url.split("/").pop()!,
          body: JSON.parse(String(init.body)),
        });
        return new Response(JSON.stringify({ data: { mailed: true } }));
      }),
    );
    await user.click(reminders[0]!);
    await waitFor(() =>
      expect(sent).toEqual([
        { name: "remind-country-item", body: { itemId: "i2" } },
      ]),
    );
    expect(calls.some((c) => c.name === "project_abroad")).toBe(true);
  });

  it("Klopt dit niet meer? bij een regel: het venster noemt de regel en stuurt de regel met de pagina zonder het nummer", async () => {
    const { user, calls } = open("/projecten/p1/buitenland", {
      report_content: "ok",
    });
    await screen.findByText("Wat er voor Zwitserland geldt");
    const buttons = screen.getAllByRole("button", {
      name: "Klopt dit niet meer?",
    });
    await user.click(buttons[0]!);
    const dialog = await screen.findByRole("dialog");
    expect(
      within(dialog).getByText("Het gaat over: A1-verklaring, versie 1"),
    ).toBeTruthy();
    await user.click(
      within(dialog).getByRole("button", { name: "Melding versturen" }),
    );
    expect(
      within(dialog).getByText(
        "Schrijf in een paar woorden wat er niet meer klopt.",
      ),
    ).toBeTruthy();
    expect(calls.some((c) => c.name === "report_content")).toBe(false);
    await user.type(
      within(dialog).getByLabelText("Wat klopt er niet meer?"),
      "De SVB noemt nu een andere termijn.",
    );
    await user.click(
      within(dialog).getByRole("button", { name: "Melding versturen" }),
    );
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(calls.find((c) => c.name === "report_content")!.args).toEqual({
      p_kind: "country_rule",
      p_rule: "r-a1",
      p_page: "/projecten/p1/buitenland",
      p_message: "De SVB noemt nu een andere termijn.",
    });
    expect(
      await screen.findByText(
        "Je melding is binnen. We gaan het na en antwoorden je per mail.",
      ),
    ).toBeTruthy();
  });

  it("Klopt dit niet meer? na tien meldingen op een dag: het venster zegt het en blijft open", async () => {
    const { user } = open("/projecten/p1/buitenland", {
      report_content: "rate_limited",
    });
    await screen.findByText("Wat er voor Zwitserland geldt");
    await user.click(
      screen.getAllByRole("button", { name: "Klopt dit niet meer?" })[0]!,
    );
    const dialog = await screen.findByRole("dialog");
    await user.type(
      within(dialog).getByLabelText("Wat klopt er niet meer?"),
      "Iets",
    );
    await user.click(
      within(dialog).getByRole("button", { name: "Melding versturen" }),
    );
    expect(
      await within(dialog).findByText(
        "Je hebt vandaag al tien meldingen gestuurd. Morgen kan het weer.",
      ),
    ).toBeTruthy();
  });

  it("in Dossiers: het deel Buitenland alleen bij werk buiten Nederland (3.101)", async () => {
    open("/projecten/p1/dossiers");
    expect(
      await screen.findByRole("heading", { name: "Buitenland" }),
    ).toBeTruthy();
    expect(
      await screen.findByText("Wat er voor Zwitserland geldt"),
    ).toBeTruthy();
    document.body.innerHTML = "";
    open("/projecten/p1/dossiers", {
      project_abroad: { active: false, countries: [], people: [] },
    });
    expect(
      await screen.findByRole("heading", { name: "Documenten" }),
    ).toBeTruthy();
    expect(screen.queryByRole("heading", { name: "Buitenland" })).toBeNull();
  });
});

describe("E4.2 Documenten", () => {
  it("de telling, per persoon getekend of wacht, en Herinner alleen bij wie nog niet tekende", async () => {
    open("/projecten/p1/documenten");
    const card = (
      await screen.findByText("Huisreglement")
    ).closest<HTMLElement>("[data-project-document]")!;
    expect(within(card).getByText(/1 van 2 getekend/)).toBeTruthy();
    const signed = within(card).getByText(
      (_, el) => el?.textContent === "Getekend op 02-05-2099",
      { selector: "span.tabular-nums" },
    );
    // The date stays whole when the line wraps on a phone (rule 8).
    expect(
      within(signed)
        .getByText("02-05-2099")
        .classList.contains("whitespace-nowrap"),
    ).toBe(true);
    expect(within(card).getByText("Wacht")).toBeTruthy();
    expect(
      within(card).getAllByRole("button", { name: "Herinner" }),
    ).toHaveLength(1);
  });

  it("in Opzet: de naam komt uit het bestand, lezen staat voor, en een document kan voor een rol zijn", async () => {
    const { user } = open("/projecten/p1/opzet", { project_documents: [], project_roles_overview: [role] });
    expect(await screen.findByText(/Voeg documenten toe die een zzp'er/)).toBeTruthy();
    await user.click(await screen.findByRole("button", { name: "Document toevoegen" }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByRole("radio", { name: /Alleen lezen/ })).toHaveProperty("checked", true);
    expect(within(dialog).getByRole("radio", { name: "Iedereen op het project" })).toHaveProperty("checked", true);
    const add = within(dialog).getByRole("button", { name: "Document toevoegen" });
    await user.click(add);
    expect(within(dialog).getByText("Geef het document een naam.")).toBeTruthy();
    expect(within(dialog).getByText("Kies een pdf.")).toBeTruthy();
    const file = new File(["%PDF-1.4"], "Hijsplan hoofdpodium.pdf", { type: "application/pdf" });
    await user.upload(dialog.querySelector('input[type="file"]') as HTMLInputElement, file);
    expect(within(dialog).getByLabelText("Naam")).toHaveProperty("value", "Hijsplan hoofdpodium");
    await user.click(within(dialog).getByRole("radio", { name: "Alleen Rigger" }));
    const sent: Record<string, unknown>[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url: string, init: RequestInit) => {
        sent.push(JSON.parse(String(init.body)));
        return new Response(JSON.stringify({ ok: true, data: { documentId: "d9", requested: 0, mailed: 0 } }));
      }),
    );
    await user.click(add);
    await waitFor(() => expect(sent).toHaveLength(1));
    expect(sent[0]).toMatchObject({ title: "Hijsplan hoofdpodium", sign: false, role: "r1" });
    expect(await screen.findByText("Het document is toegevoegd.")).toBeTruthy();
  });

  it("in Opzet: de lijst zegt voor welke rol een document is", async () => {
    open("/projecten/p1/opzet", { project_documents: [{ ...documents[0], roleName: "Rigger" }], project_roles_overview: [role] });
    expect(await screen.findByText(/· alleen Rigger$/)).toBeTruthy();
  });
});
