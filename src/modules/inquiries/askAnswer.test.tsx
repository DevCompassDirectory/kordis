// The answer of the zzp'er to an inquiry of a project (U.5, D4 4, F7, F8): per shift Ja, Nee or other times, his
// terms with a yes, how long he holds, and a changed shift open again. With a pretend Supabase and pretend
// functions. What the database takes and gives is checked there (N774 to N776).
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import AppLayout from "~/app/AppLayout";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import { emptyTerms, toRow } from "~/core/patterns/terms/termsSchema";
import { askStand, askTab, lineError } from "~/modules/inquiries/askAnswer";
import type { MyInquiryRow } from "~/modules/inquiries/inquiries";
import InquiryLinkPage from "~/modules/inquiries/pages/InquiryLinkPage";
import MyInquiriesPage from "~/modules/inquiries/pages/MyInquiriesPage";
import MyInquiryPage from "~/modules/inquiries/pages/MyInquiryPage";
import { fakeSupabase, membership } from "~/test/fakeSupabase";

const TOKEN = "token-voor-sven-0123456789abcdef";

// In June Dutch time is UTC+2: 08:00 is 06:00Z.
const shift = (id: string, extra: Record<string, unknown> = {}) => ({
  id,
  projectId: "p1",
  projectName: "Festival Noord",
  roleId: "r1",
  roleName: "Rigger",
  startsOn: "2099-06-11",
  endsOn: "2099-06-11",
  countryCode: "NL",
  place: "Stadspark, Groningen",
  projectStartsOn: "2099-06-11",
  shiftId: `s-${id}`,
  shiftName: "Opbouw",
  startsAt: "2099-06-11T06:00:00Z",
  endsAt: "2099-06-11T14:00:00Z",
  agreements: [],
  response: null,
  ...extra,
});

const response = (itemId: string, extra: Record<string, unknown> = {}) => ({
  id: `resp-${itemId}`,
  itemId,
  recipientId: "rc1",
  answer: "yes",
  days: null,
  note: null,
  respondedAt: "2099-02-28T10:00:00Z",
  changedAt: null,
  validUntil: "2099-03-14",
  outcome: null,
  decidedAt: null,
  agreementId: null,
  agreementName: null,
  proposedTerms: null,
  termsNote: null,
  startsAt: null,
  endsAt: null,
  shiftChanged: false,
  bookingId: null,
  bookingState: null,
  ...extra,
});

const shifts = () => [
  shift("l1"),
  shift("l2", { shiftName: "Show", startsAt: "2099-06-11T16:00:00Z", endsAt: "2099-06-11T20:00:00Z" }),
  shift("l3", { startsOn: "2099-06-12", endsOn: "2099-06-12", shiftName: "Afbouw", startsAt: "2099-06-12T06:00:00Z", endsAt: "2099-06-12T12:00:00Z" }),
];

const ask = (items: Array<Record<string, unknown>> = shifts(), extra: Record<string, unknown> = {}) => ({
  id: "inq1",
  title: null,
  message: "Wie kan er bij het festival?",
  state: "sent",
  sentAt: "2099-02-27T10:00:00Z",
  closedAt: null,
  feedbackBy: "2099-03-05",
  orgName: "Podium Noord",
  senderName: "Petra Jansen",
  holdDays: 14,
  holdUntil: "2099-03-14",
  perShift: true,
  projectId: "p1",
  items,
  ...extra,
});

const priced = { ...emptyTerms(), rateCents: 4500, rateUnit: "hour" as const };
const ownSet = {
  id: "ot1",
  name: "Rigging",
  updated_at: "2099-01-01T10:00:00Z",
  created_at: "2099-01-01T10:00:00Z",
  org_id: "a",
  archived_at: null,
  terms_sets: toRow(priced),
};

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
    rpc = {} as Record<string, unknown>,
    ownTerms = [ownSet] as Array<Record<string, unknown>>,
    user = { id: "u1", email: "sven@rigging.nl" } as { id: string; email: string } | null,
  } = {},
) {
  const fake = fakeSupabase({
    user,
    tables: {
      org_members: [membership("a", "Sven Rigging", "sole_trader", "owner")],
      organizations: [{ id: "a", free_dossiers_used: 0 }],
      org_entitlements: [{ org_id: "a", module_key: "core", is_active: true, source: "pilot", valid_until: "2099-12-31" }],
      own_terms: ownTerms,
    },
    rpc: { admin_step: "none", ...rpc },
  });
  const router = createMemoryRouter(
    [
      { path: "/uitvraag/:token", Component: InquiryLinkPage },
      { path: "/inloggen", Component: () => <p>inloggen</p> },
      {
        Component: AppLayout,
        children: [
          { path: "/mijn-uitvragen", Component: MyInquiriesPage },
          { path: "/mijn-uitvragen/:id", Component: MyInquiryPage },
        ],
      },
    ],
    { initialEntries: [path] },
  );
  render(<RouterProvider router={router} />);
  return { ...fake, router, user: userEvent.setup() };
}

const lineOf = (id: string) => document.querySelector<HTMLElement>(`[data-line="${id}"]`)!;

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  resetSessionForTest();
  setSupabaseForTest(undefined);
  document.body.innerHTML = "";
  localStorage.clear();
  sessionStorage.clear();
});

describe("F8 een uitvraag van een project", () => {
  it("per shift ja, nee of ja op andere tijden, en zijn voorwaarden gaan mee met elke ja", async () => {
    const calls = functions(() => ({ ok: true, data: { validUntil: "2099-03-14" } }));
    const { user } = open("/mijn-uitvragen/inq1", { rpc: { my_inquiry: ask() } });
    expect(await screen.findByRole("heading", { name: "Podium Noord vraagt of je kunt" })).toBeTruthy();
    expect(screen.getByText("Festival Noord, Stadspark, Groningen")).toBeTruthy();
    expect(screen.getByText(/houd je 14 dagen voor Podium Noord vast/)).toBeTruthy();
    expect(
      within(lineOf("l1"))
        .getAllByRole("radio")
        .map((r) => r.textContent),
    ).toEqual(["Ja", "Nee", "Andere tijden"]);
    expect(screen.queryByText("Je voorwaarden")).toBeNull();

    await user.click(within(lineOf("l1")).getByRole("radio", { name: "Ja" }));
    expect(screen.getByRole("heading", { name: "Je voorwaarden" })).toBeTruthy();
    expect(screen.getByText("Uit Mijn voorwaarden: Rigging")).toBeTruthy();
    await user.click(within(lineOf("l2")).getByRole("radio", { name: "Nee" }));
    await user.click(within(lineOf("l3")).getByRole("radio", { name: "Andere tijden" }));
    expect(within(lineOf("l3")).getByText("Gevraagd: 08:00 tot 14:00")).toBeTruthy();
    const start = within(lineOf("l3")).getByLabelText("Begin");
    await user.clear(start);
    await user.type(start, "10:00");
    expect(screen.getByText("3 van 3 shifts beantwoord")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Antwoord versturen" }));
    await screen.findByText(/Je antwoord is verstuurd naar Podium Noord. Je houdt deze shifts vast tot en met 14-03-2099/);
    const sent = calls.find((c) => c.name === "respond-to-inquiry")!;
    const answers = sent.body.answers as Array<Record<string, unknown>>;
    expect(answers.map((a) => [a.itemId, a.answer])).toEqual([
      ["l1", "yes"],
      ["l2", "no"],
      ["l3", "times"],
    ]);
    expect((answers[0]!.terms as Record<string, unknown>).rate_cents).toBe(4500);
    expect(answers[1]!.terms).toBeUndefined();
    expect(answers[2]).toMatchObject({ startsAt: "2099-06-12T08:00:00.000Z", endsAt: "2099-06-12T12:00:00.000Z" });
    expect(answers[2]!.terms).toBeTruthy();
  });

  it("zonder Mijn voorwaarden vult hij ze eerst in, met een naam, en pas dan gaat een ja", async () => {
    const calls = functions(() => ({ ok: true, data: { validUntil: "2099-03-14" } }));
    const { user } = open("/mijn-uitvragen/inq1", { rpc: { my_inquiry: ask(), save_own_terms: [{ outcome: "ok", own_terms_id: "ot9" }] }, ownTerms: [] });
    await screen.findByRole("heading", { name: "Podium Noord vraagt of je kunt" });
    await user.click(within(lineOf("l1")).getByRole("radio", { name: "Ja" }));
    expect(screen.getByText("Eerst je voorwaarden")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Antwoord versturen" }));
    expect(screen.getByText("Vul eerst je voorwaarden in. Zonder voorwaarden kun je geen ja versturen.")).toBeTruthy();
    expect(calls.find((c) => c.name === "respond-to-inquiry")).toBeUndefined();

    await user.click(screen.getByRole("button", { name: "Voorwaarden opslaan" }));
    expect(screen.getByText("Geef deze set een naam.")).toBeTruthy();
  });

  it("de voorwaarden aanpassen geldt alleen voor deze uitvraag, en gaan zo mee", async () => {
    const calls = functions(() => ({ ok: true, data: { validUntil: "2099-03-14" } }));
    const { user } = open("/mijn-uitvragen/inq1", { rpc: { my_inquiry: ask([shift("l1")]) } });
    await screen.findByRole("heading", { name: "Podium Noord vraagt of je kunt" });
    await user.click(within(lineOf("l1")).getByRole("radio", { name: "Ja" }));
    await user.click(screen.getByRole("button", { name: "Aanpassen voor deze uitvraag" }));
    expect(screen.getByText("Wat je hier wijzigt, geldt alleen voor deze uitvraag. Mijn voorwaarden blijft zoals het is.")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Deze voorwaarden gebruiken" }));
    expect(screen.getByText("Aangepast voor deze uitvraag")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Terug naar Rigging" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Antwoord versturen" }));
    await screen.findByText(/Je antwoord is verstuurd/);
    expect(calls.filter((c) => c.name === "save_own_terms")).toHaveLength(0);
  });

  it("met een vaste afspraak voor de rol geldt die, of hij kiest andere voorwaarden voor deze uitvraag", async () => {
    const calls = functions(() => ({ ok: true, data: { validUntil: "2099-03-14" } }));
    const agreement = { id: "sa1", name: "Podiumbouw", from: "2099-01-01", terms: { rate_cents: 3800, rate_unit: "hour" } };
    const { user } = open("/mijn-uitvragen/inq1", { rpc: { my_inquiry: ask([shift("l1", { agreements: [agreement] })]) } });
    await screen.findByRole("heading", { name: "Podium Noord vraagt of je kunt" });
    await user.click(within(lineOf("l1")).getByRole("radio", { name: "Ja" }));
    expect(screen.getByText("Volgens jullie vaste afspraak Podiumbouw")).toBeTruthy();
    expect(screen.getByRole("radio", { name: "De vaste afspraak" })).toHaveProperty("checked", true);

    await user.click(screen.getByRole("radio", { name: "Andere voorwaarden voor deze uitvraag" }));
    expect(screen.getByText(/Deze voorwaarden gelden alleen voor deze uitvraag. Podium Noord ziet dat ze anders zijn/)).toBeTruthy();
    expect(screen.getByText("Uit Mijn voorwaarden: Rigging")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Antwoord versturen" }));
    await screen.findByText(/Je antwoord is verstuurd/);
    const sent = calls.find((c) => c.name === "respond-to-inquiry")!;
    const [line] = sent.body.answers as Array<Record<string, unknown>>;
    expect(line!.agreementId).toBeUndefined();
    expect((line!.terms as Record<string, unknown>).rate_cents).toBe(4500);
  });

  it("met een vaste afspraak en zonder andere keuze gaat de afspraak mee", async () => {
    const calls = functions(() => ({ ok: true, data: { validUntil: "2099-03-14" } }));
    const agreement = { id: "sa1", name: "Podiumbouw", from: "2099-01-01", terms: { rate_cents: 3800, rate_unit: "hour" } };
    const { user } = open("/mijn-uitvragen/inq1", { rpc: { my_inquiry: ask([shift("l1", { agreements: [agreement] })]) } });
    await screen.findByRole("heading", { name: "Podium Noord vraagt of je kunt" });
    await user.click(within(lineOf("l1")).getByRole("radio", { name: "Ja" }));
    await user.click(screen.getByRole("button", { name: "Antwoord versturen" }));
    await screen.findByText(/Je antwoord is verstuurd/);
    const [line] = calls.find((c) => c.name === "respond-to-inquiry")!.body.answers as Array<Record<string, unknown>>;
    expect(line).toMatchObject({ itemId: "l1", answer: "yes", agreementId: "sa1" });
    expect(line!.terms).toBeUndefined();
  });

  it("een ja die staat: wacht op het bedrijf, tot en met wanneer hij vasthoudt, en aanpassen kan", async () => {
    functions(() => ({ ok: true, data: { validUntil: "2099-03-14" } }));
    const { user } = open("/mijn-uitvragen/inq1", {
      rpc: {
        my_inquiry: ask([
          shift("l1", { response: response("l1", { proposedTerms: toRow(priced) }) }),
          shift("l2", { response: response("l2", { outcome: "assigned", bookingId: "b1" }) }),
        ]),
      },
    });
    await screen.findByRole("heading", { name: "Podium Noord vraagt of je kunt" });
    expect(within(lineOf("l1")).getByText("Wacht op Podium Noord")).toBeTruthy();
    expect(within(lineOf("l1")).getByText("Je houdt deze shift vast tot en met 14-03-2099.")).toBeTruthy();
    expect(within(lineOf("l2")).getByText("Akkoord. De klus staat in je agenda.")).toBeTruthy();
    expect(within(lineOf("l2")).queryByRole("button", { name: "Antwoord aanpassen" })).toBeNull();
    expect(screen.getByText(/Podium Noord gaf akkoord op 1 shift/)).toBeTruthy();
    expect(screen.getByText(/Deze voorwaarden gelden nu voor de klus/)).toBeTruthy();
    await user.click(within(lineOf("l1")).getByRole("button", { name: "Antwoord aanpassen" }));
    expect(within(lineOf("l1")).getByRole("radio", { name: "Ja" })).toHaveAttribute("aria-checked", "true");
  });

  it("voorlopig op een plek: hij ziet het zonder melding, kan niet aanpassen (3.197)", async () => {
    open("/mijn-uitvragen/inq1", {
      rpc: { my_inquiry: ask([shift("l1", { response: response("l1", { outcome: "assigned", placed: true, bookingId: "b1" }) })]) },
    });
    await screen.findByRole("heading", { name: "Podium Noord vraagt of je kunt" });
    expect(within(lineOf("l1")).getByText("Voorlopig ingepland bij Podium Noord. Je krijgt bericht als het vast is.")).toBeTruthy();
    expect(within(lineOf("l1")).queryByText("Akkoord. De klus staat in je agenda.")).toBeNull();
    expect(within(lineOf("l1")).queryByRole("button", { name: "Antwoord aanpassen" })).toBeNull();
  });
  it("na een gewijzigde shift is zijn ja vervallen en staat de regel weer open; een ja die op zijn datum verviel niet", async () => {
    functions(() => ({ ok: true, data: { validUntil: "2099-03-14" } }));
    open("/mijn-uitvragen/inq1", {
      rpc: {
        my_inquiry: ask([
          shift("l1", { response: response("l1", { outcome: "lapsed", decidedAt: "2099-03-01T10:00:00Z", shiftChanged: true }) }),
          shift("l2", { response: response("l2", { outcome: "lapsed", decidedAt: "2099-03-15T05:00:00Z", shiftChanged: false }) }),
          shift("l3", { response: response("l3", { answer: "no", outcome: "lapsed", decidedAt: "2099-03-02T10:00:00Z", askedAgain: true }) }),
        ]),
      },
    });
    await screen.findByRole("heading", { name: "Podium Noord vraagt of je kunt" });
    expect(within(lineOf("l1")).getByText(/heeft deze shift gewijzigd. Je antwoord is vervallen/)).toBeTruthy();
    expect(within(lineOf("l1")).getAllByRole("radio")).toHaveLength(3);
    expect(within(lineOf("l2")).getByText("Vervallen op 14-03-2099. Deze shift is weer vrij.")).toBeTruthy();
    expect(within(lineOf("l2")).queryAllByRole("radio")).toHaveLength(0);
    expect(screen.getByText("Podium Noord heeft 1 shift gewijzigd. Antwoord opnieuw op die shift.")).toBeTruthy();
    // Opnieuw gevraagd (0132): he answers again, with its own words.
    expect(within(lineOf("l3")).getByText(/vraagt je opnieuw voor deze shift/)).toBeTruthy();
    expect(within(lineOf("l3")).getAllByRole("radio")).toHaveLength(3);
    expect(screen.getByText("Podium Noord vraagt je opnieuw voor 1 shift. Antwoord opnieuw op die shift.")).toBeTruthy();
  });
});

describe("D4 met de link", () => {
  it("kiezen kan zonder in te loggen, en wat hij koos staat er weer na het inloggen", async () => {
    functions(() => ({ ok: true, data: { state: "open", status: "ok", email: "sven@rigging.nl", inquiryId: null, inquiry: ask() } }));
    const { user } = open(`/uitvraag/${TOKEN}`, { user: null });
    expect(await screen.findByRole("heading", { name: "Podium Noord vraagt of je kunt" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Antwoord versturen" })).toBeNull();
    await user.click(within(lineOf("l2")).getByRole("radio", { name: "Nee" }));
    await user.click(screen.getByRole("button", { name: "Log in om te antwoorden" }));
    expect(await screen.findByText("inloggen")).toBeTruthy();
    document.body.innerHTML = "";

    functions(() => ({ ok: true, data: { validUntil: null } }));
    open("/mijn-uitvragen/inq1", { rpc: { my_inquiry: ask() } });
    await screen.findByRole("heading", { name: "Podium Noord vraagt of je kunt" });
    expect(within(lineOf("l2")).getByRole("radio", { name: "Nee" })).toHaveAttribute("aria-checked", "true");
  });

  it("in E via de link: de kop, een kaart met de shifts, de balk, de titel in de tab, en niet hoeveel er nodig zijn of wie het nog kreeg (O.35)", async () => {
    // Even if the reply carried them, the page shows neither how many are needed nor who else was asked.
    const inquiry = { ...ask(), needed: 4, recipients: ["Ruben Visser", "Daan de Wit"] } as ReturnType<typeof ask>;
    functions(() => ({ ok: true, data: { state: "open", status: "ok", email: "sven@rigging.nl", inquiryId: null, inquiry } }));
    open(`/uitvraag/${TOKEN}`, { user: null });
    await screen.findByRole("heading", { name: "Podium Noord vraagt of je kunt" });
    expect(document.title).toBe("Podium Noord vraagt of je kunt | Kordis");
    expect(document.querySelector("[data-ask-head] [data-avatar], [data-ask-head] span")).not.toBeNull();
    expect(document.querySelector("[data-link-card]")).toBeNull();
    expect(document.querySelector("main")!.className).toContain("max-w-[640px]");
    expect(document.querySelectorAll("[data-ask-shifts]")).toHaveLength(1);
    const bar = document.querySelector("[data-ask-answer] [data-sticky-action]")!;
    expect(bar.querySelector("[data-sticky-summary]")!.textContent).toContain("0 van 3 shifts beantwoord");
    expect(within(bar as HTMLElement).getByRole("button", { name: "Log in om te antwoorden" })).toBeTruthy();
    const page = document.body.textContent!;
    expect(page).not.toContain("Ruben Visser");
    expect(page).not.toContain("Daan de Wit");
    expect(page).not.toMatch(/\b4 (nodig|plekken|mensen)/);
  });
});

describe("de regels en de lijst", () => {
  it("andere tijden: begin en eind nodig, niet gelijk, en niet de gevraagde tijden", () => {
    const item = shift("l1") as Parameters<typeof lineError>[0];
    expect(lineError(item, { choice: "times", start: "", end: "14:00" })).toBe("times");
    expect(lineError(item, { choice: "times", start: "10:00", end: "10:00" })).toBe("end");
    expect(lineError(item, { choice: "times", start: "08:00", end: "16:00" })).toBe("same");
    expect(lineError(item, { choice: "times", start: "22:00", end: "02:00" })).toBeNull();
  });

  const row = (extra: Partial<MyInquiryRow>): MyInquiryRow => ({
    id: "inq1",
    title: null,
    state: "sent",
    orgName: "Podium Noord",
    sentAt: "2099-02-27T10:00:00Z",
    feedbackBy: "2099-03-05",
    lines: 3,
    projects: 1,
    from: "2099-06-11",
    to: "2099-06-12",
    answered: 0,
    assigned: 0,
    notThisTime: 0,
    open: 0,
    holdUntil: null,
    projectId: "p1",
    projectName: "Festival Noord",
    place: "Groningen",
    yes: 0,
    no: 0,
    lapsed: 0,
    changed: 0,
    ...extra,
  });

  it("F7: open, beantwoord en afgerond met de stand per uitvraag", () => {
    expect([askStand(row({})), askTab(row({}))]).toEqual(["waiting", "open"]);
    expect(askStand(row({ answered: 1 }))).toBe("partly");
    expect([askStand(row({ answered: 3, changed: 1 })), askTab(row({ answered: 3, changed: 1 }))]).toEqual(["again", "open"]);
    expect([askStand(row({ answered: 3, yes: 2, no: 1 })), askTab(row({ answered: 3, yes: 2, no: 1 }))]).toEqual(["waitingOrg", "answered"]);
    expect([askStand(row({ answered: 3, assigned: 2, no: 1 })), askTab(row({ answered: 3, assigned: 2, no: 1 }))]).toEqual(["approved", "done"]);
    expect(askStand(row({ answered: 3, lapsed: 3 }))).toBe("lapsed");
    expect([askStand(row({ answered: 3, placed: 1, no: 2 })), askTab(row({ answered: 3, placed: 1, no: 2 }))]).toEqual(["placed", "answered"]);
    expect([askStand(row({ state: "closed" })), askTab(row({ state: "closed" }))]).toEqual(["closed", "done"]);
  });

  it("F7 toont een uitvraag van een project met het project, de shifts en de stand", async () => {
    open("/mijn-uitvragen", { rpc: { my_inquiries: [row({ answered: 3, yes: 2, no: 1, holdUntil: "2099-03-14" })] } });
    await user_wait();
    expect(screen.getByText("Festival Noord, Groningen")).toBeTruthy();
    expect(screen.getByText(/3 shifts, 11-06-2099 tot en met 12-06-2099/)).toBeTruthy();
    expect(screen.getByText(/Wacht op Podium Noord/)).toBeTruthy();
    expect(screen.getByText(/Je houdt je shifts vast tot en met 14-03-2099/)).toBeTruthy();
  });
});

async function user_wait() {
  await screen.findByText("Podium Noord");
}
