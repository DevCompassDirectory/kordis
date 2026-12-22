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

const cert = (type_key: string, name: string, status = "valid", valid_until: string | null = "2099-01-01") => ({ type_key, custom_name: null, name, valid_until, status });
const person = (id: string, name: string, extra: Record<string, unknown> = {}) => ({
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

const sven = person("c1", "Sven de Vries", { business_name: "Sven Rigging", city: "Zwolle", shares_passport: true, certificates: [cert("vca_basis", "VCA Basis", "expiring")], groups: ["g1"], last_job: "2026-10-01" });
const anna = person("c2", "Anna Bakker", { city: "Utrecht" });
const sent = person("c3", "", { state: "invited", person_name: null, invite_name: "Tom", invite_email: "tom@licht.nl", accepted_at: null });
const received = person("c4", "Eva Jansen", { state: "invited", initiated_by_side: "worker", accepted_at: null });
const gone = person("c5", "Kees Smit", { state: "ended", ended_at: "2026-12-01T10:00:00Z" });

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

function open(path: string, { role = "planner", kind = "company" as "company" | "sole_trader", rpc = {} as Record<string, unknown>, user = { id: "u1", email: "petra@podium.nl" } as { id: string; email: string } | null } = {}) {
  const fake = fakeSupabase({
    user,
    tables: {
      org_members: [membership("a", kind === "company" ? "Podium Noord" : "Sven Rigging", kind, role)],
      organizations: [{ id: "a", free_dossiers_used: 0 }],
      org_entitlements: [{ org_id: "a", module_key: "core", is_active: true, source: "pilot", valid_until: "2099-12-31" }],
      connection_groups: [{ id: "g1", org_id: "a", name: "Riggers" }],
    },
    rpc: { admin_step: "none", network_overview: [sven, anna, sent, received, gone], ...rpc },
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
    expect(screen.getByText(/Deelt zijn paspoort · Een certificaat verloopt binnenkort/)).toBeTruthy();
    expect(within(row.closest("li, [role='row'], a") as HTMLElement ?? document.body).getAllByText("Riggers").length).toBeGreaterThan(0);
    const pending = document.querySelector("[data-pending]") as HTMLElement;
    expect(within(pending).getByText(/Verstuurd aan Tom op/)).toBeTruthy();
    expect(within(pending).getByText("Eva Jansen wil kennismaken")).toBeTruthy();
    expect(screen.getByText("Eerder")).toBeTruthy();
    expect(document.querySelectorAll("[data-person]")).toHaveLength(2);
  });

  it("filtert op een certificaat en zegt hoeveel mensen niet delen", async () => {
    const { user } = open("/netwerk");
    await screen.findByText("Sven de Vries");
    await user.selectOptions(screen.getByLabelText("Certificaat"), "VCA Basis");
    expect(screen.queryByText("Anna Bakker")).toBeNull();
    expect(screen.getByText("Je ziet alleen wie zijn paspoort met jullie deelt. 1 mensen delen niet en staan er daarom niet bij.")).toBeTruthy();
  });

  it("een projectleider ziet de mensen op zijn projecten en nodigt niet uit", async () => {
    open("/netwerk", { role: "project_lead" });
    expect(await screen.findByText("Je ziet de mensen op je eigen projecten.")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Iemand uitnodigen" })).toBeNull();
    expect(document.querySelector("[data-pending]")).toBeNull();
  });

  it("nodigt iemand uit met invite-connection, en zegt het als hij er al staat", async () => {
    const calls = functions((_name, body) => (body.email === "sven@rigging.nl" ? { ok: false, error: { code: "conflict", reason: "connected" } } : { ok: true, data: { connectionId: "c9", email: body.email } }));
    const { user } = open("/netwerk");
    await screen.findByText("Sven de Vries");
    await user.click(screen.getAllByRole("button", { name: "Iemand uitnodigen" })[0]!);
    const dialog = await screen.findByRole("dialog");
    await user.type(within(dialog).getByRole("textbox", { name: "E-mailadres" }), "sven@rigging.nl");
    await user.click(within(dialog).getByRole("button", { name: "Uitnodiging versturen" }));
    expect(await within(dialog).findByText("sven@rigging.nl staat al in je netwerk.")).toBeTruthy();
    await user.clear(within(dialog).getByRole("textbox", { name: "E-mailadres" }));
    await user.type(within(dialog).getByRole("textbox", { name: "Naam" }), "Joost");
    await user.type(within(dialog).getByRole("textbox", { name: "E-mailadres" }), "joost@licht.nl");
    await user.click(within(dialog).getByRole("button", { name: "Uitnodiging versturen" }));
    expect(await screen.findByText("De uitnodiging is verstuurd naar joost@licht.nl.")).toBeTruthy();
    expect(calls.at(-1)).toEqual({ name: "invite-connection", body: { orgId: "a", side: "hiring_org", email: "joost@licht.nl", name: "Joost" } });
  });

  it("accepteert een ontvangen uitnodiging voor het eigen bedrijf", async () => {
    const calls = functions(() => ({ ok: true, data: { connectionId: "c4", side: "worker" } }));
    const { user } = open("/netwerk");
    await screen.findByText("Eva Jansen wil kennismaken");
    await user.click(screen.getByRole("button", { name: "Accepteren" }));
    expect(await screen.findByText("Eva Jansen staat nu in je netwerk.")).toBeTruthy();
    expect(calls[0]).toEqual({ name: "accept-connection", body: { action: "accept", connectionId: "c4", orgId: "a" } });
  });
});

const detail = (extra: Record<string, unknown> = {}) => ({
  ...sven,
  hiring_org_id: "a",
  email: "sven@rigging.nl",
  phone: "06 12345678",
  ended_by: null,
  insurances: [{ kind: "Aansprakelijkheid", valid_until: "2099-01-01", status: "valid" }],
  intake_valid: true,
  jobs: [{ booking_id: "b1", project_id: "p1", project_name: "Festival Noord", role_name: "Rigger", starts_on: "2026-10-01", ends_on: "2026-10-03", state: "accepted", dossier_id: null }],
  ...extra,
});

describe("Persoon in het netwerk (E12)", () => {
  it("toont contact, het gedeelde paspoort, de klussen en de groepen", async () => {
    open("/netwerk/c1", { rpc: { network_person: detail() } });
    expect(await screen.findByRole("heading", { name: "Sven de Vries" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "06 12345678" })).toBeTruthy();
    const passport = document.querySelector("[data-passport='shared']") as HTMLElement;
    expect(within(passport).getByText("VCA Basis")).toBeTruthy();
    expect(within(passport).getByText("Aansprakelijkheid")).toBeTruthy();
    expect(within(passport).getByText("De intake is geldig.")).toBeTruthy();
    expect(screen.getByText("Festival Noord")).toBeTruthy();
    expect((document.querySelector("[data-groups]") as HTMLElement).textContent).toBe("Riggers");
  });

  it("wie niet deelt, toont geen paspoort", async () => {
    open("/netwerk/c2", { rpc: { network_person: detail({ shares_passport: false, certificates: [], insurances: [], intake_valid: null }) } });
    expect(await screen.findByText(/deelt zijn paspoort niet met jullie/)).toBeTruthy();
    expect(document.querySelector("[data-passport='shared']")).toBeNull();
  });

  it("een open uitnodiging herinneren stuurt een nieuwe link", async () => {
    const calls = functions(() => ({ ok: true, data: { connectionId: "c3", email: "tom@licht.nl" } }));
    const { user } = open("/netwerk/c3", { rpc: { network_person: detail({ ...sent, email: null, phone: null, jobs: [] }) } });
    await user.click(await screen.findByRole("button", { name: "Herinner" }));
    expect(await screen.findByText("De uitnodiging is opnieuw verstuurd naar tom@licht.nl.")).toBeTruthy();
    expect(calls[0]).toEqual({ name: "invite-connection", body: { connectionId: "c3" } });
  });

  it("de groepen kiezen schrijft in de tabel van de groepen", async () => {
    const { user, writes } = open("/netwerk/c1", { rpc: { network_person: detail({ groups: [] }) } });
    await user.click(await screen.findByRole("button", { name: "Groepen kiezen" }));
    await user.click(await screen.findByRole("checkbox", { name: "Riggers" }));
    await user.click(screen.getByRole("button", { name: "Opslaan" }));
    expect(await screen.findByText("De groepen zijn bijgewerkt.")).toBeTruthy();
    expect(writes).toEqual([{ table: "connection_group_members", action: "insert", rows: [{ group_id: "g1", connection_id: "c1" }] }]);
  });

  it("de relatie beeindigen loopt via end_connection", async () => {
    const { user, calls } = open("/netwerk/c1", { rpc: { network_person: detail(), end_connection: null } });
    await user.click(await screen.findByRole("button", { name: "De relatie beeindigen" }));
    const dialog = await screen.findByRole("dialog");
    await user.click(within(dialog).getByRole("button", { name: "De relatie beeindigen" }));
    expect(await screen.findByText("De relatie met Sven de Vries is beeindigd.")).toBeTruthy();
    expect(calls.some((c) => c.name === "end_connection")).toBe(true);
  });
});

const company = (id: string, name: string, extra: Record<string, unknown> = {}) => ({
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
    open("/opdrachtgevers", { kind: "sole_trader", role: "owner", rpc: { client_overview: [company("k1", "Podium Noord"), company("k2", "Licht en Zo", { state: "invited", accepted_at: null })] } });
    expect(await screen.findByText("Podium Noord")).toBeTruthy();
    expect(screen.getByText("2 klussen")).toBeTruthy();
    expect(screen.getByText("Licht en Zo wil kennismaken")).toBeTruthy();
  });

  it("tijdens de pilot alleen een bedrijf dat met Kordis werkt", async () => {
    functions(() => ({ ok: false, error: { code: "conflict", reason: "no_company" } }));
    const { user } = open("/opdrachtgevers", { kind: "sole_trader", role: "owner", rpc: { client_overview: [] } });
    await user.click((await screen.findAllByRole("button", { name: "Opdrachtgever uitnodigen" }))[0]!);
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).queryByRole("textbox", { name: "Naam" })).toBeNull();
    await user.type(within(dialog).getByRole("textbox", { name: "E-mailadres van het bedrijf" }), "info@onbekend.nl");
    await user.click(within(dialog).getByRole("button", { name: "Uitnodiging versturen" }));
    expect(await within(dialog).findByText("Bij dit e-mailadres hoort nog geen bedrijf dat met Kordis werkt.")).toBeTruthy();
  });

  it("de opdrachtgever: contact zonder telefoon, en het paspoort delen", async () => {
    const { user, calls } = open("/opdrachtgever/k1", {
      kind: "sole_trader",
      role: "owner",
      rpc: {
        client_detail: { ...company("k1", "Podium Noord"), contact_name: "Petra Jansen", contact_email: "petra@podium.nl", ended_by: null, jobs_count: 0, jobs: [] },
        set_passport_sharing: null,
      },
    });
    const contact = await screen.findByText(/Contactpersoon: Petra Jansen/);
    expect(contact.textContent).not.toMatch(/06|\+31/);
    expect(screen.getByText(/Podium Noord ziet je paspoort niet/)).toBeTruthy();
    await user.click(screen.getByRole("switch", { name: "Mijn paspoort delen met Podium Noord" }));
    expect(await screen.findByText("Opgeslagen.")).toBeTruthy();
    expect(calls.find((c) => c.name === "set_passport_sharing")?.args).toEqual({ target_connection: "k1", share: true });
  });
});

const TOKEN = "token-voor-sven-0123456789abcdef";
const openIntro = (extra: Record<string, unknown> = {}) => ({
  ok: true,
  data: { state: "open", side: "hiring_org", email: "sven@rigging.nl", orgName: "Podium Noord", inviterName: "Petra Jansen", expiresAt: "2027-01-04T10:00:00Z", hasAccount: false, status: "ok", orgs: [], connectionId: null, ...extra },
});

describe("Kennismaken (D5)", () => {
  it("zonder account: eerst een account als zzp'er, en afwijzen kan met alleen de link", async () => {
    const calls = functions((name) => (name === "get-intro-by-token" ? openIntro() : { ok: true, data: {} }));
    const { user } = open(`/kennismaking/${TOKEN}`, { user: null });
    expect(await screen.findByRole("heading", { name: "Podium Noord wil met je kennismaken in Kordis" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Account maken als zzp'er" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Dit is niet voor mij" }));
    expect(await screen.findByText("De uitnodiging is vervallen. De afzender krijgt een bericht.")).toBeTruthy();
    expect(calls.at(-1)).toEqual({ name: "accept-connection", body: { action: "decline", token: TOKEN } });
  });

  it("ingelogd met het goede account: accepteren opent de relatie", async () => {
    const calls = functions((name) =>
      name === "get-intro-by-token" ? openIntro({ hasAccount: true, orgs: [{ id: "a", name: "Sven Rigging" }] }) : { ok: true, data: { connectionId: "k1", side: "hiring_org" } },
    );
    const { user } = open(`/kennismaking/${TOKEN}`, { user: { id: "u1", email: "sven@rigging.nl" } });
    await user.click(await screen.findByRole("button", { name: "Accepteren" }));
    expect(await screen.findByText("relatie geopend")).toBeTruthy();
    expect(calls.at(-1)).toEqual({ name: "accept-connection", body: { action: "accept", token: TOKEN, orgId: "a" } });
  });

  it("een account zonder eigen onderneming kan niet accepteren", async () => {
    functions(() => openIntro({ hasAccount: true, status: "no_worker_account" }));
    open(`/kennismaking/${TOKEN}`, { user: { id: "u1", email: "sven@rigging.nl" } });
    expect(await screen.findByText("Hiervoor heb je een account als zzp'er nodig")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Accepteren" })).toBeNull();
  });

  it("een zzp'er nodigt een bedrijf uit: de pagina is voor het bedrijf", async () => {
    functions(() => openIntro({ side: "worker", orgName: "Sven Rigging", inviterName: "Sven de Vries", hasAccount: true, orgs: [{ id: "a", name: "Podium Noord" }, { id: "b", name: "Licht en Zo" }] }));
    open(`/kennismaking/${TOKEN}`, { user: { id: "u1", email: "petra@podium.nl" } });
    expect(await screen.findByRole("heading", { name: "Sven de Vries wil met jullie kennismaken in Kordis" })).toBeTruthy();
    expect(screen.getByLabelText("Voor welk bedrijf accepteer je?")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Dit is niet voor ons" })).toBeTruthy();
  });

  it("een gebruikte link zegt wanneer", async () => {
    functions(() => ({ ok: true, data: { state: "used", side: "hiring_org", usedAt: "2026-12-20T10:00:00Z" } }));
    open(`/kennismaking/${TOKEN}`, { user: null });
    await waitFor(() => expect(document.body.textContent).toMatch(/de kennismaking geaccepteerd/));
  });
});
