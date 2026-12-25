// The inquiry at both sides (step 2.14, ARCHITECTUUR 3.76): E13, E14 and E15 at the company, F7, F8 and D4 at
// the zzp'er, with a pretend Supabase and pretend functions. That a held day is busy for another company and
// not for the one that asks, is checked in the database (N175).
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import AppLayout from "~/app/AppLayout";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import {
  checkDraft,
  checkReplies,
  type DraftContext,
  type MyInquiry,
  reachedPeople,
  replyFrom,
  sameShift,
  untickedAtStart,
  workerStand,
  workerTab,
  type MyInquiryRow,
} from "~/modules/inquiries/inquiries";
import InquiriesPage from "~/modules/inquiries/pages/InquiriesPage";
import InquiryEditPage from "~/modules/inquiries/pages/InquiryEditPage";
import InquiryLinkPage from "~/modules/inquiries/pages/InquiryLinkPage";
import InquiryPage from "~/modules/inquiries/pages/InquiryPage";
import MyInquiriesPage from "~/modules/inquiries/pages/MyInquiriesPage";
import MyInquiryPage from "~/modules/inquiries/pages/MyInquiryPage";
import { fakeSupabase, membership } from "~/test/fakeSupabase";

const TOKEN = "token-voor-sven-0123456789abcdef";
const now = new Date("2099-03-01T10:00:00Z");

const item = (extra: Record<string, unknown> = {}) => ({
  id: "it1",
  projectId: "p1",
  projectName: "Festival Noord",
  roleId: "r1",
  roleName: "Rigger",
  startsOn: "2099-06-11",
  endsOn: "2099-06-13",
  places: 2,
  countryCode: "NL",
  place: "Stadspark, Groningen",
  projectStartsOn: "2099-06-11",
  ...extra,
});

const response = (extra: Record<string, unknown> = {}) => ({
  id: "resp1",
  itemId: "it1",
  recipientId: "rc1",
  answer: "yes",
  days: null,
  note: null,
  respondedAt: "2099-02-28T10:00:00Z",
  changedAt: null,
  validUntil: "2099-12-31",
  outcome: null,
  decidedAt: null,
  agreementId: "sa1",
  agreementName: "Rigging 2099",
  proposedTerms: null,
  termsNote: null,
  bookingId: null,
  bookingState: null,
  ...extra,
});

const mine = (extra: Record<string, unknown> = {}, items: Array<Record<string, unknown>> = [{ ...item(), agreements: [{ id: "sa1", name: "Rigging 2099", from: "2099-01-01" }], response: null }]) => ({
  id: "inq1",
  title: "Zomer",
  message: null,
  state: "sent",
  sentAt: "2099-02-27T10:00:00Z",
  closedAt: null,
  feedbackBy: "2099-12-30",
  orgName: "Podium Noord",
  senderName: "Petra Jansen",
  holdDays: 14,
  holdUntil: "2099-12-30",
  items,
  ...extra,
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
  } = {},
) {
  const fake = fakeSupabase({
    user,
    tables: {
      org_members: [membership("a", kind === "company" ? "Podium Noord" : "Sven Rigging", kind, kind === "company" ? "planner" : "owner")],
      organizations: [{ id: "a", free_dossiers_used: 0 }],
      org_entitlements: [{ org_id: "a", module_key: "core", is_active: true, source: "pilot", valid_until: "2099-12-31" }],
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
          { path: "/uitvragen", Component: InquiriesPage },
          { path: "/uitvragen/nieuw", Component: InquiryEditPage },
          { path: "/uitvragen/:id/bewerken", Component: InquiryEditPage },
          { path: "/uitvragen/:id", Component: InquiryPage },
          { path: "/mijn-uitvragen", Component: MyInquiriesPage },
          { path: "/mijn-uitvragen/:id", Component: MyInquiryPage },
          { path: "/projecten/:id/inhuren", Component: () => <p>inhuren</p> },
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

describe("de regels zonder scherm", () => {
  const row = (extra: Partial<MyInquiryRow>): MyInquiryRow => ({
    id: "i", title: null, state: "sent", orgName: "Podium Noord", sentAt: "", feedbackBy: "2099-03-05", lines: 3, projects: 2,
    from: null, to: null, answered: 0, assigned: 0, notThisTime: 0, open: 3, holdUntil: null, ...extra,
  });

  it("de stand en de tab van een uitvraag bij de zzp'er", () => {
    expect([workerStand(row({})), workerTab(row({}))]).toEqual(["waiting", "open"]);
    expect([workerStand(row({ answered: 1 })), workerTab(row({ answered: 1 }))]).toEqual(["partly", "open"]);
    expect([workerStand(row({ answered: 3 })), workerTab(row({ answered: 3 }))]).toEqual(["waitingOrg", "answered"]);
    expect(workerStand(row({ answered: 3, assigned: 1, open: 0 }))).toBe("assigned");
    expect(workerStand(row({ answered: 3, notThisTime: 3, open: 0 }))).toBe("notThisTime");
    expect([workerStand(row({ state: "closed" })), workerTab(row({ state: "closed" }))]).toEqual(["closed", "done"]);
  });

  it("wie al op een project staat, krijgt die regel niet; zonder titel, regel of persoon gaat niets weg", () => {
    const context: DraftContext = {
      feedbackDays: 5,
      projects: [{ id: "p1", name: "Festival Noord", startsOn: "2099-06-11", endsOn: "2099-06-13", roles: [{ id: "r1", name: "Rigger", startsOn: "2099-06-11", endsOn: "2099-06-13", needed: 2, hired: 0, countryCode: "NL" }] }],
      people: [
        { connectionId: "c1", profileId: "z1", name: "Sven", orgName: null, hasAgreement: true, groups: [], projects: [] },
        { connectionId: "c2", profileId: "z2", name: "Anna", orgName: null, hasAgreement: false, groups: [], projects: ["p1"] },
      ],
      groups: [],
    };
    const form = { title: "", message: "", feedbackBy: "2099-03-06", lines: [{ key: "l", projectId: "p1", roleId: "r1", startsOn: "2099-06-11", endsOn: "2099-06-14", places: 1 }], connections: ["c2"] };
    expect(checkDraft(form, context, now)).toEqual(["title", "items", "who"]);
    const good = { ...form, title: "Zomer", lines: [{ ...form.lines[0]!, endsOn: "2099-06-13" }], connections: ["c1", "c2"] };
    expect(checkDraft(good, context, now)).toEqual([]);
    expect(reachedPeople(good, context).map((p) => p.name)).toEqual(["Sven"]);
  });

  it("deels vraagt dagen, en bij meer afspraken een keuze; een lege regel is nog geen antwoord", () => {
    const inquiry = mine({}, [
      { ...item(), agreements: [{ id: "a1", name: "A", from: "" }, { id: "a2", name: "B", from: "" }], response: null },
      { ...item({ id: "it2" }), agreements: [], response: null },
    ]) as unknown as MyInquiry;
    const [a, b] = inquiry.items.map(replyFrom) as [ReturnType<typeof replyFrom>, ReturnType<typeof replyFrom>];
    expect(checkReplies(inquiry, [a, b]).size).toBe(0);
    const errors = checkReplies(inquiry, [{ ...a, answer: "yes" }, { ...b, answer: "partly" }]);
    expect([errors.get("it1"), errors.get("it2")]).toEqual(["agreement", "days"]);
  });

  it("een plek per shift: van twee rollen op een shift staat alleen de eerste aangevinkt", () => {
    const lines = [{ id: "l1", shiftId: "s1" }, { id: "l2", shiftId: "s1" }, { id: "l3", shiftId: "s2" }, { id: "l4", shiftId: null }];
    const answers = [{ id: "a1", itemId: "l1" }, { id: "a2", itemId: "l2" }, { id: "a3", itemId: "l3" }, { id: "a4", itemId: "l4" }];
    expect([...untickedAtStart(answers, lines)]).toEqual(["a2"]);
    expect(sameShift("a2", answers, lines)).toEqual(["a1"]);
    expect(sameShift("a3", answers, lines)).toEqual([]);
    expect(sameShift("a4", answers, lines)).toEqual([]);
  });
});

describe("D4 de uitvraag met de link", () => {
  it("zonder in te loggen: de lijst staat er, antwoorden vraagt het account", async () => {
    functions(() => ({ ok: true, data: { state: "open", status: "ok", email: "sven@rigging.nl", inquiryId: null, inquiry: mine() } }));
    const { user } = open(`/uitvraag/${TOKEN}`, { user: null });
    expect(await screen.findByRole("heading", { name: "Podium Noord vraagt wat je kan" })).toBeTruthy();
    expect(screen.getByText("Festival Noord")).toBeTruthy();
    expect(screen.getByText(/Een ja is je akkoord op de klus/)).toBeTruthy();
    expect(screen.queryByRole("radio", { name: "Kan ik" })).toBeNull();
    expect(screen.queryByText(/Botst met/)).toBeNull();
    await user.click(screen.getByRole("button", { name: "Log in om te antwoorden" }));
    expect(await screen.findByText("inloggen")).toBeTruthy();
  });

  it("ingelogd als de persoon voor wie hij is: door naar de uitvraag in de app", async () => {
    functions(() => ({ ok: true, data: { state: "open", status: "mine", email: "sven@rigging.nl", inquiryId: "inq1", inquiry: mine() } }));
    const { router } = open(`/uitvraag/${TOKEN}`, { rpc: { my_inquiry: mine() } });
    await waitFor(() => expect(router.state.location.pathname).toBe("/mijn-uitvragen/inq1"));
  });

  it("een ingetrokken link toont niets van de uitvraag", async () => {
    functions(() => ({ ok: true, data: { state: "revoked", inquiryId: null, orgName: "Podium Noord" } }));
    open(`/uitvraag/${TOKEN}`, { user: null });
    expect(await screen.findByText(/Podium Noord/)).toBeTruthy();
    expect(screen.queryByText("Festival Noord")).toBeNull();
  });
});

describe("F7 en F8 bij de zzp'er", () => {
  it("F7: wat op zijn antwoord wacht, met de knop Beantwoorden", async () => {
    open("/mijn-uitvragen", {
      rpc: {
        my_inquiries: [
          { id: "inq1", title: "Zomer", state: "sent", orgName: "Podium Noord", sentAt: "2099-02-27T10:00:00Z", feedbackBy: "2099-12-30", lines: 2, projects: 2, from: "2099-06-11", to: "2099-07-02", answered: 0, assigned: 0, notThisTime: 0, open: 0, holdUntil: null },
        ],
      },
    });
    expect(await screen.findByText("1 wachten op je antwoord")).toBeTruthy();
    expect(screen.getByText("Wacht op jouw antwoord")).toBeTruthy();
    expect(screen.getByText("Beantwoorden")).toBeTruthy();
  });

  it("F8: wat botst staat bij de regel, en het antwoord gaat met de dagen naar respond-to-inquiry", async () => {
    const calls = functions(() => ({ ok: true, data: { validUntil: "2099-03-15" } }));
    const { user } = open("/mijn-uitvragen/inq1", {
      rpc: { my_inquiry: mine({}, [{ ...item(), agreements: [{ id: "sa1", name: "Rigging 2099", from: "2099-01-01" }], response: null, agenda: { jobs: ["Licht BV"], block: false, holds: [] } }]) },
    });
    expect(await screen.findByText("Botst met je klus bij Licht BV")).toBeTruthy();
    expect(screen.getByText("Volgens jullie vaste afspraak Rigging 2099")).toBeTruthy();
    await user.click(screen.getByRole("radio", { name: "Kan ik deels" }));
    await user.click(screen.getByRole("button", { name: "Antwoord versturen" }));
    expect(await screen.findByText("Kies de dagen die je kan.")).toBeTruthy();
    await user.click(screen.getByRole("checkbox", { name: "12-06-2099" }));
    await user.click(screen.getByRole("button", { name: "Antwoord versturen" }));
    await screen.findByText(/Je antwoord is verstuurd/);
    const sent = calls.find((c) => c.name === "respond-to-inquiry")!;
    expect(sent.body).toEqual({ inquiryId: "inq1", answers: [{ itemId: "it1", answer: "partly", days: ["2099-06-12"], agreementId: "sa1" }] });
  });

  it("F8: toegewezen, met de weg naar de klus", async () => {
    open("/mijn-uitvragen/inq1", {
      rpc: { my_inquiry: mine({}, [{ ...item(), agreements: [], response: response({ outcome: "assigned", bookingId: "b9" }) }]) },
    });
    expect(await screen.findByText("Toegewezen. Bekijk de klus.")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Bekijk de klus" }).getAttribute("href")).toBe("/klussen/b9");
    expect(screen.queryByRole("button", { name: /Antwoord/ })).toBeNull();
  });
});

const detail = (responses: Array<Record<string, unknown>>, extra: Record<string, unknown> = {}) => ({
  id: "inq1",
  title: "Zomer",
  message: null,
  state: "sent",
  sentAt: "2099-02-27T10:00:00Z",
  closedAt: null,
  feedbackBy: "2099-12-30",
  createdBy: "Petra Jansen",
  items: [{ ...item(), assigned: 0 }],
  recipients: [
    { id: "rc1", connectionId: "c1", name: "Sven", orgName: "Sven Rigging", viewedAt: "2099-02-28T09:00:00Z", respondedAt: "2099-02-28T10:00:00Z", remindedAt: null, skipped: [], hasAgreement: true },
    { id: "rc2", connectionId: "c2", name: "Anna", orgName: null, viewedAt: null, respondedAt: null, remindedAt: null, skipped: [], hasAgreement: false },
  ],
  responses,
  ...extra,
});

describe("E13, E14 en E15 bij het bedrijf", () => {
  it("E13: een uitvraag waarvan de termijn voorbij is staat bovenaan", async () => {
    const base = { title: null, state: "sent", createdAt: "2099-01-01T10:00:00Z", sentAt: "2099-01-02T10:00:00Z", closedAt: null, lines: 1, people: 3, answered: 1, places: 2, assigned: 0, toAssign: 0, from: "2099-06-11", to: "2099-06-13" };
    open("/uitvragen", {
      kind: "company",
      rpc: { inquiry_overview: [{ ...base, id: "i1", title: "Later", feedbackBy: "2099-12-30" }, { ...base, id: "i2", title: "Voorbij", feedbackBy: "2000-01-01" }] },
    });
    expect(await screen.findByText("Voorbij")).toBeTruthy();
    const text = document.body.textContent!;
    expect(text.indexOf("Voorbij")).toBeLessThan(text.indexOf("Later"));
    expect(screen.getByText("De termijn is voorbij. De toezeggingen gelden niet meer.")).toBeTruthy();
  });

  it("E14: versturen bewaart eerst het concept en stuurt dan send-inquiry", async () => {
    const calls = functions(() => ({ ok: true, data: { inquiryId: "inq9", sent: 1, mailed: 1 } }));
    const { user, calls: rpcCalls, router } = open("/uitvragen/nieuw?project=p1&verbinding=c1", {
      kind: "company",
      rpc: {
        inquiry_draft_context: {
          feedbackDays: 5,
          projects: [{ id: "p1", name: "Festival Noord", startsOn: "2099-06-11", endsOn: "2099-06-13", roles: [{ id: "r1", name: "Rigger", startsOn: "2099-06-11", endsOn: "2099-06-13", needed: 2, hired: 0, countryCode: "NL" }] }],
          people: [{ connectionId: "c1", profileId: "z1", name: "Sven", orgName: null, hasAgreement: false, groups: [], projects: [] }],
          groups: [],
        },
        save_inquiry_draft: [{ code: "ok", field: null, inquiry_id: "inq9" }],
        inquiry_detail: detail([]),
      },
    });
    await user.click(await screen.findByRole("button", { name: "Uitvraag versturen" }));
    expect(await screen.findByText("Geef de uitvraag een titel.")).toBeTruthy();
    expect(screen.getByText(/Kies minstens een rol/)).toBeTruthy();
    expect(screen.getByText(/1 mensen hebben nog geen vaste afspraak/)).toBeTruthy();
    await user.click(screen.getByRole("checkbox", { name: /Rigger/ }));
    await user.type(screen.getByRole("textbox", { name: "Titel" }), "Zomer");
    await user.click(screen.getByRole("button", { name: "Uitvraag versturen" }));
    await waitFor(() => expect(router.state.location.pathname).toBe("/uitvragen/inq9"));
    const saved = rpcCalls.find((c) => c.name === "save_inquiry_draft")!.args as Record<string, unknown>;
    expect(saved).toMatchObject({ p_title: "Zomer", p_connections: ["c1"], p_items: [{ roleId: "r1", startsOn: "2099-06-11", endsOn: "2099-06-13", places: 2 }] });
    expect(calls.find((c) => c.name === "send-inquiry")!.body).toEqual({ inquiryId: "inq9" });
  });

  it("E14: met een rol gekozen krijgt elke persoon de strook van die dagen, zonder reden", async () => {
    const { user, calls } = open("/uitvragen/nieuw?project=p1&verbinding=c1", {
      kind: "company",
      rpc: {
        inquiry_draft_context: {
          feedbackDays: 5,
          projects: [{ id: "p1", name: "Festival Noord", startsOn: "2099-06-11", endsOn: "2099-06-13", roles: [{ id: "r1", name: "Rigger", startsOn: "2099-06-11", endsOn: "2099-06-13", needed: 2, hired: 0, countryCode: "NL" }] }],
          people: [{ connectionId: "c1", profileId: "z1", name: "Sven", orgName: null, hasAgreement: true, groups: [], projects: [] }],
          groups: [],
        },
        connection_availability: [
          { connection_id: "c1", day: "2099-06-10", is_available: true },
          { connection_id: "c1", day: "2099-06-11", is_available: true },
          { connection_id: "c1", day: "2099-06-12", is_available: false },
          { connection_id: "c1", day: "2099-06-13", is_available: true },
        ],
      },
    });
    await user.click(await screen.findByRole("checkbox", { name: /Rigger/ }));
    const person = document.querySelector("[data-person=c1]") as HTMLElement;
    await waitFor(() => expect(person.querySelectorAll("li[data-day]")).toHaveLength(3));
    expect(person.querySelector("li[data-day='2099-06-12']")!.getAttribute("aria-label")).toMatch(/Niet beschikbaar$/);
    expect(screen.getByText(/Beschikbaar betekent dat je iemand kunt vragen/)).toBeTruthy();
    expect(calls.find((c) => c.name === "connection_availability")!.args).toEqual({ p_connections: ["c1"], from_day: "2099-06-11", to_day: "2099-06-13" });
  });

  it("E15: met een voorstel heet de knop Akkoord en toewijzen; zonder afspraak gaat toewijzen naar het concept op E6", async () => {
    const calls = functions(() => ({ ok: true, data: { result: "draft", bookingIds: ["b7"], projectId: "p1" } }));
    const { user, router } = open("/uitvragen/inq1", {
      kind: "company",
      rpc: {
        inquiry_detail: detail([
          response({ proposedTerms: { rate_cents: 5000, rate_unit: "hour", travel_cost_kind: "none", lodging: "none", meal_breakfast: false, meal_lunch: false, meal_dinner: false }, agreementId: null, agreementName: null }),
          response({ id: "resp2", recipientId: "rc2", agreementId: null, agreementName: null, respondedAt: "2099-02-28T11:00:00Z" }),
        ]),
      },
    });
    const sven = (await screen.findByText("Sven")).closest("li")!;
    expect(within(sven).getByRole("button", { name: "Akkoord en toewijzen" })).toBeTruthy();
    const anna = screen.getByText("Anna").closest("li")!;
    expect(within(anna).getByText(/Er is geen vaste afspraak met Anna/)).toBeTruthy();
    await user.click(within(anna).getByRole("button", { name: "Toewijzen" }));
    await waitFor(() => expect(router.state.location.pathname).toBe("/projecten/p1/inhuren"));
    expect(router.state.location.search).toBe("?concept=b7");
    expect(calls[0]!.body).toEqual({ responseId: "resp2", action: "assign" });
  });

  it("E15: de volgorde is die van binnenkomst, en wie nog niet antwoordde staat erbij", async () => {
    functions(() => ({ ok: true, data: {} }));
    open("/uitvragen/inq1", { kind: "company", rpc: { inquiry_detail: detail([response()]) } });
    expect(await screen.findByText("De volgorde is die waarin de antwoorden binnenkwamen. Kordis stelt niemand voor. Jij kiest.")).toBeTruthy();
    expect(screen.getByText("Nog geen antwoord · Heeft de uitvraag nog niet geopend")).toBeTruthy();
    expect(screen.getByText("1 van 2 hebben geantwoord. 0 van 2 plekken zijn toegewezen.")).toBeTruthy();
  });
});
