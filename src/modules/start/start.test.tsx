// E1 Startpunt (step 2.17), inside the shell of the app, with a pretend Supabase and pretend functions. Who
// sees which lines is checked in the database (start_items, N194 and on); here that every group shows its
// lines, hides when empty, fails on its own, and never says an outcome.
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import AppLayout from "~/app/AppLayout";
import { resetSessionForTest } from "~/core/auth/session";
import { startOfParty } from "~/core/auth/signIn";
import { setSupabaseForTest } from "~/core/data/supabase";
import { addDays, today } from "~/core/i18n/format";
import StartPage from "~/modules/start/pages/StartPage";
import { startRowsFrom } from "~/modules/start/start";
import { fakeSupabase, membership } from "~/test/fakeSupabase";

const day = today();
const job = { bookingId: "b1", projectId: "p1", projectName: "Festival Noord", name: "Sven de Vries", startsOn: addDays(day, 3) };

const rows = {
  you: [
    { kind: "complete", ...job, dossierId: "d1" },
    { kind: "lock", ...job, bookingId: "b2", name: "Iris Bakker", dossierId: "d2" },
    { kind: "proposal", ...job, bookingId: "b3", name: "Tom Smit" },
    { kind: "agreement", connectionId: "c1", name: "Lars Jansen" },
    { kind: "assign", inquiryId: "i1", inquiryName: "Riggers juni", count: 2 },
  ],
  sign: [{ kind: "sign", requestId: "s1", documentId: "doc1", document: "Overeenkomst van opdracht", projectName: "Festival Noord", askedAt: `${day}T08:00:00Z` }],
  expiring: [
    { kind: "certificate", ...job, certificate: "VCA Basis", date: addDays(day, 10) },
    { kind: "intake", ...job, date: addDays(day, 20) },
    { kind: "abroad", bookingId: "b1", projectId: "p1", projectName: "Festival Noord", name: "Sven de Vries", item: "A1-verklaring", date: addDays(day, 5) },
    { kind: "inquiryDue", inquiryId: "i1", inquiryName: "Riggers juni", date: addDays(day, 1) },
  ],
  others: [
    { kind: "noAnswer", ...job, bookingId: "b4", name: "Noor Visser", since: "2099-06-01T10:00:00Z", remindedToday: false, canRemind: true },
    { kind: "noSignature", requestId: "s2", documentId: "doc2", document: "Overeenkomst", projectId: "p1", projectName: "Festival Noord", name: "Mila de Boer", since: "2099-06-02T10:00:00Z", canRemind: true },
  ],
  week: [{ kind: "project", projectId: "p1", projectName: "Festival Noord", startsOn: addDays(day, 2), complete: 3, total: 5 }],
};

type Groups = Partial<Record<keyof typeof rows, unknown>>;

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

function open(groups: Groups = rows, { orgRole = "planner", projects = [{ id: "p1" }] as unknown[], core = true } = {}) {
  const fake = fakeSupabase({
    user: { id: "u1", email: "petra@podium.nl" },
    tables: {
      org_members: [membership("a", "Podium Noord", "company", orgRole)],
      organizations: [{ id: "a", free_dossiers_used: 0 }],
      org_entitlements: core ? [{ org_id: "a", module_key: "core", is_active: true, source: "subscription", valid_until: null }] : [],
    },
    rpc: {
      admin_step: "none",
      project_overview: projects,
      start_items: (args: { p_group: keyof typeof rows }) => {
        const answer = groups[args.p_group] ?? [];
        return answer instanceof Error ? answer : { rows: answer };
      },
    },
  });
  const router = createMemoryRouter(
    [
      {
        Component: AppLayout,
        children: [
          { path: "/start", Component: StartPage },
          { path: "/projecten/nieuw", Component: () => <p>nieuw</p> },
          { path: "/projecten/:id/team", Component: () => <p>inhuur</p> },
          { path: "/projecten/:id/dossiers", Component: () => <p>dossiers</p> },
          { path: "/dossiers/:id/afronden", Component: () => <p>afronden</p> },
        ],
      },
    ],
    { initialEntries: ["/start"] },
  );
  render(<RouterProvider router={router} />);
  return { ...fake, router, user: userEvent.setup() };
}

const group = (name: string) => screen.getByRole("region", { name });
const startCalls = (calls: Array<{ name: string; args: unknown }>) =>
  calls.filter((c) => c.name === "start_items").map((c) => (c.args as { p_group: string }).p_group);

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  resetSessionForTest();
  setSupabaseForTest(undefined);
  document.body.innerHTML = "";
  localStorage.clear();
  sessionStorage.clear();
});

describe("E1 Startpunt", () => {
  it("toont de vijf groepen in volgorde, elk met zijn regels", async () => {
    const { calls } = open();
    expect(await screen.findByRole("heading", { level: 1, name: "Podium Noord" })).toBeTruthy();
    expect(await screen.findByText("Dossier van Sven de Vries afronden, Festival Noord")).toBeTruthy();
    const headings = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
    expect(headings).toEqual(["Wacht op jou", "Te tekenen", "Loopt af", "Wacht op een ander", "Deze week"]);

    const you = group("Wacht op jou");
    expect(within(you).getByText("Dossier van Iris Bakker vastleggen, Festival Noord")).toBeTruthy();
    expect(within(you).getByText("Tom Smit stelt andere afspraken voor")).toBeTruthy();
    expect(within(you).getByText("Lars Jansen stelt een andere vaste afspraak voor")).toBeTruthy();
    expect(within(you).getByText("2 antwoorden om toe te wijzen in Riggers juni")).toBeTruthy();
    expect(within(group("Te tekenen")).getByText("Overeenkomst van opdracht tekenen")).toBeTruthy();
    const expiring = group("Loopt af");
    expect(within(expiring).getByText(`VCA Basis van Sven de Vries verloopt op ${addDays(day, 10).split("-").reverse().join("-")}`)).toBeTruthy();
    expect(within(expiring).getByText(/^De intake van Sven de Vries verloopt op/)).toBeTruthy();
    expect(within(expiring).getByText(/^A1-verklaring voor Sven de Vries: indienen voor/)).toBeTruthy();
    expect(within(expiring).getByText("De termijn van Riggers juni loopt morgen af")).toBeTruthy();
    expect(within(group("Wacht op een ander")).getByText("Noor Visser heeft nog niet geantwoord, sinds 01-06-2099")).toBeTruthy();
    expect(within(group("Wacht op een ander")).getByText("Mila de Boer heeft nog niet getekend, sinds 02-06-2099")).toBeTruthy();
    expect(within(group("Deze week")).getByText("Festival Noord begint over 2 dagen. 3 van de 5 dossiers compleet.")).toBeTruthy();
    expect(startCalls(calls).sort()).toEqual(["expiring", "others", "sign", "week", "you"]);
  });

  it("elke regel brengt je naar de pagina van de handeling", async () => {
    open();
    const link = (start: string) => screen.getByRole("link", { name: (name) => name.startsWith(start) }).getAttribute("href");
    await screen.findByText("Dossier van Sven de Vries afronden, Festival Noord");
    expect(link("Dossier van Sven de Vries afronden, Festival Noord")).toBe("/dossiers/d1/afronden");
    expect(link("Dossier van Iris Bakker vastleggen, Festival Noord")).toBe("/dossiers/d2");
    expect(link("Tom Smit stelt andere afspraken voor")).toBe("/projecten/p1/team#voorstellen");
    expect(link("Lars Jansen stelt een andere vaste afspraak voor")).toBe("/netwerk/c1");
    expect(link("2 antwoorden om toe te wijzen in Riggers juni")).toBe("/uitvragen/i1");
    expect(link("Overeenkomst van opdracht tekenen")).toBe("/ondertekenen/document/s1");
    expect(link("A1-verklaring")).toBe("/projecten/p1/dossiers#buitenland");
    expect(link("Noor Visser heeft nog niet geantwoord, sinds 01-06-2099")).toBe("/projecten/p1/team");
    expect(link("Festival Noord begint over 2 dagen. 3 van de 5 dossiers compleet.")).toBe("/projecten/p1");
  });

  it("een groep zonder regels staat er niet", async () => {
    open({ ...rows, expiring: [], others: [] });
    await screen.findByText("Dossier van Sven de Vries afronden, Festival Noord");
    await screen.findByText("Overeenkomst van opdracht tekenen");
    expect(screen.queryByRole("heading", { name: "Loopt af" })).toBeNull();
    expect(screen.queryByRole("heading", { name: "Wacht op een ander" })).toBeNull();
  });

  it("mislukt een groep, dan staat dat op zijn plek en tonen de andere wel", async () => {
    open({ ...rows, expiring: new Error("down") });
    // The query tries once more, after a second, before it fails.
    const failed = await screen.findByRole("region", { name: "Loopt af" }, { timeout: 4000 });
    expect(within(failed).getByText("Dit deel kon niet worden geladen.")).toBeTruthy();
    expect(await screen.findByText("Dossier van Sven de Vries afronden, Festival Noord")).toBeTruthy();
    expect(screen.getByText("Noor Visser heeft nog niet geantwoord, sinds 01-06-2099")).toBeTruthy();
  });

  it("een medewerker ziet alleen wat hij moet tekenen", async () => {
    const { calls } = open(rows, { orgRole: "employee" });
    expect(await screen.findByText("Hier staat wat jij moet tekenen.")).toBeTruthy();
    expect(await screen.findByText("Overeenkomst van opdracht tekenen")).toBeTruthy();
    expect(screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent)).toEqual(["Te tekenen"]);
    expect(startCalls(calls)).toEqual(["sign"]);
    expect(screen.queryByRole("link", { name: "Project aanmaken" })).toBeNull();
  });

  it("een projectleider: vastleggen ligt bij een planner", async () => {
    open({ you: [{ kind: "lock_lead", ...job, dossierId: "d2" }] }, { orgRole: "project_lead" });
    expect(await screen.findByText("Dossier van Sven de Vries ligt bij een planner om vast te leggen")).toBeTruthy();
    expect(screen.queryByText(/vastleggen, Festival Noord/)).toBeNull();
  });

  it("Herinner stuurt een herinnering en zegt dat het gelukt is", async () => {
    const fns = functions((name) => ({ ok: true, data: name === "remind-booking" ? { bookingId: "b4", mailed: true } : { mailed: true } }));
    const { user, calls } = open({ others: rows.others });
    const others = await screen.findByRole("region", { name: "Wacht op een ander" });
    const before = startCalls(calls).filter((g) => g === "others").length;
    const buttons = within(others).getAllByRole("button", { name: "Herinner" });
    expect(buttons).toHaveLength(2);
    await user.click(buttons[0]!);
    await waitFor(() => expect(fns.at(-1)).toEqual({ name: "remind-booking", body: { bookingId: "b4" } }));
    expect(await screen.findByText("Herinnering verstuurd. Morgen kan het opnieuw.")).toBeTruthy();
    await waitFor(() => expect(startCalls(calls).filter((g) => g === "others").length).toBeGreaterThan(before));
    await user.click(within(screen.getByRole("region", { name: "Wacht op een ander" })).getByRole("button", { name: "Herinner" }));
    await waitFor(() => expect(fns.at(-1)).toEqual({ name: "remind-signature", body: { requestId: "s2" } }));
  });

  it("vandaag al herinnerd of de grens bereikt: geen knop meer, wel waarom", async () => {
    functions(() => ({ ok: false, error: { code: "rate_limited", reason: "today" } }));
    const { user } = open({ others: [{ ...rows.others[0]!, remindedToday: true }, rows.others[1]!] });
    const others = await screen.findByRole("region", { name: "Wacht op een ander" });
    expect(within(others).getByText("Vandaag is er al een herinnering verstuurd.")).toBeTruthy();
    await user.click(within(others).getByRole("button", { name: "Herinner" }));
    await waitFor(() => expect(within(others).queryByRole("button", { name: "Herinner" })).toBeNull());
    expect(screen.getAllByText("Vandaag is er al een herinnering verstuurd.").length).toBeGreaterThan(1);
  });

  it("te veel herinneringen in een uur zegt dat, en laat de knop staan; al getekend leest de groep opnieuw", async () => {
    functions(() => ({ ok: false, error: { code: "rate_limited", minutes: 30 } }));
    const { user, calls } = open({ others: rows.others });
    const others = await screen.findByRole("region", { name: "Wacht op een ander" });
    await user.click(within(others).getAllByRole("button", { name: "Herinner" })[0]!);
    expect(await screen.findByText("Dat was te vaak achter elkaar. Probeer het over 30 minuten opnieuw.")).toBeTruthy();
    expect(within(others).getAllByRole("button", { name: "Herinner" }).length).toBe(2);
    expect(screen.queryByText("Vandaag is er al een herinnering verstuurd.")).toBeNull();
    functions(() => ({ ok: false, error: { code: "conflict" } }));
    const before = startCalls(calls).filter((g) => g === "others").length;
    await user.click(within(others).getAllByRole("button", { name: "Herinner" })[1]!);
    await waitFor(() => expect(startCalls(calls).filter((g) => g === "others").length).toBeGreaterThan(before));
    expect(screen.queryByText("Vandaag is er al een herinnering verstuurd.")).toBeNull();
  });

  it("een projectleider zonder eigen project krijgt niet de eerste stappen van een nieuw bedrijf", async () => {
    open({}, { orgRole: "project_lead", projects: [] });
    expect(await screen.findByText("Er wacht niets op je.")).toBeTruthy();
    expect(screen.queryByRole("heading", { name: "Zo begin je" })).toBeNull();
  });

  it("leeg, nieuw bedrijf: drie stappen om te beginnen", async () => {
    open({}, { projects: [] });
    expect(await screen.findByRole("heading", { name: "Zo begin je" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Maak een project." }).getAttribute("href")).toBe("/projecten/nieuw");
    expect(screen.getByText("Zet erin welke rollen je nodig hebt.")).toBeTruthy();
    expect(screen.getByRole("link", { name: /Of begin bij je netwerk/ }).getAttribute("href")).toBe("/netwerk");
  });

  it("leeg, alles bij: niets wacht, met de projecten van deze week eronder", async () => {
    open({ week: rows.week });
    expect(await screen.findByText("Er wacht niets op je.")).toBeTruthy();
    expect(await screen.findByText("Festival Noord begint over 2 dagen. 3 van de 5 dossiers compleet.")).toBeTruthy();
    expect(screen.queryByRole("heading", { name: "Zo begin je" })).toBeNull();
  });

  it("leeg met projecten maar zonder deze week: alleen dat niets wacht", async () => {
    open({});
    expect(await screen.findByText("Er wacht niets op je.")).toBeTruthy();
    expect(screen.queryByRole("heading", { name: "Deze week" })).toBeNull();
  });

  it("Project aanmaken gaat naar E3; na opzeggen staat de knop uit, met de reden", async () => {
    open();
    await waitFor(() => expect(screen.getAllByRole("link", { name: "Project aanmaken" })[0]!.getAttribute("href")).toBe("/projecten/nieuw"));
    document.body.innerHTML = "";
    resetSessionForTest();
    open(rows, { core: false });
    await waitFor(() => expect(screen.getAllByRole("button", { name: "Project aanmaken" })[0]!.hasAttribute("disabled")).toBe(true));
    expect(await screen.findByText("Dossier van Sven de Vries afronden, Festival Noord")).toBeTruthy();
  });

  it("nergens een uitkomst", async () => {
    open();
    await screen.findByText("Festival Noord begint over 2 dagen. 3 van de 5 dossiers compleet.");
    const page = document.body.textContent ?? "";
    for (const word of ["Zelfstandig", "Aandachtspunten", "Twijfel", "independent", "attention", "doubt"]) expect(page).not.toContain(word);
  });

  it("een regel met een uitkomst of van een onbekende soort valt weg", () => {
    const parsed = startRowsFrom({ rows: [{ kind: "outcome", outcome: "doubt" }, rows.week[0]] });
    expect(parsed).toEqual([rows.week[0]]);
    expect(startRowsFrom(null)).toEqual([]);
  });
});

describe("waar je begint", () => {
  it("een bedrijf op E1, een zzp'er op zijn paspoort, zoals de navigatie", () => {
    expect(startOfParty({ kind: "company" })).toBe("/start");
    expect(startOfParty({ kind: "sole_trader" })).toBe("/paspoort");
    expect(startOfParty(null)).toBe("/start");
  });
});
