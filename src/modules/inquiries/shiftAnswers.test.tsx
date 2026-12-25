// The inquiry per shift or per day at the zzp'er (P.11, D4 10): D4 with the link and F8 in the app, with a
// pretend Supabase and pretend functions. That the database takes one agreement per project and no Kan ik deels
// on a shift, is checked there (N436, N439, N572, N573).
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import AppLayout from "~/app/AppLayout";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import InquiryLinkPage from "~/modules/inquiries/pages/InquiryLinkPage";
import MyInquiryPage from "~/modules/inquiries/pages/MyInquiryPage";
import { fakeSupabase, membership } from "~/test/fakeSupabase";

const TOKEN = "token-voor-sven-0123456789abcdef";
const rigging = { id: "sa1", name: "Rigging 2099", from: "2099-01-01" };
const licht = { id: "sa2", name: "Licht 2099", from: "2099-01-01" };

// In June Dutch time is UTC+2: 08:00 is 06:00Z.
const line = (id: string, extra: Record<string, unknown> = {}) => ({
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
  shiftName: "opbouw",
  startsAt: "2099-06-11T06:00:00Z",
  endsAt: "2099-06-11T14:00:00Z",
  agreements: [rigging],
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

const lines = () => [
  line("l1"),
  line("l2", { shiftName: "show", startsAt: "2099-06-11T10:00:00Z", endsAt: "2099-06-11T18:00:00Z" }),
  line("l3", { startsOn: "2099-06-12", endsOn: "2099-06-12", shiftName: "nacht", startsAt: "2099-06-12T20:00:00Z", endsAt: "2099-06-13T00:00:00Z" }),
  line("l4", { startsOn: "2099-06-13", endsOn: "2099-06-13", shiftId: null, shiftName: null, startsAt: null, endsAt: null }),
];

const mine = (items: Array<Record<string, unknown>> = lines(), extra: Record<string, unknown> = {}) => ({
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
  perShift: true,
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

function open(path: string, { rpc = {} as Record<string, unknown>, user = { id: "u1", email: "sven@rigging.nl" } as { id: string; email: string } | null } = {}) {
  const fake = fakeSupabase({
    user,
    tables: {
      org_members: [membership("a", "Sven Rigging", "sole_trader", "owner")],
      organizations: [{ id: "a", free_dossiers_used: 0 }],
      org_entitlements: [{ org_id: "a", module_key: "core", is_active: true, source: "pilot", valid_until: "2099-12-31" }],
    },
    rpc: { admin_step: "none", ...rpc },
  });
  const router = createMemoryRouter(
    [
      { path: "/uitvraag/:token", Component: InquiryLinkPage },
      { path: "/inloggen", Component: () => <p>inloggen</p> },
      { Component: AppLayout, children: [{ path: "/mijn-uitvragen/:id", Component: MyInquiryPage }] },
    ],
    { initialEntries: [path] },
  );
  render(<RouterProvider router={router} />);
  return { ...fake, router, user: userEvent.setup() };
}

const lineOf = (id: string) => document.querySelector<HTMLElement>(`[data-line="${id}"]`)!;
const projectOf = (id: string) => document.querySelector<HTMLElement>(`[data-project="${id}"]`)!;

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  resetSessionForTest();
  setSupabaseForTest(undefined);
  document.body.innerHTML = "";
  localStorage.clear();
  sessionStorage.clear();
});

describe("D4 per shift met de link", () => {
  it("zonder in te loggen: per project de regels per dag, zonder antwoorden en zonder hoeveel er nodig zijn", async () => {
    functions(() => ({ ok: true, data: { state: "open", status: "ok", email: "sven@rigging.nl", inquiryId: null, inquiry: mine() } }));
    const { user } = open(`/uitvraag/${TOKEN}`, { user: null });
    expect(await screen.findByRole("heading", { name: "Podium Noord vraagt wat je kan" })).toBeTruthy();
    expect(screen.getByText(/Zeg per shift of per dag of je kan/)).toBeTruthy();
    expect(screen.getByText("Festival Noord")).toBeTruthy();
    expect(screen.getByText("4 shifts, 0 beantwoord")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "donderdag 11-06-2099" })).toBeTruthy();
    expect(within(lineOf("l1")).getByText("opbouw, 08:00 tot 16:00")).toBeTruthy();
    expect(within(lineOf("l3")).getByText("nacht, 22:00 tot 02:00 de volgende dag")).toBeTruthy();
    expect(within(lineOf("l4")).getByText("Deze dag")).toBeTruthy();
    expect(screen.queryByRole("radio")).toBeNull();
    expect(screen.queryByText("Kan ik deels")).toBeNull();
    expect(screen.queryByText(/nodig/)).toBeNull();
    await user.click(screen.getByRole("button", { name: "Log in om te antwoorden" }));
    expect(await screen.findByText("inloggen")).toBeTruthy();
  });
});

describe("F8 per shift in de app", () => {
  it("per regel Kan ik of Kan ik niet, en de afspraak en de opmerking een keer per project op elke regel", async () => {
    const calls = functions(() => ({ ok: true, data: { validUntil: "2099-12-30" } }));
    const { user } = open("/mijn-uitvragen/inq1", { rpc: { my_inquiry: mine() } });
    await screen.findByText("4 shifts, 0 beantwoord");
    expect(within(lineOf("l1")).getAllByRole("radio").map((r) => r.closest("label")!.textContent)).toEqual(["Kan ik", "Kan ik niet"]);
    expect(screen.queryByText("Kan ik deels")).toBeNull();
    expect(screen.getAllByText("Volgens jullie vaste afspraak Rigging 2099")).toHaveLength(1);

    await user.click(screen.getByRole("button", { name: "Kan ik alles" }));
    expect(screen.getByText("Alle shifts van Festival Noord staan op Kan ik. Pas aan wat niet klopt.")).toBeTruthy();
    expect(screen.getByText("4 shifts, 4 beantwoord")).toBeTruthy();
    await user.click(within(lineOf("l3")).getByRole("radio", { name: "Kan ik niet" }));
    await user.type(within(projectOf("p1")).getByRole("textbox", { name: /Opmerking/ }), "Na 22:00 lukt niet");
    await user.click(screen.getByRole("button", { name: "Antwoord versturen" }));
    await screen.findByText(/Je antwoord is verstuurd/);
    const sent = calls.find((c) => c.name === "respond-to-inquiry")!;
    expect(sent.body).toEqual({
      inquiryId: "inq1",
      answers: [
        { itemId: "l1", answer: "yes", note: "Na 22:00 lukt niet", agreementId: "sa1" },
        { itemId: "l2", answer: "yes", note: "Na 22:00 lukt niet", agreementId: "sa1" },
        { itemId: "l3", answer: "no", note: "Na 22:00 lukt niet" },
        { itemId: "l4", answer: "yes", note: "Na 22:00 lukt niet", agreementId: "sa1" },
      ],
    });
  });

  it("twee afspraken: hij kiest er een voor het hele project, anders gaat er niets", async () => {
    const calls = functions(() => ({ ok: true, data: { validUntil: "2099-12-30" } }));
    const both = [rigging, licht];
    const { user } = open("/mijn-uitvragen/inq1", { rpc: { my_inquiry: mine([line("l1", { agreements: both }), line("l2", { agreements: both, startsOn: "2099-06-12", endsOn: "2099-06-12", startsAt: "2099-06-12T06:00:00Z", endsAt: "2099-06-12T14:00:00Z" })]) } });
    await screen.findByText("2 shifts, 0 beantwoord");
    await user.click(within(lineOf("l1")).getByRole("radio", { name: "Kan ik" }));
    await user.click(screen.getByRole("button", { name: "Antwoord versturen" }));
    expect(await screen.findByText("Kies welke afspraak geldt.")).toBeTruthy();
    expect(calls.some((c) => c.name === "respond-to-inquiry")).toBe(false);
    await user.selectOptions(screen.getByRole("combobox", { name: "Welke afspraak geldt?" }), "Licht 2099");
    await user.click(within(lineOf("l2")).getByRole("radio", { name: "Kan ik" }));
    expect(screen.getAllByRole("combobox", { name: "Welke afspraak geldt?" })).toHaveLength(1);
    await user.click(screen.getByRole("button", { name: "Antwoord versturen" }));
    await screen.findByText(/Je antwoord is verstuurd/);
    const sent = calls.find((c) => c.name === "respond-to-inquiry")!;
    expect(sent.body.answers).toEqual([
      { itemId: "l1", answer: "yes", agreementId: "sa2" },
      { itemId: "l2", answer: "yes", agreementId: "sa2" },
    ]);
  });

  it("wat botst staat per shift, ook de eigen agenda, en twee keer ja op dezelfde tijd mag", async () => {
    functions(() => ({ ok: true, data: { validUntil: "2099-12-30" } }));
    const { user } = open("/mijn-uitvragen/inq1", {
      rpc: {
        my_inquiry: mine([
          line("l1", { agenda: { jobs: ["Licht BV"], block: false, holds: [], own: null } }),
          line("l2", { shiftName: "show", startsAt: "2099-06-11T10:00:00Z", endsAt: "2099-06-11T18:00:00Z", agenda: { jobs: [], block: false, holds: [], own: "Werk" } }),
          line("l3", { startsOn: "2099-06-12", endsOn: "2099-06-12", startsAt: "2099-06-12T06:00:00Z", endsAt: "2099-06-12T14:00:00Z", agenda: { jobs: [], block: false, holds: [], own: null } }),
        ]),
      },
    });
    await screen.findByText("3 shifts, 0 beantwoord");
    expect(within(lineOf("l1")).getByText("Botst met je klus bij Licht BV")).toBeTruthy();
    expect(within(lineOf("l2")).getByText("Botst met een afspraak in Werk")).toBeTruthy();
    expect(within(lineOf("l3")).queryByText(/Botst/)).toBeNull();
    expect(screen.getByText("Alleen jij ziet dit. Het gaat niet mee met je antwoord.")).toBeTruthy();
    await user.click(within(lineOf("l1")).getByRole("radio", { name: "Kan ik" }));
    await user.click(within(lineOf("l3")).getByRole("radio", { name: "Kan ik" }));
    expect(screen.queryByText(/twee shifts die tegelijk zijn/)).toBeNull();
    await user.click(within(lineOf("l2")).getByRole("radio", { name: "Kan ik" }));
    expect(within(lineOf("l1")).getByText(/Je zegt ja op twee shifts die tegelijk zijn/)).toBeTruthy();
    expect(within(lineOf("l2")).getByText(/Je zegt ja op twee shifts die tegelijk zijn/)).toBeTruthy();
    expect(within(lineOf("l3")).queryByText(/tegelijk/)).toBeNull();
  });

  it("toegewezen op een deel: de weg naar de klus, de rest Dit keer niet, en niets meer te kiezen", async () => {
    open("/mijn-uitvragen/inq1", {
      rpc: {
        my_inquiry: mine([
          line("l1", { response: response("l1", { outcome: "assigned", bookingId: "b9", bookingState: "accepted" }) }),
          line("l2", { shiftName: "show", startsAt: "2099-06-11T10:00:00Z", endsAt: "2099-06-11T18:00:00Z", response: response("l2", { outcome: "assigned", bookingId: "b9" }) }),
          line("l3", { startsOn: "2099-06-12", endsOn: "2099-06-12", startsAt: "2099-06-12T06:00:00Z", endsAt: "2099-06-12T14:00:00Z", response: response("l3", { outcome: "not_this_time" }) }),
        ]),
      },
    });
    expect(await screen.findByText("Toegewezen op 2 shifts. Bekijk de klus.")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Bekijk de klus" }).getAttribute("href")).toBe("/klussen/b9");
    expect(within(lineOf("l3")).getByText("Dit keer niet")).toBeTruthy();
    expect(within(lineOf("l1")).getByText("Toegewezen")).toBeTruthy();
    expect(screen.queryByRole("radio")).toBeNull();
    expect(screen.queryByRole("button", { name: "Kan ik alles" })).toBeNull();
    expect(screen.queryByRole("button", { name: /Antwoord/ })).toBeNull();
  });

  it("aanpassen per regel: wat niet beslist is, kan nog, en het eerdere antwoord staat er", async () => {
    const calls = functions(() => ({ ok: true, data: { validUntil: "2099-12-30" } }));
    const { user } = open("/mijn-uitvragen/inq1", {
      rpc: {
        my_inquiry: mine([
          line("l1", { response: response("l1", { outcome: "assigned", bookingId: "b9" }) }),
          line("l2", { startsOn: "2099-06-12", endsOn: "2099-06-12", startsAt: "2099-06-12T06:00:00Z", endsAt: "2099-06-12T14:00:00Z", response: response("l2", { note: "Liever vroeg" }) }),
        ]),
      },
    });
    await screen.findByText("Toegewezen op 1 shift. Bekijk de klus.");
    expect(within(lineOf("l1")).queryByRole("radio")).toBeNull();
    expect((within(lineOf("l2")).getByRole("radio", { name: "Kan ik" }) as HTMLInputElement).checked).toBe(true);
    expect((within(projectOf("p1")).getByRole("textbox", { name: /Opmerking/ }) as HTMLTextAreaElement).value).toBe("Liever vroeg");
    await user.click(within(lineOf("l2")).getByRole("radio", { name: "Kan ik niet" }));
    await user.click(screen.getByRole("button", { name: "Antwoord aanpassen" }));
    await waitFor(() => expect(calls.some((c) => c.name === "respond-to-inquiry")).toBe(true));
    expect(calls.find((c) => c.name === "respond-to-inquiry")!.body.answers).toEqual([{ itemId: "l2", answer: "no", note: "Liever vroeg" }]);
  });

  it("een uitvraag zonder shifts houdt de lijst met Kan ik deels", async () => {
    open("/mijn-uitvragen/inq1", {
      rpc: { my_inquiry: mine([line("l1", { shiftId: null, shiftName: null, startsAt: null, endsAt: null, endsOn: "2099-06-13" })], { perShift: false }) },
    });
    expect(await screen.findByRole("radio", { name: "Kan ik deels" })).toBeTruthy();
    expect(document.querySelector("[data-answer-list=\"shifts\"]")).toBeNull();
  });
});
