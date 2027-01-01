// E9 Afronden per persoon (step 2.9, ARCHITECTUUR 3.70), inside the shell of the app, with a pretend Supabase
// and pretend functions. That no direction is readable and that the outcome counts, is checked in the
// database (N134 to N138); here what the planner sees and does.
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import AppLayout from "~/app/AppLayout";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import { completionFrom } from "~/modules/dossiers/completion";
import CompletePage from "~/modules/dossiers/pages/CompletePage";
import ProjectPage from "~/modules/projects/pages/ProjectPage";
import ProjectDossiersTab from "~/modules/projects/pages/ProjectDossiersTab";
import { fakeSupabase, membership } from "~/test/fakeSupabase";

const options = [
  { value: "a", label: "Hij bepaalt zelf hoe" },
  { value: "b", label: "Samen afgestemd" },
  { value: "c", label: "Het bedrijf bepaalt hoe" },
];

const question = (number: number, extra: Record<string, unknown> = {}) => ({
  id: `q${number}`,
  number,
  viewpointName: "Gezag",
  question: `Vraag ${number}`,
  help: null,
  scope: "role",
  open: false,
  fact: null,
  options,
  hints: [],
  roleAnswers: [
    {
      roleId: "r1",
      roleName: "Rigger",
      value: "a",
      note: null,
      answeredBy: "Petra Jansen",
      answeredAt: "2026-12-20T12:00:00.123456+00:00",
    },
  ],
  answer: { value: "a", note: null, source: "role", confirmed: false },
  ...extra,
});

function completion(extra: Record<string, unknown> = {}) {
  return {
    state: "draft",
    id: "d1",
    bookingId: "b1",
    bookingState: "accepted",
    projectId: "p1",
    projectName: "Festival Noord",
    personName: "Sven de Vries",
    orgName: "Podium Noord",
    roles: [{ id: "r1", name: "Rigger" }],
    hasOutcome: false,
    remindedToday: false,
    roleChanged: false,
    roleAnsweredAt: "2026-12-20T12:00:00.123456+00:00",
    termsFingerprint:
      "side:worker|adjusted:false|deviates:false|unit:day|rate:36000",
    others: [],
    intakeVisible: true,
    intake: {
      filledAt: "2099-05-01T10:00:00Z",
      validUntil: "2100-05-01",
      clients: ["Drie of meer"],
      share: ["Minder dan de helft"],
      acquisition: ["Eigen netwerk"],
      declines: ["Ja"],
    },
    source: {
      version: "2027.1",
      note: "Belastingdienst, webmodule",
      url: null,
      lastCheckedAt: "2026-12-01",
    },
    facts: {
      termsBy: "Sven de Vries",
      adjustedBy: null,
      deviates: false,
      rateUnit: "day",
      terms: { rate_cents: 36000, rate_unit: "day" },
      inquiries: null,
    },
    questions: [
      question(1),
      question(7, { open: true, fact: "terms_origin" }),
      question(12, {
        scope: "person",
        roleAnswers: null,
        answer: null,
        fact: "intake",
      }),
    ],
    ...extra,
  };
}

function functions(
  answer: (name: string, body: Record<string, unknown>) => unknown,
) {
  const calls: Array<{ name: string; body: Record<string, unknown> }> = [];
  vi.stubEnv("VITE_SUPABASE_URL", "https://proef.supabase.co");
  vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_proef");
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit) => {
      const name = url.split("/").pop()!;
      const body = JSON.parse(String(init.body)) as Record<string, unknown>;
      calls.push({ name, body });
      return new Response(JSON.stringify(answer(name, body)));
    }),
  );
  return calls;
}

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

function open(path: string, rpc: Record<string, unknown>) {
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
      job_proposals: [],
      booking_messages_for: [],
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
          { path: "/dossiers/:id/afronden", Component: CompletePage },
          {
            path: "/projecten/:id",
            Component: ProjectPage,
            children: [{ path: "dossiers", Component: ProjectDossiersTab }],
          },
          {
            path: "/projecten/:id/rollen/:roleId",
            Component: () => <p>rol</p>,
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

describe("E9 Afronden per persoon", () => {
  it("leest nooit een richting, ook niet als de database er een meestuurt", () => {
    const parsed = completionFrom(
      completion({
        questions: [
          question(1, {
            options: options.map((o) => ({ ...o, direction: "employment" })),
          }),
        ],
      }),
    );
    expect(JSON.stringify(parsed)).not.toMatch(/direction|employment/);
  });

  it("stap 1 zijn regels om te lezen: het antwoord van de rol, van wie en wanneer, en bij 7 de afspraak", async () => {
    open("/dossiers/d1/afronden", { dossier_completion: completion() });
    expect(
      await screen.findByText(
        "Lees de antwoorden van de rol Rigger. Klopt iets niet voor Sven de Vries, kies dan Wijzigen. Vraag 7, 8 en 9 gaan over zijn eigen afspraak; de feiten staan erbij.",
      ),
    ).toBeTruthy();
    const one = document.querySelector("[data-question='1']") as HTMLElement;
    expect(one.textContent).toContain("Hij bepaalt zelf hoe");
    expect(one.textContent).toContain(
      "antwoord van de rol Rigger · Petra Jansen · 20-12-2026",
    );
    expect(within(one).queryByRole("radio")).toBeNull();
    const seven = document.querySelector("[data-question='7']") as HTMLElement;
    expect(seven.querySelector("[data-facts]")?.textContent).toMatch(
      /^Uit zijn afspraak: De voorwaarden zijn ingebracht door Sven de Vries\./,
    );
    expect(screen.queryByText(/elke vraag apart/)).toBeNull();
  });

  it("Ik heb alles gelezen: een aanroep, met het moment van de rol en de afspraak zoals ze binnenkwamen", async () => {
    const { user, calls } = open("/dossiers/d1/afronden", {
      dossier_completion: completion(),
      confirm_role_answers: { code: "ok", count: 2 },
    });
    expect(
      await screen.findByText(
        "De 2 antwoorden van de rol die nog open staan, gelden daarmee ook voor Sven de Vries. Je bevestigt ze onder jouw naam.",
      ),
    ).toBeTruthy();
    await user.click(
      screen.getByRole("button", { name: "Ik heb alles gelezen" }),
    );
    await waitFor(() =>
      expect(
        calls.find((c) => c.name === "confirm_role_answers")?.args,
      ).toEqual({
        p_dossier: "d1",
        p_role_answered_at: "2026-12-20T12:00:00.123456+00:00",
        p_facts:
          "side:worker|adjusted:false|deviates:false|unit:day|rate:36000",
      }),
    );
    expect(calls.filter((c) => c.name === "set_dossier_answer")).toHaveLength(
      0,
    );
  });

  it("Ik heb alles gelezen, en intussen is er iets veranderd: niets bevestigd, en dat staat er", async () => {
    const { user } = open("/dossiers/d1/afronden", {
      dossier_completion: completion(),
      confirm_role_answers: { code: "stale" },
    });
    await user.click(
      await screen.findByRole("button", { name: /Ik heb alles gelezen/ }),
    );
    expect(
      await screen.findByText(
        "Er is iets veranderd aan de rol of de afspraak sinds je keek. Er is niets bevestigd. Lees de antwoorden opnieuw.",
      ),
    ).toBeTruthy();
  });

  it("Wijzigen: het antwoord van de rol staat gekozen, een ander antwoord vraagt een toelichting", async () => {
    const { user, calls } = open("/dossiers/d1/afronden", {
      dossier_completion: completion(),
      set_dossier_answer: "deviation",
    });
    await screen.findByText(/Lees de antwoorden van de rol/);
    const one = document.querySelector("[data-question='1']") as HTMLElement;
    await user.click(within(one).getByRole("button", { name: "Wijzigen" }));
    const card = document.querySelector("[data-question='1']") as HTMLElement;
    expect(
      (within(card).getByLabelText("Hij bepaalt zelf hoe") as HTMLInputElement)
        .checked,
    ).toBe(true);
    await user.click(within(card).getByLabelText("Samen afgestemd"));
    expect(calls.some((c) => c.name === "set_dossier_answer")).toBe(false);
    const save = within(card).getByRole("button", { name: "Opslaan" });
    expect((save as HTMLButtonElement).disabled).toBe(true);
    await user.type(
      within(card).getByRole("textbox"),
      "Hij werkt hier in een ploeg",
    );
    await user.click(save);
    await waitFor(() =>
      expect(
        calls.find((c) => c.name === "set_dossier_answer")?.args,
      ).toMatchObject({
        target_question: "q1",
        new_value: "b",
        new_note: "Hij werkt hier in een ploeg",
      }),
    );
  });

  it("Wijzigen bij vraag 7: het antwoord van de rol staat gekozen, en Opslaan met hetzelfde bevestigt hem", async () => {
    const { user, calls } = open("/dossiers/d1/afronden", {
      dossier_completion: completion(),
      set_dossier_answer: "role",
    });
    await screen.findByText(/Lees de antwoorden van de rol/);
    await user.click(
      within(
        document.querySelector("[data-question='7']") as HTMLElement,
      ).getByRole("button", { name: "Wijzigen" }),
    );
    const seven = document.querySelector("[data-question='7']") as HTMLElement;
    expect(seven.textContent).toContain("Rigger");
    expect(
      (within(seven).getByLabelText("Hij bepaalt zelf hoe") as HTMLInputElement)
        .checked,
    ).toBe(true);
    await user.click(within(seven).getByRole("button", { name: "Opslaan" }));
    await waitFor(() =>
      expect(calls.find((c) => c.name === "set_dossier_answer")?.args).toEqual({
        target_dossier: "d1",
        target_question: "q7",
        new_value: "a",
        new_note: undefined,
        shown_facts:
          "side:worker|adjusted:false|deviates:false|unit:day|rate:36000",
      }),
    );
  });

  it("vraag 7 bewaren terwijl de afspraak intussen veranderde: niets bewaard, en dat staat er", async () => {
    const { user, calls } = open("/dossiers/d1/afronden", {
      dossier_completion: completion(),
      set_dossier_answer: new Error(
        "The agreement changed since the screen loaded",
      ),
    });
    await screen.findByText(/Lees de antwoorden van de rol/);
    await user.click(
      within(
        document.querySelector("[data-question='7']") as HTMLElement,
      ).getByRole("button", { name: "Wijzigen" }),
    );
    await user.click(
      within(
        document.querySelector("[data-question='7']") as HTMLElement,
      ).getByRole("button", { name: "Opslaan" }),
    );
    expect(
      await screen.findByText(
        "Er is iets veranderd aan de rol of de afspraak sinds je keek. Er is niets bevestigd. Lees de antwoorden opnieuw.",
      ),
    ).toBeTruthy();
    expect(
      calls.filter((c) => c.name === "dossier_completion").length,
    ).toBeGreaterThan(1);
  });

  it("de kop noemt rol, project en dagen; stap 2 staat er meteen, en een keuze bevestigt vraag 12 (O.62)", async () => {
    const { calls } = open("/dossiers/d1/afronden", {
      dossier_completion: completion({ startsOn: "2027-01-15", endsOn: "2027-01-17" }),
      set_dossier_answer: "person",
    });
    expect(await screen.findByText("Rigger · Festival Noord · vr 15 tot zo 17 jan 2027")).toBeTruthy();
    expect(screen.getByText("vraag 1 en 7")).toBeTruthy();
    const step2 = document.querySelector("[data-step='2']") as HTMLElement;
    const radios = within(step2).getAllByRole("radio");
    expect(radios).toHaveLength(3);
    await userEvent.setup().click(radios[0]!);
    await waitFor(() =>
      expect(calls.find((c) => c.name === "set_dossier_answer")?.args).toMatchObject({ target_question: "q12", new_value: "a" }),
    );
  });

  it("rollen met een ander antwoord: die vraag staat bovenaan als volle vraag, en de knop telt hem niet", async () => {
    const differ = question(4, {
      roleAnswers: [
        { roleId: "r1", roleName: "Rigger", value: "a", note: null },
        { roleId: "r2", roleName: "Stagehand", value: "c", note: null },
      ],
      answer: null,
    });
    open("/dossiers/d1/afronden", {
      dossier_completion: completion({
        roles: [
          { id: "r1", name: "Rigger" },
          { id: "r2", name: "Stagehand" },
        ],
        questions: [
          question(1),
          differ,
          question(7, { open: true, fact: "terms_origin" }),
        ],
      }),
    });
    expect(
      await screen.findByText(
        "De rollen van Sven de Vries hebben hier een ander antwoord. Kies wat voor hem op deze klus geldt.",
      ),
    ).toBeTruthy();
    const step1 = document.querySelector("[data-step='1']") as HTMLElement;
    const four = step1.querySelector("[data-question='4']") as HTMLElement;
    expect(
      four.compareDocumentPosition(step1.querySelector("[data-question='1']")!) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(within(four).getAllByRole("radio")).toHaveLength(3);
    expect(
      screen.getByText(
        "De 2 antwoorden van de rol die nog open staan, gelden daarmee ook voor Sven de Vries. Je bevestigt ze onder jouw naam.",
      ),
    ).toBeTruthy();
  });
  it("stap 1 bevestigd: ingeklapt met wie en wanneer, en Bekijken of wijzigen geeft elk gezichtspunt Wijzigen", async () => {
    const done = {
      value: "a",
      note: null,
      source: "role",
      confirmed: true,
      confirmedHow: "all_person",
      confirmedBy: "Petra Jansen",
      confirmedAt: "2026-12-25T10:00:00+00:00",
    };
    const { user } = open("/dossiers/d1/afronden", {
      dossier_completion: completion({
        questions: [
          question(1, { answer: done }),
          question(7, { open: true, fact: "terms_origin", answer: done }),
          question(12, {
            scope: "person",
            roleAnswers: null,
            answer: null,
            fact: "intake",
          }),
        ],
      }),
    });
    expect(
      await screen.findByText(
        "Stap 1 bevestigd door Petra Jansen op 25-12-2026",
      ),
    ).toBeTruthy();
    expect(document.querySelector("[data-row]")).toBeNull();
    expect(
      screen.queryByRole("button", { name: /Ik heb alles gelezen/ }),
    ).toBeNull();
    // Step 2 is there at once: question 12.
    expect(
      document.querySelector("[data-step='2'] [data-question='12']"),
    ).toBeTruthy();
    await user.click(
      screen.getByRole("button", { name: "Bekijken of wijzigen" }),
    );
    expect(document.querySelectorAll("[data-row]")).toHaveLength(2);
    expect(
      within(
        document.querySelector("[data-step='1']") as HTMLElement,
      ).getAllByRole("button", { name: "Wijzigen" }),
    ).toHaveLength(2);
  });

  it("ook vraag 12 en 13 houden Wijzigen nadat ze bevestigd zijn", async () => {
    const done = {
      value: "a",
      note: null,
      source: "role",
      confirmed: true,
      confirmedHow: "all_person",
      confirmedBy: "Petra Jansen",
      confirmedAt: "2026-12-25T10:00:00+00:00",
    };
    const own = {
      value: "a",
      note: null,
      source: "person",
      confirmed: true,
      confirmedHow: "single",
      confirmedBy: "Petra Jansen",
      confirmedAt: "2026-12-25T10:05:00+00:00",
    };
    open("/dossiers/d1/afronden", {
      dossier_completion: completion({
        questions: [
          question(1, { answer: done }),
          question(12, {
            scope: "person",
            roleAnswers: null,
            answer: own,
            fact: "intake",
          }),
        ],
      }),
    });
    await screen.findByText("Vraag 12");
    const step2 = document.querySelector("[data-step='2']") as HTMLElement;
    expect(
      within(step2).getByRole("button", { name: "Wijzigen" }),
    ).toBeTruthy();
  });

  describe("Ook voor de andere van de rol", () => {
    const done = {
      value: "a",
      note: null,
      source: "role",
      confirmed: true,
      confirmedHow: "all_person",
      confirmedBy: "Petra Jansen",
      confirmedAt: "2026-12-25T10:00:00+00:00",
    };
    const facts = (extra: Record<string, unknown> = {}) => ({
      termsBy: "Podium Noord",
      adjustedBy: null,
      deviates: false,
      rateUnit: "day",
      rateCents: 36000,
      ...extra,
    });
    const other = (
      id: string,
      name: string,
      extra: Record<string, unknown> = {},
    ) => ({
      bookingId: id,
      dossierId: null,
      personName: name,
      facts: facts(),
      fingerprint: "fp",
      sameFacts: true,
      reason: null,
      ...extra,
    });
    const withOthers = completion({
      questions: [
        question(1, { answer: done }),
        question(7, { open: true, answer: done }),
      ],
      others: [
        {
          roleId: "r1",
          roleName: "Rigger",
          roleAnsweredAt: "2026-12-20T12:00:00.123456+00:00",
          people: [
            other("b2", "Anna Bakker"),
            other("b3", "Bram Smit", {
              sameFacts: false,
              facts: facts({ rateUnit: "hour", rateCents: 4500 }),
              fingerprint: "fp2",
            }),
            other("b4", "Cor Visser", { reason: "locked" }),
            other("b5", "Dirk de Boer", { reason: "multi_role" }),
          ],
        },
      ],
    });

    it("de knop telt wie mee kan; het paneel groepeert, en wie niet mee kan staat er met de reden", async () => {
      const { user } = open("/dossiers/d1/afronden", {
        dossier_completion: withOthers,
      });
      await user.click(
        await screen.findByRole("button", {
          name: "Ook voor de andere 2 van Rigger",
        }),
      );
      const sheet = await screen.findByRole("dialog", {
        name: "Dezelfde antwoorden voor Rigger",
      });
      const same = sheet.querySelector("[data-group='same']") as HTMLElement;
      expect(
        within(same).getByText("Dezelfde afspraak als Sven de Vries"),
      ).toBeTruthy();
      expect(
        (within(same).getByRole("checkbox") as HTMLInputElement).checked,
      ).toBe(true);
      expect(same.textContent).toContain("Anna Bakker");
      expect(same.textContent).toContain("De prijs is per dag.");
      const differ = sheet.querySelector("[data-group='other']") as HTMLElement;
      expect(differ.textContent).toContain("Bram Smit");
      expect(differ.textContent).toContain("De prijs is per uur.");
      expect(
        within(differ).getByText(
          "Vraag 7, 8 en 9 blijven open voor Bram Smit. De afspraak met Bram Smit is anders.",
        ),
      ).toBeTruthy();
      const excluded = sheet.querySelector(
        "[data-group='excluded']",
      ) as HTMLElement;
      expect(within(excluded).queryByRole("checkbox")).toBeNull();
      expect(
        within(excluded).getByText(
          "Het dossier van Cor Visser is al vastgelegd.",
        ),
      ).toBeTruthy();
      expect(
        within(excluded).getByText(
          "Dirk de Boer heeft meer rollen met een ander antwoord. Rond Dirk de Boer apart af.",
        ),
      ).toBeTruthy();
      expect(
        within(sheet).getByRole("button", { name: "Bevestig voor 2 mensen" }),
      ).toBeTruthy();
    });

    it("bevestigen: een aanroep voor de aangevinkte mensen, en bij een andere afspraak blijven 7, 8 en 9 open", async () => {
      const { user, calls } = open("/dossiers/d1/afronden", {
        dossier_completion: withOthers,
        confirm_role_answers_for_role: [
          { booking_id: "b2", dossier_id: "d2", result: "ok", confirmed: 11 },
          {
            booking_id: "b3",
            dossier_id: "d3",
            result: "ok_without_terms",
            confirmed: 8,
          },
        ],
      });
      await user.click(
        await screen.findByRole("button", {
          name: "Ook voor de andere 2 van Rigger",
        }),
      );
      const sheet = await screen.findByRole("dialog");
      await user.click(
        within(sheet).getByRole("button", { name: "Bevestig voor 2 mensen" }),
      );
      await waitFor(() =>
        expect(
          calls.find((c) => c.name === "confirm_role_answers_for_role")?.args,
        ).toEqual({
          p_role: "r1",
          p_bookings: ["b2", "b3"],
          p_role_answered_at: "2026-12-20T12:00:00.123456+00:00",
          p_facts:
            "side:worker|adjusted:false|deviates:false|unit:day|rate:36000",
        }),
      );
      expect(
        await screen.findByText(
          "Voor 2 mensen bevestigd. Bij ieder staan nog vraag 12 en 13.",
        ),
      ).toBeTruthy();
      expect(
        screen.getByText(
          "Bij een persoon blijven vraag 7, 8 en 9 open, omdat de afspraak anders is.",
        ),
      ).toBeTruthy();
    });

    it("een vinkje uit: die persoon gaat niet mee", async () => {
      const { user, calls } = open("/dossiers/d1/afronden", {
        dossier_completion: withOthers,
        confirm_role_answers_for_role: [
          { booking_id: "b2", dossier_id: "d2", result: "ok", confirmed: 11 },
        ],
      });
      await user.click(
        await screen.findByRole("button", {
          name: "Ook voor de andere 2 van Rigger",
        }),
      );
      const sheet = await screen.findByRole("dialog");
      await user.click(
        within(
          sheet.querySelector("[data-group='other']") as HTMLElement,
        ).getByRole("checkbox"),
      );
      await user.click(
        within(sheet).getByRole("button", {
          name: "Bevestig voor een persoon",
        }),
      );
      await waitFor(() =>
        expect(
          calls.find((c) => c.name === "confirm_role_answers_for_role")?.args,
        ).toMatchObject({ p_bookings: ["b2"] }),
      );
    });

    it("intussen veranderd: wie stale is, is niet bevestigd, en dat staat er", async () => {
      const { user } = open("/dossiers/d1/afronden", {
        dossier_completion: withOthers,
        confirm_role_answers_for_role: [
          { booking_id: "b2", dossier_id: "d2", result: "ok", confirmed: 11 },
          { booking_id: "b3", dossier_id: null, result: "stale", confirmed: 0 },
        ],
      });
      await user.click(
        await screen.findByRole("button", {
          name: "Ook voor de andere 2 van Rigger",
        }),
      );
      await user.click(
        within(await screen.findByRole("dialog")).getByRole("button", {
          name: "Bevestig voor 2 mensen",
        }),
      );
      expect(
        await screen.findByText(
          "Voor een persoon bevestigd. Daar staan nog vraag 12 en 13.",
        ),
      ).toBeTruthy();
      expect(
        screen.getByText(
          "Bij een persoon is er iets veranderd sinds je keek. Die is niet bevestigd. Bekijk de lijst opnieuw.",
        ),
      ).toBeTruthy();
    });

    it("niemand die mee kan: geen knop", async () => {
      const locked = completion({
        questions: [question(1, { answer: done })],
        others: [
          {
            roleId: "r1",
            roleName: "Rigger",
            roleAnsweredAt: null,
            people: [other("b4", "Cor Visser", { reason: "locked" })],
          },
        ],
      });
      open("/dossiers/d1/afronden", { dossier_completion: locked });
      await screen.findByText(/Stap 1 bevestigd/);
      expect(
        screen.queryByRole("button", { name: /Ook voor de andere/ }),
      ).toBeNull();
    });
  });

  it("niet geaccepteerd: stap 2 zegt waarom, met Herinner", async () => {
    const calls = functions(() => ({
      ok: true,
      data: { bookingId: "b1", kind: "reminder", mailed: true },
    }));
    const { user } = open("/dossiers/d1/afronden", {
      dossier_completion: completion({ intakeVisible: false, intake: null }),
    });
    expect(
      await screen.findByText(
        "Sven de Vries heeft de klus nog niet geaccepteerd. Zijn intake is daarom nog niet te zien.",
      ),
    ).toBeTruthy();
    await user.click(
      screen.getByRole("button", { name: "Herinner Sven de Vries" }),
    );
    await waitFor(() =>
      expect(calls.at(-1)).toEqual({
        name: "remind-booking",
        body: { bookingId: "b1" },
      }),
    );
  });

  it("alles bevestigd: Bekijk de uitkomst telt, en terug naar Dossiers met de volgende", async () => {
    const calls = functions(() => ({
      ok: true,
      data: { dossierId: "d1", bookingId: "b1", projectId: "p1" },
    }));
    const confirmed = {
      value: "a",
      note: null,
      source: "role",
      confirmed: true,
    };
    const all = completion({
      questions: [
        question(1, { answer: confirmed }),
        question(7, { open: true, answer: confirmed }),
        question(12, {
          scope: "person",
          roleAnswers: null,
          answer: { ...confirmed, source: "person" },
        }),
      ],
    });
    const people = {
      viewer: "manager",
      roles: [
        {
          id: "r1",
          name: "Rigger",
          headcount: 2,
          startsOn: "2099-06-11",
          endsOn: "2099-06-13",
          hired: 2,
        },
      ],
      people: [],
    };
    const { user, router } = open("/dossiers/d1/afronden", {
      dossier_completion: all,
      project_people: people,
      // Dossiers reads its list per party (O.53a).
      project_parties: { viewer: "manager", firstShiftOn: "2099-06-11", parties: [] },
    });
    // Everything is confirmed: the button works, and the count that stood under it while it waited is gone.
    const outcome = await screen.findAllByRole("button", {
      name: "Bevestigen en uitkomst zien",
    });
    for (const button of outcome)
      expect((button as HTMLButtonElement).disabled).toBe(false);
    expect(screen.getByText("3 van 3 vragen bevestigd")).toBeTruthy();
    // Step 2 confirmed: one card with a row per question, no card per question.
    const step2 = document.querySelector("[data-step='2']") as HTMLElement;
    expect(step2.querySelectorAll("[data-card]")).toHaveLength(1);
    expect(
      step2.querySelector("li [data-question='12'][data-confirmed]"),
    ).toBeTruthy();
    // The back link names the project, and goes to its Dossiers.
    expect(
      screen
        .getByRole("link", { name: "Naar Festival Noord" })
        .getAttribute("href"),
    ).toBe("/projecten/p1/dossiers");
    await user.click(
      screen.getAllByRole("button", { name: "Bevestigen en uitkomst zien" })[0]!,
    );
    await waitFor(() =>
      expect(calls.at(-1)).toEqual({
        name: "evaluate-dossier",
        body: { dossierId: "d1" },
      }),
    );
    await waitFor(() =>
      expect(
        router.state.location.pathname + router.state.location.search,
      ).toBe("/projecten/p1/dossiers?afgerond=b1"),
    );
    expect(
      await screen.findByText(
        "De uitkomst staat klaar. Je bekijkt en legt hem vast in het dossier.",
      ),
    ).toBeTruthy();
  });

  it("nog niet alles bevestigd: de knop werkt niet", async () => {
    open("/dossiers/d1/afronden", { dossier_completion: completion() });
    const buttons = await screen.findAllByRole("button", {
      name: "Bevestigen en uitkomst zien",
    });
    for (const button of buttons)
      expect((button as HTMLButtonElement).disabled).toBe(true);
    // Why it waits stands beside the button in the bar.
    expect(
      screen.getAllByText("0 van 3 vragen bevestigd").length,
    ).toBeGreaterThan(0);
  });

  it("vastgelegd: afronden kan niet meer", async () => {
    open("/dossiers/d1/afronden", {
      dossier_completion: { state: "locked", id: "d1", bookingId: "b1" },
    });
    expect(
      await screen.findByText(
        "Dit dossier is vastgelegd. Afronden kan niet meer.",
      ),
    ).toBeTruthy();
    // The page has a title and the way on to the dossier.
    expect(
      screen.getByRole("heading", { level: 1, name: "Afronden" }),
    ).toBeTruthy();
    for (const link of screen.getAllByRole("link", {
      name: "Naar het dossier",
    }))
      expect(link.getAttribute("href")).toBe("/dossiers/d1");
  });
});
