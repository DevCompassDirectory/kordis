// The job at the side of the zzp'er (step 2.7, ARCHITECTUUR 3.68): D2 with the link, F3 and F4 in the
// app, and the proposals on E4.1, with a pretend Supabase and pretend functions. That accepting needs the
// account and that the passport opens only after the yes, is checked in the database (N126).
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import AppLayout from "~/app/AppLayout";
import { readReturn } from "~/core/auth/returnTo";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import { jobFrom, tabOf, todoOf } from "~/modules/jobs/jobs";
import JobLinkPage from "~/modules/jobs/pages/JobLinkPage";
import JobPage from "~/modules/jobs/pages/JobPage";
import JobsPage from "~/modules/jobs/pages/JobsPage";
import { JobProposals } from "~/modules/jobs";
import { fakeSupabase, membership } from "~/test/fakeSupabase";

const TOKEN = "token-voor-sven-0123456789abcdef";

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

const facts = (extra: Record<string, unknown> = {}) => ({
  booking_state: "accepted",
  has_open_proposal: false,
  proposal_side: null,
  missing_required: 0,
  has_valid_intake: true,
  dossier_state: null,
  dossier_has_outcome: false,
  agreement_state: null,
  ...extra,
});
const sent = facts({ booking_state: "sent" });
const theirTurn = facts({ booking_state: "sent", has_open_proposal: true, proposal_side: "worker" });

const job = (extra: Record<string, unknown> = {}) => ({
  id: "b1",
  state: "sent",
  projectId: "p1",
  projectName: "Festival Noord",
  locationName: "Stadspark",
  city: "Groningen",
  countryCode: "NL",
  startsOn: "2099-06-11",
  endsOn: "2099-06-13",
  orgName: "Podium Noord",
  contactName: "Petra Jansen",
  responseDeadline: "2099-06-08T22:59:00Z",
  respondedAt: null,
  termsConfirmedAt: null,
  cancelledAt: null,
  cancelledBySide: null,
  cancelReason: null,
  past: false,
  roles: [{ name: "Rigger", startsOn: "2099-06-11", endsOn: "2099-06-13" }],
  terms: termsRow(),
  agreement: null,
  required: [{ typeKey: "vca_basic", name: "VCA Basis", legalNote: null, status: null }],
  intakeValid: null,
  proposal: null,
  counter: null,
  agreements: [],
  threshold: null,
  ...extra,
});

const openLink = (extra: Record<string, unknown> = {}, jobExtra: Record<string, unknown> = {}) => ({
  ok: true,
  data: { state: "open", status: "ok", email: "sven@rigging.nl", expiresAt: "2099-06-09T10:00:00Z", hasAccount: false, job: job(jobExtra), ...extra },
});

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

function open(
  path: string,
  {
    kind = "sole_trader" as "company" | "sole_trader",
    rpc = {} as Record<string, unknown>,
    user = { id: "u1", email: "sven@rigging.nl" } as { id: string; email: string } | null,
    tables = {} as Record<string, Array<Record<string, unknown>>>,
  } = {},
) {
  const fake = fakeSupabase({
    user,
    tables: {
      org_members: [membership("a", kind === "company" ? "Podium Noord" : "Sven Rigging", kind, "owner")],
      organizations: [{ id: "a", free_dossiers_used: 0 }],
      org_entitlements: [{ org_id: "a", module_key: "core", is_active: true, source: "pilot", valid_until: "2099-12-31" }],
      ...tables,
    },
    rpc: { admin_step: "none", ...rpc },
  });
  const router = createMemoryRouter(
    [
      { path: "/klus/:token", Component: JobLinkPage },
      { path: "/inloggen", Component: () => <p>inloggen</p> },
      { path: "/registreren/:type", Component: () => <p>registreren</p> },
      {
        Component: AppLayout,
        children: [
          { path: "/klussen", Component: JobsPage },
          { path: "/klussen/:id", Component: JobPage },
          { path: "/projecten/:id/mensen", Component: () => <JobProposals projectId="p1" /> },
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

describe("D2 de klus met de link", () => {
  it("zonder account: de klus en de afspraken staan voor de knop, accepteren vraagt een account", async () => {
    functions(() => openLink());
    open(`/klus/${TOKEN}`, { user: null });
    expect(await screen.findByRole("heading", { name: "Podium Noord nodigt je uit voor Festival Noord" })).toBeTruthy();
    expect(document.querySelector("[data-job-head]")!.textContent).toContain("Rigger");
    expect(screen.getByText(/45,00/)).toBeTruthy();
    expect(screen.getByText("VCA Basis")).toBeTruthy();
    expect(screen.getByText("Na het accepteren zie je wat je al hebt en wat nog ontbreekt.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Account maken als zzp'er" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Accepteren" })).toBeNull();
    expect(document.body.textContent!.indexOf("De afspraken")).toBeLessThan(document.body.textContent!.indexOf("Account maken als zzp'er"));
  });

  it("in E: de kop, de shifts per dag, rechts Op de werkplek en Certificaten, de balk en de titel in de tab (O.36)", async () => {
    functions(() =>
      openLink({}, { shifts: [shift(1), shift(2), shift(2, { id: "a9", shiftId: "s9", startsAt: "2099-06-12T16:00:00Z", endsAt: "2099-06-12T20:00:00Z" })] }),
    );
    open(`/klus/${TOKEN}`, { user: null });
    await screen.findByRole("heading", { name: "Podium Noord nodigt je uit voor Festival Noord" });
    expect(document.title).toBe("Podium Noord nodigt je uit voor Festival Noord | Kordis");
    expect(document.querySelector("[data-job-head]")!.textContent).toContain("Groningen");
    // Per day a head, two shifts under the 12th.
    expect([...document.querySelectorAll("[data-job-day]")].map((d) => d.getAttribute("data-job-day"))).toEqual(["2099-06-11", "2099-06-12"]);
    expect(document.querySelectorAll("[data-job-day='2099-06-12'] [data-shift]")).toHaveLength(2);
    expect(screen.getByRole("heading", { name: "Op de werkplek" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Certificaten" })).toBeTruthy();
    // One role: it stands in the head, not in its own card.
    expect(screen.queryByRole("heading", { name: "Je rol" })).toBeNull();
    const bar = document.querySelector("[data-sticky-action]") as HTMLElement;
    expect(within(bar).getByRole("button", { name: "Account maken als zzp'er" })).toBeTruthy();
    expect(within(bar).getByRole("button", { name: "Afwijzen" })).toBeTruthy();
    expect(bar.textContent).toContain("Deze link is geldig tot");
  });

  it("een klus die niet meer wacht heeft geen Accepteren en geen Afwijzen (O.36)", async () => {
    functions(() => openLink({}, { state: "declined", shifts: [shift(1, { state: "declined" })] }));
    open(`/klus/${TOKEN}`, { user: null });
    await screen.findByRole("heading", { name: "Podium Noord nodigt je uit voor Festival Noord" });
    expect(screen.queryByRole("button", { name: "Afwijzen" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Account maken als zzp'er" })).toBeNull();
    expect(document.querySelector("[data-sticky-action]")).toBeNull();
  });

  it("met een account dat nog niet is ingelogd: inloggen, en daarna terug naar de klus", async () => {
    functions(() => openLink({ hasAccount: true }));
    const { user } = open(`/klus/${TOKEN}`, { user: null });
    await user.click(await screen.findByRole("button", { name: "Log in om te accepteren" }));
    expect(await screen.findByText("inloggen")).toBeTruthy();
  });

  it("een geaccepteerde klus: Afmelden gaat naar inloggen, en daarna naar de klus (R.3)", async () => {
    functions(() => openLink({ hasAccount: true }, { state: "accepted", shifts: [shift(1, { state: "accepted" })] }));
    const { user } = open(`/klus/${TOKEN}`, { user: null });
    expect(await screen.findByText("Afmelden doe je in je account. Log in en kies de shifts.")).toBeTruthy();
    expect(within(document.querySelector("[data-sticky-action]") as HTMLElement).getByRole("button", { name: "Afmelden voor shifts" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Afmelden voor shifts" }));
    expect(await screen.findByText("inloggen")).toBeTruthy();
    expect(readReturn()).toBe("/klussen/b1");
  });

  it("afwijzen kan zonder account, met een reden die leeg mag blijven", async () => {
    const calls = functions((name) => (name === "get-job-by-token" ? openLink() : { ok: true, data: { bookingId: "b1" } }));
    const { user } = open(`/klus/${TOKEN}`, { user: null });
    await user.click(await screen.findByRole("button", { name: "Afwijzen" }));
    const dialog = await screen.findByRole("dialog");
    await user.type(within(dialog).getByLabelText(/Reden/), "Andere klus");
    await user.click(within(dialog).getByRole("button", { name: "Afwijzen" }));
    expect(await screen.findByText("Je hebt de klus afgewezen. Podium Noord krijgt een bericht.")).toBeTruthy();
    expect(calls.at(-1)).toEqual({ name: "respond-to-booking", body: { action: "decline", token: TOKEN, reason: "Andere klus" } });
  });

  it("ingelogd als de persoon voor wie de klus is: de klus opent in de app", async () => {
    functions(() => openLink());
    const { router } = open(`/klus/${TOKEN}`, { rpc: { job_detail: job({ intakeValid: false, step: sent, messages: [] }) } });
    await waitFor(() => expect(router.state.location.pathname).toBe("/klussen/b1"));
  });

  it("een gebruikte link zegt wanneer, zonder iets van de klus", async () => {
    functions(() => ({ ok: true, data: { state: "used", bookingId: null, usedAt: "2026-12-20T10:00:00Z", inviterName: null } }));
    open(`/klus/${TOKEN}`, { user: null });
    await waitFor(() => expect(document.body.textContent).toMatch(/de klus beantwoord/));
    expect(document.body.textContent).not.toMatch(/Festival Noord/);
  });
});

describe("F4 Klusdetail", () => {
  it("a job under a standing agreement opens: the moment it was signed reads as a day", async () => {
    const agreement = { name: "Podium Bouw", deviates: false, signedAt: "2026-12-24T17:27:09.272883+01:00" };
    open("/klussen/b1", { rpc: { job_detail: job({ intakeValid: true, step: sent, messages: [], agreement }) } });
    expect(await screen.findByText(/vaste afspraak Podium Bouw, getekend op 24-12-2026/)).toBeTruthy();
  });

  it("Documenten op de klus: lezen of tekenen, pas na het accepteren", async () => {
    const documents = [
      { id: "d1", title: "Huisreglement", filePath: "o/1.pdf", state: "read", requestId: null },
      { id: "d2", title: "Hijsplan", filePath: "o/2.pdf", state: "awaiting_signature", requestId: "sr2" },
      { id: "d3", title: "Terreinregels", filePath: "o/3.pdf", state: "signed", requestId: null },
    ];
    const page = open("/klussen/b1", {
      rpc: { job_detail: job({ intakeValid: true, step: sent, messages: [], state: "accepted" }), job_documents: documents },
    });
    const card = await waitFor(() => {
      const found = document.querySelector("[data-job-documents]");
      if (!found) throw new Error("not yet");
      return found as HTMLElement;
    });
    expect(within(card).getAllByRole("button", { name: /^Openen/ })).toHaveLength(2);
    expect(within(card).getByRole("link", { name: "Tekenen" }).getAttribute("href")).toBe("/ondertekenen/document/sr2");
    expect(within(card).getByText("Door jou getekend")).toBeTruthy();
    expect(page.calls.find((c) => c.name === "job_documents")?.args).toEqual({ p_booking: "b1" });
  });

  describe("Wat er nog nodig is, met documenten van het project", () => {
    const signed = { id: "d1", title: "Huisreglement", filePath: "o/1.pdf", state: "signed", requestId: null };
    const waiting = { id: "d2", title: "Hijsplan", filePath: "o/2.pdf", state: "awaiting_signature", requestId: "sr2" };
    const accepted = job({ intakeValid: true, step: sent, messages: [], state: "accepted", required: [] });
    const none = "Alles is compleet. Er wordt nu niets van je gevraagd.";

    it("noemt een document dat op zijn handtekening wacht", async () => {
      open("/klussen/b1", { rpc: { job_detail: accepted, job_documents: [signed, waiting] } });
      const line = (await screen.findByText("Hijsplan tekenen")).closest("li")!;
      expect(within(line).getByRole("link", { name: "Tekenen" }).getAttribute("href")).toBe("/ondertekenen/document/sr2");
      expect(screen.getByText("3 van de 4")).toBeTruthy();
      expect(screen.queryByText(none)).toBeNull();
    });

    it("alles getekend: compleet", async () => {
      open("/klussen/b1", { rpc: { job_detail: accepted, job_documents: [signed] } });
      expect(await screen.findByText(none)).toBeTruthy();
    });

    it("zegt niet dat alles compleet is als de documenten niet te lezen zijn", async () => {
      open("/klussen/b1", { rpc: { job_detail: accepted, job_documents: new Error("nee") } });
      expect(await screen.findByText("De ondernemers-intake invullen")).toBeTruthy();
      expect(screen.queryByText(none)).toBeNull();
    });
  });

  it("Documenten op de klus: zolang hij niet accepteerde wordt er niets opgehaald", async () => {
    const page = open("/klussen/b1", { rpc: { job_detail: job({ intakeValid: true, step: sent, messages: [] }) } });
    await waitFor(() => expect(document.querySelector("[data-page-job]")).toBeTruthy());
    expect(page.calls.some((c) => c.name === "job_documents")).toBe(false);
  });

  it("de projectleider op locatie staat er pas als hij heeft geaccepteerd, met een nummer om te bellen", async () => {
    const contact = { name: "Mila de Groot", phone: "06 1234 5678", email: "mila@podium.nl" };
    open("/klussen/b1", { rpc: { job_detail: job({ intakeValid: true, step: sent, messages: [], state: "accepted", contact }) } });
    const onSite = await waitFor(() => {
      const found = document.querySelector("[data-job-onsite]");
      if (!found) throw new Error("not yet");
      return found as HTMLElement;
    });
    expect(within(onSite).getByText("Op locatie: Mila de Groot")).toBeTruthy();
    expect(within(onSite).getByRole("link", { name: "06 1234 5678" }).getAttribute("href")).toBe("tel:0612345678");
    expect(within(onSite).getByRole("link", { name: "mila@podium.nl" }).getAttribute("href")).toBe("mailto:mila@podium.nl");
  });

  it("wacht op zijn antwoord: accepteren met de sessie", async () => {
    const calls = functions(() => ({ ok: true, data: { bookingId: "b1" } }));
    const { user } = open("/klussen/b1", { rpc: { job_detail: job({ intakeValid: false, step: sent, messages: [] }) } });
    await user.click(await screen.findByRole("button", { name: "Accepteren" }));
    await waitFor(() => expect(calls.at(-1)).toEqual({ name: "respond-to-booking", body: { action: "accept", bookingId: "b1" } }));
  });

  it("een eigen voorstel ligt bij het bedrijf: geen accepteren, wel afwijzen", async () => {
    functions(() => ({ ok: true, data: {} }));
    open("/klussen/b1", {
      rpc: {
        job_detail: job({
          intakeValid: true,
          step: theirTurn,
          messages: [],
          proposal: { id: "tp1", note: "Mijn prijs", createdAt: "2099-06-01T10:00:00Z", previous: termsRow({ rate_cents: 4000 }) },
        }),
      },
    });
    expect(await screen.findByText(/Je voorstel ligt bij Podium Noord/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Accepteren" })).toBeNull();
    expect(screen.getByRole("button", { name: "Afwijzen" })).toBeTruthy();
  });

  it("andere afspraken voorstellen: zonder prijs gaat er niets weg", async () => {
    const calls = functions(() => ({ ok: true, data: {} }));
    const { user } = open("/klussen/b1", { rpc: { job_detail: job({ intakeValid: true, step: sent, messages: [] }) } });
    await user.click(await screen.findByRole("button", { name: "Andere afspraken voorstellen" }));
    await user.click(await screen.findByRole("button", { name: "Voorstel versturen" }));
    expect(calls.filter((c) => c.name === "propose-terms")).toHaveLength(0);
  });

  it("geaccepteerd: wat er nog nodig is, en een bericht aan het bedrijf", async () => {
    const accepted = job({
      state: "accepted",
      termsConfirmedAt: "2099-06-01T10:00:00Z",
      intakeValid: false,
      step: facts({ missing_required: 1, has_valid_intake: false }),
      required: [{ typeKey: "vca_basic", name: "VCA Basis", legalNote: null, status: "missing" }],
      messages: [],
    });
    const calls = functions(() => ({ ok: true, data: { bookingId: "b1" } }));
    const { user } = open("/klussen/b1", { rpc: { job_detail: accepted } });
    expect(await screen.findByText("VCA Basis toevoegen")).toBeTruthy();
    expect(screen.getByText("De ondernemers-intake invullen")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Accepteren" })).toBeNull();
    await user.type(screen.getByLabelText("Bericht aan Podium Noord"), "Ik neem mijn harnas mee");
    await user.click(screen.getByRole("button", { name: "Bericht versturen" }));
    await waitFor(() => expect(calls.at(-1)).toEqual({ name: "post-booking-message", body: { bookingId: "b1", body: "Ik neem mijn harnas mee" } }));
  });

  it("het dossier: eerst dat het bedrijf ermee bezig is, na het vastleggen de uitkomst en de link naar E8", async () => {
    const accepted = job({ state: "accepted", termsConfirmedAt: "2099-06-01T10:00:00Z", intakeValid: true, step: facts({}), messages: [] });
    open("/klussen/b1", { rpc: { job_detail: accepted } });
    expect(await screen.findByText("Podium Noord werkt aan je dossier. Zodra het is vastgelegd, lees je hier hetzelfde als Podium Noord.")).toBeTruthy();
    // The ? says the dossier never holds up the job (O.51).
    expect(document.querySelector("[data-job-dossier]")?.textContent).toContain(
      "Het dossier is werk van Podium Noord. Het legt vast hoe jullie samenwerken. Het houdt je klus niet tegen.",
    );
    document.body.innerHTML = "";
    resetSessionForTest();
    open("/klussen/b1", {
      rpc: { job_detail: accepted },
      tables: { dossiers: [{ id: "d1", booking_id: "b1", state: "locked", outcome: "attention", withdrawn_at: null, withdrawn_reason: null }] },
    });
    expect((await screen.findByRole("link", { name: "Lees het dossier" })).getAttribute("href")).toBe("/dossiers/d1");
  });

  it("ik kan toch niet: alleen na het accepteren, met een verplicht bericht", async () => {
    const calls = functions(() => ({ ok: true, data: { bookingId: "b1", side: "worker" } }));
    const accepted = job({ state: "accepted", termsConfirmedAt: "2099-06-01T10:00:00Z", intakeValid: true, step: facts(), messages: [] });
    const { user } = open("/klussen/b1", { rpc: { job_detail: accepted } });
    expect(await screen.findByText("Podium Noord werkt aan je dossier")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Ik kan toch niet" }));
    const dialog = await screen.findByRole("dialog");
    await user.click(within(dialog).getByRole("button", { name: "Terugtrekken" }));
    expect(await within(dialog).findByText("Schrijf een bericht, zodat Podium Noord weet waar het aan toe is.")).toBeTruthy();
    expect(calls.filter((c) => c.name === "cancel-booking")).toHaveLength(0);
    await user.type(within(dialog).getByLabelText("Bericht aan Podium Noord"), "Ik ben ziek");
    await user.click(within(dialog).getByRole("button", { name: "Terugtrekken" }));
    await waitFor(() => expect(calls.at(-1)).toEqual({ name: "cancel-booking", body: { bookingId: "b1", reason: "Ik ben ziek" } }));
  });

  it("een klus van een ander bestaat niet", async () => {
    open("/klussen/b9", { rpc: { job_detail: null } });
    expect(await screen.findByText(/niet gevonden|bestaat niet/i)).toBeTruthy();
  });
});

const shift = (n: number, extra: Record<string, unknown> = {}) => ({
  id: `a${n}`,
  shiftId: `s${n}`,
  name: `Opbouw ${n}`,
  day: `2099-06-1${n}`,
  startsAt: `2099-06-1${n}T06:00:00Z`,
  endsAt: `2099-06-1${n}T15:00:00Z`,
  newStartsAt: null,
  newEndsAt: null,
  state: "invited",
  confirmed: false,
  confirmedAt: null,
  roleName: "Rigger",
  removedAt: null,
  started: false,
  clash: null,
  ...extra,
});

describe("F4 de shifts van de klus (P.10)", () => {
  it("een shift uitvinken: accepteren telt mee en wijst die shift eerst af", async () => {
    const calls = functions(() => ({ ok: true, data: { bookingId: "b1", mailed: 0 } }));
    const { user } = open("/klussen/b1", {
      rpc: { job_detail: job({ intakeValid: true, step: sent, messages: [], shifts: [shift(1), shift(2), shift(3)], shiftProposals: [] }) },
    });
    await user.click(await screen.findByRole("checkbox", { name: /Opbouw 2/ }));
    await user.click(screen.getByRole("button", { name: "Accepteer 2 van de 3 shifts" }));
    await waitFor(() => expect(calls.map((c) => c.name)).toEqual(["answer-shifts", "respond-to-booking"]));
    expect(calls[0]!.body).toEqual({ action: "answer", bookingId: "b1", accept: [], decline: ["s2"] });
  });

  it("geen shift aangevinkt: geen knop, wel de uitleg", async () => {
    functions(() => ({ ok: true, data: {} }));
    const { user } = open("/klussen/b1", { rpc: { job_detail: job({ intakeValid: true, step: sent, messages: [], shifts: [shift(1)], shiftProposals: [] }) } });
    await user.click(await screen.findByRole("checkbox", { name: /Opbouw 1/ }));
    expect(screen.getByText(/Je hebt geen shift aangevinkt/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Accepte/ })).toBeNull();
  });

  it("nieuwe tijden na het accepteren: akkoord gaat per shift", async () => {
    const calls = functions(() => ({ ok: true, data: { mailed: 1 } }));
    const changed = shift(1, { state: "awaiting_times", newStartsAt: "2099-06-11T08:00:00Z", newEndsAt: "2099-06-11T17:00:00Z" });
    const accepted = job({
      state: "accepted",
      termsConfirmedAt: "2099-06-01T10:00:00Z",
      intakeValid: true,
      step: facts(),
      messages: [],
      shifts: [changed, shift(2, { state: "accepted" })],
      shiftProposals: [],
    });
    const { user } = open("/klussen/b1", { rpc: { job_detail: accepted } });
    expect(await screen.findByText(/Nieuwe tijden voor Opbouw 1/)).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Akkoord" }));
    await waitFor(() => expect(calls.at(-1)).toEqual({ name: "answer-shifts", body: { action: "change", assignmentId: "a1", accept: true } }));
  });

  it("afmelden voor shifts: kiezen en bevestigen, zonder reden", async () => {
    const calls = functions(() => ({ ok: true, data: { mailed: 1 } }));
    const accepted = job({
      state: "accepted",
      termsConfirmedAt: "2099-06-01T10:00:00Z",
      intakeValid: true,
      step: facts(),
      messages: [],
      shifts: [shift(1, { state: "accepted" }), shift(2, { state: "accepted" })],
      shiftProposals: [],
    });
    const { user } = open("/klussen/b1", { rpc: { job_detail: accepted } });
    await user.click(await screen.findByRole("button", { name: "Afmelden voor shifts" }));
    const dialog = await screen.findByRole("dialog");
    await user.click(within(dialog).getByRole("checkbox", { name: /Opbouw 1/ }));
    await user.click(within(dialog).getByRole("button", { name: "Afmelden" }));
    await waitFor(() => expect(calls.at(-1)).toEqual({ name: "answer-shifts", body: { action: "signOff", assignmentIds: ["a1"] } }));
  });

  it("afmelden met een voorstel: naam en adres gaan mee; zichzelf voordragen houdt het venster open (R.3)", async () => {
    let refuse = true;
    const calls = functions(() =>
      refuse ? { ok: false, error: { code: "invalid_input", reason: "self" } } : { ok: true, data: { mailed: 1, proposalId: "rp1" } },
    );
    const accepted = job({
      state: "accepted",
      termsConfirmedAt: "2099-06-01T10:00:00Z",
      intakeValid: true,
      step: facts(),
      messages: [],
      shifts: [shift(1, { state: "accepted" })],
      shiftProposals: [],
    });
    const { user } = open("/klussen/b1", { rpc: { job_detail: accepted, booking_replacement_proposals: [] } });
    await user.click(await screen.findByRole("button", { name: "Afmelden voor deze shift" }));
    const dialog = await screen.findByRole("dialog");
    await user.click(within(dialog).getByRole("radio", { name: "Iemand voordragen" }));
    await user.type(within(dialog).getByLabelText("Naam"), "Sven Zelf");
    await user.type(within(dialog).getByLabelText("E-mailadres"), "sven@rigging.nl");
    await user.click(within(dialog).getByRole("button", { name: "Afmelden" }));
    expect(await within(dialog).findByText(/Je kan jezelf niet voordragen/)).toBeTruthy();
    expect(calls.at(-1)).toEqual({
      name: "answer-shifts",
      body: { action: "signOff", assignmentIds: ["a1"], proposal: { name: "Sven Zelf", email: "sven@rigging.nl" } },
    });
    refuse = false;
    await user.clear(within(dialog).getByLabelText("E-mailadres"));
    await user.type(within(dialog).getByLabelText("E-mailadres"), "Vera@Test.nl");
    await user.click(within(dialog).getByRole("button", { name: "Afmelden" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(calls.at(-1)!.body.proposal).toEqual({ name: "Sven Zelf", email: "vera@test.nl" });
  });

  it("F4 toont wie hij voordroeg en waar het staat, zonder of het bedrijf die persoon kent (R.3)", async () => {
    functions(() => ({ ok: true, data: {} }));
    const accepted = job({
      state: "accepted",
      termsConfirmedAt: "2099-06-01T10:00:00Z",
      intakeValid: true,
      step: facts(),
      messages: [],
      shifts: [shift(1, { state: "signed_off" })],
      shiftProposals: [],
    });
    open("/klussen/b1", {
      rpc: {
        job_detail: accepted,
        booking_replacement_proposals: [
          { id: "rp1", name: "Vera Vervanger", email: "vera@test.nl", state: "declined", shiftIds: ["s1"], createdAt: "2099-06-02T10:00:00Z" },
        ],
      },
    });
    expect(await screen.findByText("Je droeg Vera Vervanger voor")).toBeTruthy();
    expect(screen.getByText("Podium Noord kiest dit keer zelf wie je plek overneemt.")).toBeTruthy();
    expect(document.body.textContent).not.toMatch(/netwerk|vera@test\.nl/i);
  });

  it("F4 voor wie iemand meenam: een voorstel van die persoon, met Dit keer niet en Uitnodigen naar Meenemen (R.4, KE-5)", async () => {
    let answer: unknown = { ok: true, data: { result: "declined", mailed: 1 } };
    const calls = functions(() => answer);
    const accepted = job({
      state: "accepted",
      termsConfirmedAt: "2099-06-01T10:00:00Z",
      intakeValid: true,
      step: facts(),
      messages: [],
      shifts: [shift(1, { state: "accepted" })],
      shiftProposals: [],
    });
    const { user } = open("/klussen/b1", {
      rpc: {
        job_detail: accepted,
        booking_replacement_proposals: [],
        booking_chain_replacement_proposals: [
          {
            id: "rp6",
            bookingId: "b9",
            proposerName: "Uri Mee",
            name: "Vera Vervanger",
            email: "vera@test.nl",
            connectionId: null,
            shiftIds: ["s1"],
            createdAt: "2099-06-02T10:00:00Z",
          },
        ],
      },
    });
    expect(await screen.findByText("Uri Mee, die met jou meekomt, draagt Vera Vervanger voor")).toBeTruthy();
    expect(screen.getByText("Voor 1 shift. Jij kiest of je Vera Vervanger uitnodigt.")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Dit keer niet" }));
    expect(await screen.findByText("Uri Mee hoort dat je zelf een vervanger kiest.")).toBeTruthy();
    expect(calls.at(-1)).toEqual({ name: "decide-replacement", body: { proposalId: "rp6", decision: "decline" } });
    answer = { ok: false, error: { code: "conflict", reason: "lapsed" } };
    await user.click(screen.getByRole("button", { name: "Uitnodigen" }));
    expect(await screen.findByText("De shifts van dit voorstel zijn begonnen.")).toBeTruthy();
  });

  it("andere tijden voorstellen: een shift die hij niet kan, gaat als voorstel weg", async () => {
    const calls = functions(() => ({ ok: true, data: { proposalId: "sp1", mailed: 1 } }));
    const { user } = open("/klussen/b1", {
      rpc: { job_detail: job({ intakeValid: true, step: sent, messages: [], shifts: [shift(1), shift(2)], shiftProposals: [] }) },
    });
    await user.click(await screen.findByRole("button", { name: "Andere dagen of tijden voorstellen" }));
    await user.click(screen.getAllByRole("radio", { name: "Kan ik niet" })[1]!);
    await user.click(screen.getByRole("button", { name: "Voorstel versturen" }));
    await waitFor(() =>
      expect(calls.at(-1)).toEqual({ name: "answer-shifts", body: { action: "propose", bookingId: "b1", lines: [{ shiftId: "s2", kind: "cannot" }] } }),
    );
  });

  it("een dag toevoegen (P.21): binnen zijn klus, met tijden, en weghalen kan", async () => {
    const calls = functions(() => ({ ok: true, data: { proposalId: "sp1", mailed: 1 } }));
    const { user } = open("/klussen/b1", { rpc: { job_detail: job({ intakeValid: true, step: sent, messages: [], shifts: [shift(1)], shiftProposals: [] }) } });
    await user.click(await screen.findByRole("button", { name: "Andere dagen of tijden voorstellen" }));
    await user.click(screen.getByRole("button", { name: "Een dag toevoegen" }));
    await user.click(screen.getByRole("button", { name: "Een dag toevoegen" }));
    expect(screen.getAllByRole("button", { name: "Dag weghalen" })).toHaveLength(2);
    await user.click(screen.getAllByRole("button", { name: "Dag weghalen" })[1]!);
    const date = screen.getByLabelText("Dag") as HTMLInputElement;
    expect(date.min).toBe("2099-06-11");
    expect(date.max).toBe("2099-06-13");
    await user.click(screen.getByRole("button", { name: "Voorstel versturen" }));
    expect(await screen.findByText("Vul een begin en een eind in.")).toBeTruthy();
    const block = document.querySelector("[data-times-day]") as HTMLElement;
    await user.type(within(block).getByLabelText("Begin"), "20:00");
    await user.type(within(block).getByLabelText("Eind"), "23:00");
    await user.click(screen.getByRole("button", { name: "Voorstel versturen" }));
    await waitFor(() =>
      expect(calls.at(-1)).toEqual({
        name: "answer-shifts",
        body: {
          action: "propose",
          bookingId: "b1",
          lines: [{ kind: "day", day: "2099-06-11", starts: "2099-06-11T18:00:00.000Z", ends: "2099-06-11T21:00:00.000Z" }],
        },
      }),
    );
  });

  it("niets anders dan gevraagd: er gaat geen voorstel weg", async () => {
    const calls = functions(() => ({ ok: true, data: {} }));
    const { user } = open("/klussen/b1", { rpc: { job_detail: job({ intakeValid: true, step: sent, messages: [], shifts: [shift(1)], shiftProposals: [] }) } });
    await user.click(await screen.findByRole("button", { name: "Andere dagen of tijden voorstellen" }));
    await user.click(screen.getByRole("button", { name: "Voorstel versturen" }));
    expect(await screen.findByText(/Je voorstel is gelijk aan wat er gevraagd is/)).toBeTruthy();
    expect(calls.filter((c) => c.name === "answer-shifts")).toHaveLength(0);
  });

  it("een klus van een crew-leverancier: de shifts, zonder andere tijden voorstellen (P.13b)", async () => {
    functions(() => ({ ok: true, data: {} }));
    open("/klussen/b1", {
      rpc: { job_detail: job({ intakeValid: true, step: sent, messages: [], shifts: [shift(1), shift(2)], shiftProposals: [], crewRequestId: "q1" }) },
    });
    await waitFor(() => expect(document.querySelectorAll("[data-shift]").length).toBeGreaterThan(0));
    expect(screen.queryByRole("button", { name: "Andere dagen of tijden voorstellen" })).toBeNull();
    expect(document.querySelector('[data-job-block="times"]')).toBeNull();
    // No chat of the project on a crew job: crewleden do not read along (J4 7). The messages with his opdrachtgever stay.
    expect(document.querySelector('[data-job-block="chat"]')).toBeNull();
    expect(document.querySelector('[data-job-block="messages"]')).not.toBeNull();
  });

  it("de chat van het project (P.14): eerst chat.notYet, na zijn eerste geaccepteerde shift de chat, met Alle berichten", async () => {
    functions(() => ({ ok: true, data: {} }));
    open("/klussen/b1", { rpc: { job_detail: job({ intakeValid: true, step: sent, messages: [], shifts: [shift(1)], shiftProposals: [] }) } });
    const block = await waitFor(() => {
      const el = document.querySelector('[data-job-block="chat"]');
      if (!el) throw new Error("no chat block");
      return el as HTMLElement;
    });
    expect(within(block).getByText("De chat van het project lees je zodra je een shift hebt geaccepteerd.")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Alle berichten" }).getAttribute("href")).toBe("/berichten");
    expect(screen.getByText(/Werkinstructies horen in de opdracht, niet in een bericht/)).toBeTruthy();
  });

  it("de chat van het project op een geaccepteerde klus: de namen zonder rollen en zonder lijst van wie meeleest", async () => {
    functions(() => ({ ok: true, data: {} }));
    const accepted = job({
      state: "accepted",
      termsConfirmedAt: "2099-06-01T10:00:00Z",
      intakeValid: true,
      step: facts(),
      messages: [],
      shifts: [shift(1, { state: "accepted" })],
      shiftProposals: [],
    });
    open("/klussen/b1", {
      rpc: {
        job_detail: accepted,
        conversation_messages_for: {
          id: "c1",
          kind: "project",
          projectId: "p1",
          projectName: "Festival Noord",
          name: "Festival Noord",
          side: null,
          orgName: "Podium Noord",
          closed: null,
          canWrite: true,
          muted: false,
          readUntil: null,
          readerCount: 12,
          readers: null,
          messages: [
            {
              id: "m1",
              body: "Parkeren bij poort 3",
              createdAt: "2099-06-01T08:00:00Z",
              mine: false,
              senderName: "Petra Jansen",
              senderRole: null,
              senderOrgName: null,
            },
          ],
        },
      },
      tables: { conversations: [{ id: "c1", kind: "project", project_id: "p1" }] },
    });
    expect(await screen.findByText("Parkeren bij poort 3")).toBeTruthy();
    const block = document.querySelector('[data-job-block="chat"]') as HTMLElement;
    expect(within(block).getByText("12 mensen lezen mee")).toBeTruthy();
    expect(within(block).queryByRole("button", { name: "Wie leest mee" })).toBeNull();
    expect(within(block).queryByText(/Zzp'ers lezen mee/)).toBeNull();
    expect(within(block).getByLabelText("Bericht aan iedereen in de chat")).toBeTruthy();
  });
});

describe("F3 Klussen", () => {
  const steps: Record<string, unknown> = {
    waiting_answer: sent,
    waiting_company: theirTurn,
    complete: facts(),
    declined: facts({ booking_state: "declined" }),
  };
  const row = (id: string, stage: string, extra: Record<string, unknown> = {}) => ({
    id,
    projectName: `Project ${id}`,
    orgName: "Podium Noord",
    city: "Groningen",
    countryCode: "NL",
    startsOn: "2099-06-11",
    endsOn: "2099-06-13",
    roles: ["Rigger"],
    step: steps[stage],
    responseDeadline: null,
    past: false,
    ...extra,
  });

  it("opent op Wacht op mij met de stand en de knop, zonder bedragen", async () => {
    open("/klussen", { rpc: { my_jobs: [row("b1", "waiting_answer"), row("b2", "complete"), row("b3", "declined")] } });
    expect(await screen.findByText("Project b1")).toBeTruthy();
    expect(screen.getByText("Jij: antwoorden")).toBeTruthy();
    expect(screen.getByText("Bekijk de klus")).toBeTruthy();
    expect(screen.queryByText("Project b2")).toBeNull();
    expect(document.body.textContent).not.toMatch(/€/);
  });

  it("opent op Komend als er niets op hem wacht", async () => {
    open("/klussen", { rpc: { my_jobs: [row("b2", "complete"), row("b4", "waiting_company")] } });
    expect(await screen.findByText("Project b2")).toBeTruthy();
    expect(screen.getByText("Wacht op Podium Noord")).toBeTruthy();
  });

  it("zonder klussen legt de pagina uit hoe een klus hier komt", async () => {
    open("/klussen", { rpc: { my_jobs: [] } });
    expect(await screen.findByText("Nog geen klussen")).toBeTruthy();
  });

  it("zoeken en kiezen per bedrijf zodra er meer dan acht klussen zijn", async () => {
    const many = Array.from({ length: 9 }, (_, i) => row(`b${i}`, "complete"));
    open("/klussen", { rpc: { my_jobs: many } });
    expect(await screen.findByLabelText("Zoek op project of bedrijf")).toBeTruthy();
    expect(screen.getByLabelText("Opdrachtgever")).toBeTruthy();
  });
});

describe("E4.1 Voorstellen bij klussen", () => {
  it("het bedrijf ziet wat er anders is en gaat akkoord", async () => {
    const calls = functions(() => ({ ok: true, data: { bookingId: "b1" } }));
    const { user } = open("/projecten/p1/mensen", {
      kind: "company",
      user: { id: "u1", email: "petra@podium.nl" },
      rpc: {
        job_proposals: [
          {
            proposalId: "tp1",
            bookingId: "b1",
            personName: "Sven de Vries",
            note: "Mijn uurprijs",
            createdAt: "2099-06-01T10:00:00Z",
            terms: termsRow({ rate_cents: 5000 }),
            previous: termsRow(),
          },
        ],
      },
    });
    expect(await screen.findByRole("heading", { name: "Voorstel van Sven de Vries" })).toBeTruthy();
    expect(screen.getByText("Wat er anders is")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Akkoord" }));
    await waitFor(() => expect(calls.at(-1)).toEqual({ name: "respond-to-terms", body: { proposalId: "tp1", action: "accept", kind: "job" } }));
  });
});

describe("de regels", () => {
  it("in welke tab een klus staat", () => {
    expect(tabOf({ stage: "invited", past: false })).toBe("waiting");
    expect(tabOf({ stage: "waiting_worker", past: false })).toBe("waiting");
    expect(tabOf({ stage: "proposal_back", past: false })).toBe("waiting");
    expect(tabOf({ stage: "proposal", past: false })).toBe("upcoming");
    expect(tabOf({ stage: "you_complete", past: false })).toBe("upcoming");
    expect(tabOf({ stage: "complete", past: true })).toBe("past");
    expect(tabOf({ stage: "cancelled", past: false })).toBe("closed");
  });

  it("wat er nog nodig is: certificaten die ontbreken en de intake", () => {
    const j = jobFrom(
      job({
        state: "accepted",
        intakeValid: true,
        required: [
          { typeKey: "vca_basic", name: "VCA Basis", legalNote: null, status: "has" },
          { typeKey: "bhv", name: "BHV", legalNote: null, status: "missing" },
          { typeKey: "other", name: "Eigen harnas", legalNote: null, status: "manual" },
        ],
      }),
    )!;
    expect(todoOf(j)).toEqual([
      { kind: "certificate", name: "VCA Basis", done: true },
      { kind: "certificate", name: "BHV", done: false },
      { kind: "intake", done: true },
    ]);
  });
});
