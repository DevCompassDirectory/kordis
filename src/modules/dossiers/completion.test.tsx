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
  roleAnswers: [{ roleId: "r1", roleName: "Rigger", value: "a", note: null }],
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
    intakeVisible: true,
    intake: { filledAt: "2099-05-01T10:00:00Z", validUntil: "2100-05-01", clients: ["Drie of meer"], share: ["Minder dan de helft"], acquisition: ["Eigen netwerk"], declines: ["Ja"] },
    source: { version: "2027.1", note: "Belastingdienst, webmodule", url: null, lastCheckedAt: "2026-12-01" },
    facts: { termsBy: "Sven de Vries", adjustedBy: null, deviates: false, rateUnit: "day", terms: { rate_cents: 36000, rate_unit: "day" }, inquiries: null },
    questions: [
      question(1),
      question(7, { open: true, fact: "terms_origin" }),
      question(12, { scope: "person", roleAnswers: null, answer: null, fact: "intake" }),
    ],
    ...extra,
  };
}

function functions(answer: (name: string, body: Record<string, unknown>) => unknown) {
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
  id: "p1", org_id: "a", name: "Festival Noord", reference: null, starts_on: "2099-06-10", ends_on: "2099-06-14",
  location_name: null, city: null, country_code: "NL", client_name: null, is_auto_created: false, archived_at: null,
  leads: [], people: [], viewer: "manager",
};

function open(path: string, rpc: Record<string, unknown>) {
  const fake = fakeSupabase({
    user: { id: "u1", email: "petra@podium.nl" },
    tables: {
      org_members: [membership("a", "Podium Noord", "company", "planner")],
      organizations: [{ id: "a", free_dossiers_used: 0 }],
      org_entitlements: [{ org_id: "a", module_key: "core", is_active: true, source: "pilot", valid_until: "2099-12-31" }],
    },
    rpc: {
      admin_step: "none",
      project_detail: [project],
      job_proposals: [],
      booking_messages_for: [],
      project_documents: [],
      project_abroad: { active: false, countries: [], people: [] },
      project_chain: { roots: [], referrals: [] },
      ...rpc,
    },
  });
  const router = createMemoryRouter(
    [
      {
        Component: AppLayout,
        children: [
          { path: "/dossiers/:id/afronden", Component: CompletePage },
          { path: "/projecten/:id", Component: ProjectPage, children: [{ path: "dossiers", Component: ProjectDossiersTab }] },
          { path: "/projecten/:id/rollen/:roleId", Component: () => <p>rol</p> },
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
    const parsed = completionFrom(completion({ questions: [question(1, { options: options.map((o) => ({ ...o, direction: "employment" })) })] }));
    expect(JSON.stringify(parsed)).not.toMatch(/direction|employment/);
  });

  it("een vraag van de rol: een tik bevestigt hem voor deze persoon", async () => {
    const { user, calls } = open("/dossiers/d1/afronden", { dossier_completion: completion(), set_dossier_answer: "role" });
    expect(await screen.findByRole("heading", { name: "Afronden: Sven de Vries" })).toBeTruthy();
    expect(screen.getByText("0 van 3 vragen bevestigd")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Geldt ook voor Sven de Vries" }));
    await waitFor(() =>
      expect(calls.find((c) => c.name === "set_dossier_answer")?.args).toEqual({ target_dossier: "d1", target_question: "q1", new_value: "a", new_note: undefined }),
    );
  });

  it("anders voor deze persoon: pas opslaan met een toelichting", async () => {
    const { user, calls } = open("/dossiers/d1/afronden", { dossier_completion: completion(), set_dossier_answer: "deviation" });
    await user.click(await screen.findByRole("button", { name: "Voor Sven de Vries is het anders" }));
    await user.click(screen.getAllByLabelText("Samen afgestemd")[0]!);
    expect(calls.some((c) => c.name === "set_dossier_answer")).toBe(false);
    const save = screen.getByRole("button", { name: "Opslaan" });
    expect((save as HTMLButtonElement).disabled).toBe(true);
    await user.type(screen.getAllByRole("textbox")[0]!, "Hij werkt hier in een ploeg");
    await user.click(save);
    await waitFor(() =>
      expect(calls.find((c) => c.name === "set_dossier_answer")?.args).toMatchObject({ target_question: "q1", new_value: "b", new_note: "Hij werkt hier in een ploeg" }),
    );
  });

  it("vraag 7 staat open met de feiten; er is geen knop om alles te bevestigen", async () => {
    open("/dossiers/d1/afronden", { dossier_completion: completion() });
    expect(await screen.findByText("De voorwaarden zijn ingebracht door Sven de Vries.")).toBeTruthy();
    expect(screen.getByText("Deze vraag gaat over de afspraak met Sven de Vries. Kies wat voor hem geldt.")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Alles/ })).toBeNull();
  });

  it("vraag 7 met het antwoord van de rol: hij staat leeg, en hetzelfde kiezen slaat hem op", async () => {
    const { user, calls } = open("/dossiers/d1/afronden", { dossier_completion: completion(), set_dossier_answer: "role" });
    const seven = (await screen.findByText("Vraag 7")).closest("[data-question='7']") as HTMLElement;
    expect(seven.textContent).toContain("Rigger");
    const same = within(seven).getByLabelText("Hij bepaalt zelf hoe") as HTMLInputElement;
    expect(same.checked).toBe(false);
    await user.click(same);
    await waitFor(() =>
      expect(calls.find((c) => c.name === "set_dossier_answer")?.args).toMatchObject({ target_question: "q7", new_value: "a" }),
    );
  });

  it("niet geaccepteerd: stap 2 zegt waarom, met Herinner", async () => {
    const calls = functions(() => ({ ok: true, data: { bookingId: "b1", kind: "reminder", mailed: true } }));
    const { user } = open("/dossiers/d1/afronden", { dossier_completion: completion({ intakeVisible: false, intake: null }) });
    expect(await screen.findByText("Sven de Vries heeft de klus nog niet geaccepteerd. Zijn intake is daarom nog niet te zien.")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Herinner Sven de Vries" }));
    await waitFor(() => expect(calls.at(-1)).toEqual({ name: "remind-booking", body: { bookingId: "b1" } }));
  });

  it("alles bevestigd: Bekijk de uitkomst telt, en terug naar Dossiers met de volgende", async () => {
    const calls = functions(() => ({ ok: true, data: { dossierId: "d1", bookingId: "b1", projectId: "p1" } }));
    const confirmed = { value: "a", note: null, source: "role", confirmed: true };
    const all = completion({
      questions: [
        question(1, { answer: confirmed }),
        question(7, { open: true, answer: confirmed }),
        question(12, { scope: "person", roleAnswers: null, answer: { ...confirmed, source: "person" } }),
      ],
    });
    const people = {
      viewer: "manager",
      roles: [{ id: "r1", name: "Rigger", headcount: 2, startsOn: "2099-06-11", endsOn: "2099-06-13", hired: 2 }],
      people: [],
    };
    const { user, router } = open("/dossiers/d1/afronden", { dossier_completion: all, project_people: people });
    expect(await screen.findByText("3 van 3 vragen bevestigd")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Bekijk de uitkomst" }));
    await waitFor(() => expect(calls.at(-1)).toEqual({ name: "evaluate-dossier", body: { dossierId: "d1" } }));
    await waitFor(() => expect(router.state.location.pathname + router.state.location.search).toBe("/projecten/p1/dossiers?afgerond=b1"));
    expect(await screen.findByText("De uitkomst staat klaar. Je bekijkt en legt hem vast in het dossier.")).toBeTruthy();
  });

  it("nog niet alles bevestigd: de knop werkt niet", async () => {
    open("/dossiers/d1/afronden", { dossier_completion: completion() });
    const button = await screen.findByRole("button", { name: "Bekijk de uitkomst" });
    expect((button as HTMLButtonElement).disabled).toBe(true);
  });

  it("vastgelegd: afronden kan niet meer", async () => {
    open("/dossiers/d1/afronden", { dossier_completion: { state: "locked", id: "d1", bookingId: "b1" } });
    expect(await screen.findByText("Dit dossier is vastgelegd. Afronden kan niet meer.")).toBeTruthy();
  });
});
