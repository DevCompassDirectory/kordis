// E10, E12, F9 and D5 (step 2.4, ARCHITECTUUR 3.64), inside the shell of the app, with a pretend Supabase
// and pretend functions. That the phone number of a planner never reaches the zzp'er is checked in the
// database (N104); here the pages show only what the functions give.
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import AppLayout from "~/app/AppLayout";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import ClientPage from "~/modules/network/pages/ClientPage";
import ClientsPage from "~/modules/network/pages/ClientsPage";
import IntroPage from "~/modules/network/pages/IntroPage";
import NetworkPage from "~/modules/network/pages/NetworkPage";
import NetworkPersonPage from "~/modules/network/pages/NetworkPersonPage";
import { fakeSupabase, membership } from "~/test/fakeSupabase";

const cert = (
  type_key: string,
  name: string,
  status = "valid",
  valid_until: string | null = "2099-01-01",
) => ({ type_key, custom_name: null, name, valid_until, status });
const person = (
  id: string,
  name: string,
  extra: Record<string, unknown> = {},
) => ({
  id,
  state: "active",
  initiated_by_side: "hiring_org",
  person_name: name,
  business_name: null,
  city: null,
  invite_email: null,
  invite_name: null,
  shares_passport: false,
  certificates: [],
  last_job: null,
  groups: [],
  created_at: "2026-11-01T10:00:00Z",
  accepted_at: "2026-11-02T10:00:00Z",
  ended_at: null,
  ...extra,
});

const sven = person("c1", "Sven de Vries", {
  business_name: "Sven Rigging",
  city: "Zwolle",
  shares_passport: true,
  certificates: [cert("vca_basis", "VCA Basis", "expiring")],
  groups: ["g1"],
  last_job: "2026-10-01",
});
const anna = person("c2", "Anna Bakker", { city: "Utrecht" });
const sent = person("c3", "", {
  state: "invited",
  person_name: null,
  invite_name: "Tom",
  invite_email: "tom@licht.nl",
  accepted_at: null,
});
const received = person("c4", "Eva Jansen", {
  state: "invited",
  initiated_by_side: "worker",
  accepted_at: null,
});
const gone = person("c5", "Kees Smit", {
  state: "ended",
  ended_at: "2026-12-01T10:00:00Z",
});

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

function open(
  path: string,
  {
    role = "planner",
    kind = "company" as "company" | "sole_trader",
    rpc = {} as Record<string, unknown>,
    user = { id: "u1", email: "petra@podium.nl" } as {
      id: string;
      email: string;
    } | null,
    tables = {} as Record<string, unknown[]>,
  } = {},
) {
  const fake = fakeSupabase({
    user,
    tables: {
      org_members: [
        membership(
          "a",
          kind === "company" ? "Podium Noord" : "Sven Rigging",
          kind,
          role,
        ),
      ],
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
      connection_groups: [{ id: "g1", org_id: "a", name: "Riggers" }],
      ...tables,
    },
    rpc: {
      admin_step: "none",
      network_overview: [sven, anna, sent, received, gone],
      ...rpc,
    },
  });
  const router = createMemoryRouter(
    [
      { path: "/kennismaking/:token", Component: IntroPage },
      { path: "/opdrachtgevers/:id", Component: () => <p>relatie geopend</p> },
      {
        Component: AppLayout,
        children: [
          { path: "/netwerk", Component: NetworkPage },
          { path: "/netwerk/:id", Component: NetworkPersonPage },
          { path: "/opdrachtgevers", Component: ClientsPage },
          { path: "/opdrachtgever/:id", Component: ClientPage },
          {
            path: "/berichten/:soort/:id",
            Component: () => <p>gesprek geopend</p>,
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

describe("Netwerk (E10)", () => {
  it("toont wie actief is, de open uitnodigingen apart en wie er was onder Eerder", async () => {
    open("/netwerk");
    const row = await screen.findByText("Sven de Vries");
    expect(row.closest("[data-person]")).toBeTruthy();
    // From lg a column per value under a heading: the mark for a certificate on a line under the passport.
    const sven = row.closest("a") as HTMLElement;
    expect(within(sven).getByText("Deelt zijn paspoort")).toBeTruthy();
    expect(
      within(sven).getByText("Een certificaat verloopt binnenkort"),
    ).toBeTruthy();
    const header = document.querySelector("[data-list-header]")!;
    expect(header.textContent).toContain("Paspoort");
    expect(header.textContent).toContain("Afspraak");
    expect(header.textContent).toContain("Laatste klus");
    expect(header.textContent).toContain("Groepen");
    // In its column, from lg, the last job is the date alone.
    const column = [...sven.querySelectorAll(".max-lg\\:hidden")].map(
      (e) => e.textContent,
    );
    expect(column.some((t) => /^\d{2}-\d{2}-\d{4}$/.test(t ?? ""))).toBe(true);
  });

  it("zet naast het menu op een smal scherm de waarden onder de naam, elk met wat het is", async () => {
    open("/netwerk");
    const row = await screen.findByText("Sven de Vries");
    // Below lg (980 pixels) the List stacks the row: the values under the name, one per line.
    expect((row.closest("[data-list]") as HTMLElement).dataset.listStack).toBe(
      "lg",
    );
    const sven = row.closest("a") as HTMLElement;
    const stacked = [...sven.querySelectorAll(".lg\\:hidden")].map(
      (e) => e.textContent,
    );
    expect(stacked).toContain(
      "Deelt zijn paspoort · Een certificaat verloopt binnenkort",
    );
    expect(
      stacked.some((t) => /^Laatste klus: \d{2}-\d{2}-\d{4}$/.test(t ?? "")),
    ).toBe(true);
    expect(
      within(
        (row.closest("li, [role='row'], a") as HTMLElement) ?? document.body,
      ).getAllByText("Riggers").length,
    ).toBeGreaterThan(0);
    const pending = document.querySelector("[data-pending]") as HTMLElement;
    expect(within(pending).getByText(/Verstuurd aan Tom op/)).toBeTruthy();
    expect(
      within(pending).getByText("Eva Jansen wil kennismaken"),
    ).toBeTruthy();
    expect(screen.getByText("Eerder")).toBeTruthy();
    expect(document.querySelectorAll("[data-person]")).toHaveLength(2);
  });

  it("filtert op een certificaat en zegt hoeveel mensen niet delen", async () => {
    const { user } = open("/netwerk");
    await screen.findByText("Sven de Vries");
    await user.selectOptions(screen.getByLabelText("Certificaat"), "VCA Basis");
    expect(screen.queryByText("Anna Bakker")).toBeNull();
    expect(
      screen.getByText(
        "Je ziet alleen wie zijn paspoort met jullie deelt. 1 mensen delen niet en staan er daarom niet bij.",
      ),
    ).toBeTruthy();
  });

  it("een projectleider ziet de mensen op zijn projecten en nodigt niet uit", async () => {
    open("/netwerk", { role: "project_lead" });
    expect(
      await screen.findByText("Je ziet de mensen op je eigen projecten."),
    ).toBeTruthy();
    expect(
      screen.queryByRole("button", { name: "Iemand uitnodigen" }),
    ).toBeNull();
    expect(document.querySelector("[data-pending]")).toBeNull();
  });

  it("nodigt iemand uit met invite-connection, en zegt het als hij er al staat", async () => {
    const calls = functions((_name, body) =>
      body.email === "sven@rigging.nl"
        ? { ok: false, error: { code: "conflict", reason: "connected" } }
        : { ok: true, data: { connectionId: "c9", email: body.email } },
    );
    const { user } = open("/netwerk");
    await screen.findByText("Sven de Vries");
    await user.click(
      screen.getAllByRole("button", { name: "Iemand uitnodigen" })[0]!,
    );
    const dialog = await screen.findByRole("dialog");
    await user.type(
      within(dialog).getByRole("textbox", { name: "E-mailadres" }),
      "sven@rigging.nl",
    );
    await user.click(
      within(dialog).getByRole("button", { name: "Uitnodiging versturen" }),
    );
    expect(
      await within(dialog).findByText(
        "sven@rigging.nl staat al in je netwerk.",
      ),
    ).toBeTruthy();
    await user.clear(
      within(dialog).getByRole("textbox", { name: "E-mailadres" }),
    );
    await user.type(
      within(dialog).getByRole("textbox", { name: "Naam" }),
      "Joost",
    );
    await user.type(
      within(dialog).getByRole("textbox", { name: "E-mailadres" }),
      "joost@licht.nl",
    );
    await user.click(
      within(dialog).getByRole("button", { name: "Uitnodiging versturen" }),
    );
    expect(
      await screen.findByText(
        "De uitnodiging is verstuurd naar joost@licht.nl.",
      ),
    ).toBeTruthy();
    expect(calls.at(-1)).toEqual({
      name: "invite-connection",
      body: {
        orgId: "a",
        side: "hiring_org",
        email: "joost@licht.nl",
        name: "Joost",
      },
    });
  });

  it("accepteert een ontvangen uitnodiging voor het eigen bedrijf", async () => {
    const calls = functions(() => ({
      ok: true,
      data: { connectionId: "c4", side: "worker" },
    }));
    const { user } = open("/netwerk");
    await screen.findByText("Eva Jansen wil kennismaken");
    await user.click(screen.getByRole("button", { name: "Accepteren" }));
    expect(
      await screen.findByText("Eva Jansen staat nu in je netwerk."),
    ).toBeTruthy();
    expect(calls[0]).toEqual({
      name: "accept-connection",
      body: { action: "accept", connectionId: "c4", orgId: "a" },
    });
  });
});

const detail = (extra: Record<string, unknown> = {}) => ({
  ...sven,
  hiring_org_id: "a",
  email: "sven@rigging.nl",
  phone: "06 12345678",
  ended_by: null,
  insurances: [
    { kind: "Aansprakelijkheid", valid_until: "2099-01-01", status: "valid" },
  ],
  intake_valid: true,
  jobs: [
    {
      booking_id: "b1",
      project_id: "p1",
      project_name: "Festival Noord",
      role_name: "Rigger",
      starts_on: "2026-10-01",
      ends_on: "2026-10-03",
      state: "accepted",
      dossier_id: null,
    },
  ],
  ...extra,
});

describe("Persoon in het netwerk (E12)", () => {
  it("toont contact, het gedeelde paspoort, de klussen en de groepen", async () => {
    open("/netwerk/c1", { rpc: { network_person: detail() } });
    expect(
      await screen.findByRole("heading", { name: "Sven de Vries" }),
    ).toBeTruthy();
    expect(screen.getByRole("link", { name: "06 12345678" })).toBeTruthy();
    const passport = document.querySelector(
      "[data-passport='shared']",
    ) as HTMLElement;
    expect(within(passport).getByText("VCA Basis")).toBeTruthy();
    expect(within(passport).getByText("Aansprakelijkheid")).toBeTruthy();
    expect(within(passport).getByText("De intake is geldig.")).toBeTruthy();
    expect(screen.getByText("Festival Noord")).toBeTruthy();
    expect(
      (document.querySelector("[data-groups]") as HTMLElement).textContent,
    ).toBe("Riggers");
  });

  it("wie niet deelt, toont geen paspoort", async () => {
    open("/netwerk/c2", {
      rpc: {
        network_person: detail({
          shares_passport: false,
          certificates: [],
          insurances: [],
          intake_valid: null,
        }),
      },
    });
    expect(
      await screen.findByText(/deelt zijn paspoort niet met jullie/),
    ).toBeTruthy();
    expect(document.querySelector("[data-passport='shared']")).toBeNull();
  });

  it("een open uitnodiging herinneren stuurt een nieuwe link", async () => {
    const calls = functions(() => ({
      ok: true,
      data: { connectionId: "c3", email: "tom@licht.nl" },
    }));
    const { user } = open("/netwerk/c3", {
      rpc: {
        network_person: detail({ ...sent, email: null, phone: null, jobs: [] }),
      },
    });
    await user.click(await screen.findByRole("button", { name: "Herinner" }));
    expect(
      await screen.findByText(
        "De uitnodiging is opnieuw verstuurd naar tom@licht.nl.",
      ),
    ).toBeTruthy();
    expect(calls[0]).toEqual({
      name: "invite-connection",
      body: { connectionId: "c3" },
    });
  });

  it("de groepen kiezen schrijft in de tabel van de groepen", async () => {
    const { user, writes } = open("/netwerk/c1", {
      rpc: { network_person: detail({ groups: [] }) },
    });
    // The groups stand in the column on the right; Wijzigen opens the dialog Groepen kiezen.
    await user.click(
      await screen.findByRole("button", { name: /Wijzigen.*Groepen/ }),
    );
    expect(
      await screen.findByRole("dialog", { name: "Groepen kiezen" }),
    ).toBeTruthy();
    await user.click(await screen.findByRole("checkbox", { name: "Riggers" }));
    await user.click(screen.getByRole("button", { name: "Opslaan" }));
    expect(await screen.findByText("De groepen zijn bijgewerkt.")).toBeTruthy();
    expect(writes).toEqual([
      {
        table: "connection_group_members",
        action: "insert",
        rows: [{ group_id: "g1", connection_id: "c1" }],
      },
    ]);
  });

  it("de relatie beeindigen loopt via end_connection", async () => {
    const { user, calls } = open("/netwerk/c1", {
      rpc: { network_person: detail(), end_connection: null },
    });
    // Ending stands in Meer, after a line (redesign rule 2).
    await user.click(await screen.findByRole("button", { name: "Meer" }));
    await user.click(
      await screen.findByRole("menuitem", { name: "De relatie beeindigen" }),
    );
    const dialog = await screen.findByRole("dialog");
    await user.click(
      within(dialog).getByRole("button", { name: "De relatie beeindigen" }),
    );
    expect(
      await screen.findByText("De relatie met Sven de Vries is beeindigd."),
    ).toBeTruthy();
    expect(calls.some((c) => c.name === "end_connection")).toBe(true);
  });
});

const company = (
  id: string,
  name: string,
  extra: Record<string, unknown> = {},
) => ({
  id,
  state: "active",
  initiated_by_side: "hiring_org",
  org_name: name,
  city: "Groningen",
  invite_email: null,
  shares_passport: false,
  jobs: 2,
  created_at: "2026-11-01T10:00:00Z",
  accepted_at: "2026-11-02T10:00:00Z",
  ended_at: null,
  ...extra,
});

describe("Opdrachtgevers (F9)", () => {
  it("toont de opdrachtgevers en een uitnodiging die binnenkwam", async () => {
    open("/opdrachtgevers", {
      kind: "sole_trader",
      role: "owner",
      rpc: {
        client_overview: [
          company("k1", "Podium Noord"),
          company("k2", "Licht en Zo", { state: "invited", accepted_at: null }),
        ],
      },
    });
    expect(await screen.findByText("Podium Noord")).toBeTruthy();
    expect(screen.getByText("2 klussen")).toBeTruthy();
    expect(screen.getByText("Licht en Zo wil kennismaken")).toBeTruthy();
  });

  it("F9 Bericht sturen (P.14): het gesprek is met het bedrijf, eigenaar en planners lezen het", async () => {
    const calls = functions(() => ({
      ok: true,
      data: { conversationId: "k9", created: false },
    }));
    const { user } = open("/opdrachtgever/k1", {
      kind: "sole_trader",
      role: "owner",
      rpc: {
        client_detail: {
          ...company("k1", "Podium Noord"),
          contact_name: null,
          contact_email: null,
          ended_by: null,
          jobs_count: 0,
          jobs: [],
        },
      },
      tables: {
        connections: [
          { id: "k1", hiring_org_id: "h1", worker_profile_id: "u1" },
        ],
      },
    });
    expect(
      await screen.findByText(
        "Je bericht gaat naar Podium Noord: de eigenaar en de planners lezen het.",
      ),
    ).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Bericht sturen" }));
    expect(await screen.findByText("gesprek geopend")).toBeTruthy();
    expect(calls.find((c) => c.name === "start-conversation")?.body).toEqual({
      orgId: "a",
      kind: "connection",
      withId: "h1",
    });
  });

  it("tijdens de pilot alleen een bedrijf dat met Kordis werkt", async () => {
    functions(() => ({
      ok: false,
      error: { code: "conflict", reason: "no_company" },
    }));
    const { user } = open("/opdrachtgevers", {
      kind: "sole_trader",
      role: "owner",
      rpc: { client_overview: [] },
    });
    await user.click(
      (
        await screen.findAllByRole("button", {
          name: "Opdrachtgever uitnodigen",
        })
      )[0]!,
    );
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).queryByRole("textbox", { name: "Naam" })).toBeNull();
    await user.type(
      within(dialog).getByRole("textbox", {
        name: "E-mailadres van het bedrijf",
      }),
      "info@onbekend.nl",
    );
    await user.click(
      within(dialog).getByRole("button", { name: "Uitnodiging versturen" }),
    );
    expect(
      await within(dialog).findByText(
        "Bij dit e-mailadres hoort nog geen bedrijf dat met Kordis werkt.",
      ),
    ).toBeTruthy();
  });

  it("de opdrachtgever: contact zonder telefoon, en het paspoort delen", async () => {
    const { user, calls } = open("/opdrachtgever/k1", {
      kind: "sole_trader",
      role: "owner",
      rpc: {
        client_detail: {
          ...company("k1", "Podium Noord"),
          contact_name: "Petra Jansen",
          contact_email: "petra@podium.nl",
          ended_by: null,
          jobs_count: 0,
          jobs: [],
        },
        set_passport_sharing: null,
      },
    });
    const contact = await screen.findByText(/Contactpersoon: Petra Jansen/);
    expect(contact.textContent).not.toMatch(/06|\+31/);
    expect(screen.getByText(/Podium Noord ziet je paspoort niet/)).toBeTruthy();
    await user.click(
      screen.getByRole("switch", {
        name: "Mijn paspoort delen met Podium Noord",
      }),
    );
    expect(await screen.findByText("Opgeslagen.")).toBeTruthy();
    expect(calls.find((c) => c.name === "set_passport_sharing")?.args).toEqual({
      target_connection: "k1",
      share: true,
    });
  });
});

const TOKEN = "token-voor-sven-0123456789abcdef";
const openIntro = (extra: Record<string, unknown> = {}) => ({
  ok: true,
  data: {
    state: "open",
    side: "hiring_org",
    email: "sven@rigging.nl",
    orgName: "Podium Noord",
    inviterName: "Petra Jansen",
    expiresAt: "2027-01-04T10:00:00Z",
    hasAccount: false,
    status: "ok",
    orgs: [],
    connectionId: null,
    ...extra,
  },
});

describe("Kennismaken (D5)", () => {
  it("zonder account: eerst een account als zzp'er, en afwijzen kan met alleen de link", async () => {
    const calls = functions((name) =>
      name === "get-intro-by-token" ? openIntro() : { ok: true, data: {} },
    );
    const { user } = open(`/kennismaking/${TOKEN}`, { user: null });
    expect(
      await screen.findByRole("heading", {
        name: "Podium Noord wil met je kennismaken in Kordis",
      }),
    ).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Account maken als zzp'er" }),
    ).toBeTruthy();
    await user.click(
      screen.getByRole("button", { name: "Dit is niet voor mij" }),
    );
    expect(
      await screen.findByText(
        "De uitnodiging is vervallen. De afzender krijgt een bericht.",
      ),
    ).toBeTruthy();
    expect(calls.at(-1)).toEqual({
      name: "accept-connection",
      body: { action: "decline", token: TOKEN },
    });
  });

  it("ingelogd met het goede account: accepteren opent de relatie", async () => {
    const calls = functions((name) =>
      name === "get-intro-by-token"
        ? openIntro({
            hasAccount: true,
            orgs: [{ id: "a", name: "Sven Rigging" }],
          })
        : { ok: true, data: { connectionId: "k1", side: "hiring_org" } },
    );
    const { user } = open(`/kennismaking/${TOKEN}`, {
      user: { id: "u1", email: "sven@rigging.nl" },
    });
    await user.click(await screen.findByRole("button", { name: "Accepteren" }));
    expect(await screen.findByText("relatie geopend")).toBeTruthy();
    expect(calls.at(-1)).toEqual({
      name: "accept-connection",
      body: { action: "accept", token: TOKEN, orgId: "a" },
    });
  });

  it("een account zonder eigen onderneming kan niet accepteren", async () => {
    functions(() =>
      openIntro({ hasAccount: true, status: "no_worker_account" }),
    );
    open(`/kennismaking/${TOKEN}`, {
      user: { id: "u1", email: "sven@rigging.nl" },
    });
    expect(
      await screen.findByText("Hiervoor heb je een account als zzp'er nodig"),
    ).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Accepteren" })).toBeNull();
  });

  it("een zzp'er nodigt een bedrijf uit: de pagina is voor het bedrijf", async () => {
    functions(() =>
      openIntro({
        side: "worker",
        orgName: "Sven Rigging",
        inviterName: "Sven de Vries",
        hasAccount: true,
        orgs: [
          { id: "a", name: "Podium Noord" },
          { id: "b", name: "Licht en Zo" },
        ],
      }),
    );
    open(`/kennismaking/${TOKEN}`, {
      user: { id: "u1", email: "petra@podium.nl" },
    });
    expect(
      await screen.findByRole("heading", {
        name: "Sven de Vries wil met jullie kennismaken in Kordis",
      }),
    ).toBeTruthy();
    expect(
      screen.getByLabelText("Voor welk bedrijf accepteer je?"),
    ).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Dit is niet voor ons" }),
    ).toBeTruthy();
  });

  it("een gebruikte link zegt wanneer", async () => {
    functions(() => ({
      ok: true,
      data: {
        state: "used",
        side: "hiring_org",
        usedAt: "2026-12-20T10:00:00Z",
      },
    }));
    open(`/kennismaking/${TOKEN}`, { user: null });
    await waitFor(() =>
      expect(document.body.textContent).toMatch(/de kennismaking geaccepteerd/),
    );
  });
});

// ------------------------------------------------------------------ 2.5 de vaste afspraak
const termsRow = (extra: Record<string, unknown> = {}) => ({
  rate_cents: 4500,
  rate_unit: "hour",
  hours_per_day: null,
  surcharge_night_pct: null,
  surcharge_night_cents: null,
  surcharge_night_unit: null,
  surcharge_weekend_pct: null,
  surcharge_weekend_cents: null,
  surcharge_weekend_unit: null,
  surcharge_holiday_pct: null,
  surcharge_holiday_cents: null,
  surcharge_holiday_unit: null,
  travel_time_own_minutes: null,
  travel_time_paid_pct: null,
  travel_cost_kind: "none",
  travel_cost_cents_per_km: null,
  lodging: "none",
  meal_breakfast: false,
  meal_lunch: false,
  meal_dinner: false,
  cancellation: null,
  payment_term_days: 30,
  note: null,
  ...extra,
});

const agreementRow = (extra: Record<string, unknown> = {}) => ({
  id: "sa1",
  name: "Bouwer",
  state: "proposed",
  effective_from: "2027-02-01",
  signed_at: null,
  ended_at: null,
  ended_reason: null,
  supersedes_name: null,
  created_at: "2026-12-20T10:00:00Z",
  terms: termsRow({ rate_cents: 5000 }),
  proposal: {
    id: "sp2",
    side: "worker",
    proposed_by: "Sven de Vries",
    proposed_at: "2026-12-21T10:00:00Z",
    note: "Iets hoger, door de vroege start.",
    mine: true,
    terms: termsRow({ rate_cents: 5000 }),
    before: termsRow(),
  },
  proposals: 2,
  ...extra,
});

describe("De vaste afspraak (2.5)", () => {
  it("E12: een tegenvoorstel toont alleen wat anders is, en akkoord loopt via respond-to-terms", async () => {
    const calls = functions(() => ({ ok: true, data: { agreementId: "sa1" } }));
    const { user } = open("/netwerk/c1", {
      rpc: {
        network_person: detail(),
        connection_agreements: [agreementRow()],
      },
    });
    const changes = await screen.findByText("Wat er anders is");
    const block = changes.closest("[data-terms-changes]") as HTMLElement;
    expect(within(block).getAllByRole("row")).toHaveLength(2);
    expect(within(block).getByText(/45,00/)).toBeTruthy();
    expect(within(block).getByText(/50,00/)).toBeTruthy();
    expect(within(block).queryByText(/30 dagen/)).toBeNull();
    expect(screen.getByText("Iets hoger, door de vroege start.")).toBeTruthy();
    expect(screen.getByText(/Het ligt bij jou sinds/)).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Akkoord" }));
    await waitFor(() =>
      expect(calls.at(-1)).toEqual({
        name: "respond-to-terms",
        body: { proposalId: "sp2", action: "accept" },
      }),
    );
  });

  it("E12: het bedrijf vult de afspraak in zoals besproken, Kordis vult niets voor", async () => {
    const calls = functions(() => ({
      ok: true,
      data: { agreementId: "sa9", proposalId: "sp9" },
    }));
    const { user } = open("/netwerk/c1", {
      rpc: { network_person: detail(), connection_agreements: [] },
    });
    expect(await screen.findByText("Nog geen vaste afspraak")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Afspraak invullen" }));
    const form = document.querySelector(
      "[data-form='agreement']",
    ) as HTMLElement;
    expect(
      (
        within(form).getByRole("textbox", {
          name: /Naam van de afspraak/,
        }) as HTMLInputElement
      ).value,
    ).toBe("");
    await user.click(
      within(form).getByRole("button", { name: "Voorstel versturen" }),
    );
    expect(
      await within(form).findByText("Geef de afspraak een naam."),
    ).toBeTruthy();
    expect(calls).toHaveLength(0);
  });

  it("E12 Bericht sturen (P.14): een planner opent het gesprek met de persoon in Berichten", async () => {
    const calls = functions(() => ({
      ok: true,
      data: { conversationId: "k9", created: true },
    }));
    const { user } = open("/netwerk/c1", {
      rpc: { network_person: detail() },
      tables: {
        connections: [
          { id: "c1", hiring_org_id: "a", worker_profile_id: "w1" },
        ],
      },
    });
    // The handling stands top right and in the bar of a phone: the same button twice.
    await user.click(
      (await screen.findAllByRole("button", { name: "Bericht sturen" }))[0]!,
    );
    expect(await screen.findByText("gesprek geopend")).toBeTruthy();
    expect(calls.find((c) => c.name === "start-conversation")?.body).toEqual({
      orgId: "a",
      kind: "connection",
      withId: "w1",
    });
  });

  it("E12 Bericht sturen: niet voor een projectleider, hij praat in de chat van zijn project", async () => {
    open("/netwerk/c1", {
      role: "project_lead",
      rpc: { network_person: detail() },
    });
    await screen.findByText("Sven de Vries");
    expect(screen.queryByRole("button", { name: "Bericht sturen" })).toBeNull();
  });

  it("E12: een projectleider ziet geen afspraken", async () => {
    open("/netwerk/c1", {
      role: "project_lead",
      rpc: {
        network_person: detail(),
        connection_agreements: [agreementRow()],
      },
    });
    await screen.findByText("Sven de Vries");
    expect(screen.queryByText("Vaste afspraken")).toBeNull();
  });

  it("E10: de lijst zegt hoe het met de afspraak staat, zonder prijs", async () => {
    open("/netwerk", {
      rpc: {
        connection_agreement_states: [
          { connection_id: "c1", agreement_state: "proposed", agreements: 1 },
        ],
      },
    });
    const row = await screen.findByText("Sven de Vries");
    expect(
      within(row.closest("a") as HTMLElement).getByText(/In gesprek/),
    ).toBeTruthy();
  });

  it("F9: de zzp'er biedt een van zijn eigen voorwaarden aan, als kopie", async () => {
    const calls = functions(() => ({
      ok: true,
      data: { agreementId: "sa9", proposalId: "sp9" },
    }));
    const { user } = open("/opdrachtgever/k1", {
      kind: "sole_trader",
      role: "owner",
      rpc: {
        client_detail: {
          ...company("k1", "Podium Noord"),
          contact_name: "Petra Jansen",
          contact_email: "petra@podium.nl",
          ended_by: null,
          jobs_count: 0,
          jobs: [],
        },
        connection_agreements: [],
      },
      tables: {
        own_terms: [
          {
            id: "o1",
            org_id: "a",
            name: "Standaard",
            archived_at: null,
            updated_at: "2026-12-01T10:00:00Z",
            created_at: "2026-12-01T10:00:00Z",
            terms_sets: termsRow(),
          },
        ],
      },
    });
    await user.click(
      await screen.findByRole("button", { name: "Mijn voorwaarden aanbieden" }),
    );
    await user.selectOptions(
      await screen.findByLabelText(
        "Welke voorwaarden bied je Podium Noord aan?",
      ),
      "Standaard",
    );
    await user.click(
      screen.getByRole("button", { name: "Voorstel versturen" }),
    );
    expect(
      await screen.findByText("Je voorstel is verstuurd naar Podium Noord."),
    ).toBeTruthy();
    expect(calls.at(-1)).toMatchObject({
      name: "propose-terms",
      body: { connectionId: "k1", ownTermsId: "o1", name: "Standaard" },
    });
    expect(calls.at(-1)!.body.terms).toBeUndefined();
  });

  it("D5: met de afspraak erbij kan accepteren en akkoord in een keer", async () => {
    const offer = {
      agreementId: "sa1",
      proposalId: "sp1",
      name: "Bouwer",
      effectiveFrom: "2027-02-01",
      terms: termsRow(),
    };
    const calls = functions((name) =>
      name === "get-intro-by-token"
        ? openIntro({
            hasAccount: true,
            orgs: [{ id: "a", name: "Sven Rigging" }],
            terms: offer,
          })
        : {
            ok: true,
            data: { connectionId: "k1", side: "hiring_org", agreed: true },
          },
    );
    const { user } = open(`/kennismaking/${TOKEN}`, {
      user: { id: "u1", email: "sven@rigging.nl" },
    });
    expect(
      await screen.findByText("De afspraak zoals jullie hem hebben besproken"),
    ).toBeTruthy();
    expect(
      screen.getByText(
        "Accepteren koppelt jullie alleen. Akkoord gaan met de afspraak is een aparte stap, zodat je eerst iets kunt aanpassen.",
      ),
    ).toBeTruthy();
    await user.click(
      screen.getByRole("button", {
        name: "Accepteren en akkoord met deze afspraak",
      }),
    );
    expect(await screen.findByText("relatie geopend")).toBeTruthy();
    expect(calls.at(-1)).toEqual({
      name: "accept-connection",
      body: {
        action: "accept",
        token: TOKEN,
        orgId: "a",
        agreeProposalId: "sp1",
      },
    });
  });

  it("D5: de voorwaarden van een zzp'er zijn zijn aanbod en nog geen afspraak", async () => {
    const offer = {
      agreementId: "sa1",
      proposalId: "sp1",
      name: "Licht",
      effectiveFrom: "2027-02-01",
      terms: termsRow(),
    };
    functions(() =>
      openIntro({
        side: "worker",
        orgName: "Sven Rigging",
        inviterName: "Sven de Vries",
        hasAccount: true,
        orgs: [{ id: "a", name: "Podium Noord" }],
        terms: offer,
      }),
    );
    open(`/kennismaking/${TOKEN}`, {
      user: { id: "u1", email: "petra@podium.nl" },
    });
    expect(
      await screen.findByRole("heading", {
        name: "Sven de Vries stuurt je zijn voorwaarden",
      }),
    ).toBeTruthy();
    expect(
      screen.getByText(/Dit is zijn aanbod en nog geen afspraak/),
    ).toBeTruthy();
  });
});

describe("Beschikbaarheid in het netwerk (3.1)", () => {
  /** What connection_availability answers: every day available, except what the test gives per connection. */
  const availability =
    (busy: Record<string, string[]> = {}) =>
    ({
      p_connections,
      from_day,
      to_day,
    }: {
      p_connections: string[];
      from_day: string;
      to_day: string;
    }) => {
      const rows: Array<{
        connection_id: string;
        day: string;
        is_available: boolean;
      }> = [];
      for (const id of p_connections) {
        const start = new Date(`${from_day}T00:00:00Z`);
        const end = new Date(`${to_day}T00:00:00Z`);
        for (let d = start; d <= end; d = new Date(d.getTime() + 86_400_000)) {
          const day = d.toISOString().slice(0, 10);
          rows.push({
            connection_id: id,
            day,
            is_available: !(busy[id] ?? []).includes(day),
          });
        }
      }
      return rows;
    };

  it("with a period chosen, each person says only whether he can be asked, with the line that it is not a yes", async () => {
    const { calls } = open("/netwerk", {
      rpc: { connection_availability: availability({ c2: ["2027-03-16"] }) },
    });
    await screen.findByText("Sven de Vries");
    expect(screen.queryByText("Kan gevraagd worden")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: /^Filter/ }));
    const period = screen.getByRole("group", { name: "Beschikbaar in" });
    const [from, to] = within(period).getAllByLabelText(
      /Van|Tot en met/,
    ) as HTMLInputElement[];
    await userEvent.type(from!, "2027-03-15");
    await userEvent.type(to!, "2027-03-17");
    await waitFor(() =>
      expect(
        within(document.body).getAllByText("Kan gevraagd worden"),
      ).toHaveLength(1),
    );
    expect(screen.getByText("Niet beschikbaar")).toBeTruthy();
    expect(
      screen.getByText(/Beschikbaar betekent dat je iemand kunt vragen/),
    ).toBeTruthy();
    const call = calls.find((c) => c.name === "connection_availability")!
      .args as Record<string, unknown>;
    expect(call).toEqual({
      p_connections: ["c1", "c2"],
      from_day: "2027-03-15",
      to_day: "2027-03-17",
    });
  });

  it("E12 shows the coming four weeks, per day only yes or no, and that available is not a yes", async () => {
    open("/netwerk/c1", {
      rpc: {
        network_person: detail(),
        connection_availability: availability(),
      },
    });
    await screen.findByText("Beschikbaarheid");
    await waitFor(() =>
      expect(
        document.querySelectorAll("[data-block=availability] li[data-day]"),
      ).toHaveLength(28),
    );
    expect(
      screen.getByText(
        "Beschikbaar betekent dat je Sven de Vries kunt vragen. Niet dat hij ja zegt.",
      ),
    ).toBeTruthy();
  });
});
