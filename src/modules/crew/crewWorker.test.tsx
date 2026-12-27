// A zzp'er as a crewlid (J12, step P.13b, ARCHITECTUUR 3.109), inside the shell of the app with a pretend Supabase and
// pretend edge functions: Uitnodigen opens Persoon inhuren as a panel with only the question on leiding en toezicht,
// sending goes through create-sub-booking with the slots and the crewlid; Niet te leveren on his last shift asks to
// cancel his job first; Bekijk plek takes a withdrawn shift off his job; Bekijk beschikbaarheid opens J15 on the days.
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import AppLayout from "~/app/AppLayout";
import RequireCrewSupply from "~/app/guards/RequireCrewSupply";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import { type Candidate, declinedByWorker, detailFrom, lastOfJob, runningJobOf } from "~/modules/crew/crewRequests";
import CrewRequestHirePage from "~/modules/crew/pages/CrewRequestHirePage";
import CrewRequestPage from "~/modules/crew/pages/CrewRequestPage";
import { fakeSupabase, membership } from "~/test/fakeSupabase";

const slot = (over: Record<string, unknown>) => ({
  id: "s1", roleId: "cr1", state: "open", companyState: "requested", kind: null, crewMemberId: null, name: null, bookingId: null,
  bookingState: null, bookingStartsOn: null, bookingEndsOn: null, workerState: null, message: null, lastBookingId: null, lastName: null,
  lastReason: null, rateCents: 3500, rateUnit: "hour",
  hoursPerDay: null, missing: null, clash: null, wasStartsAt: null, wasEndsAt: null, ...over,
});

const shift = (id: string, day: string, slots: unknown[]) => ({
  id, day, name: "Opbouw", startsAt: `${day}T10:00:00+01:00`, endsAt: `${day}T19:00:00+01:00`, started: false, removed: false, slots,
});

const detail = (shifts: unknown[]) => ({
  id: "q1", clientOrgId: "c", clientName: "Podium Noord",
  project: { id: "p1", name: "Festival", city: "Zwolle", startsOn: "2099-01-05", endsOn: "2099-01-07" },
  sentByName: "Petra Podium", sentAt: "2098-12-20T10:00:00+01:00", word: "viewed", message: null, open: true,
  declinedAt: null, declinedByName: null, declineMessage: null, cancelledAt: null, cancelledByName: null, agreement: null,
  roles: [{ roleId: "cr1", name: "Stagehand", clientWorkRoleId: "wr1", certificates: [{ typeKey: "vca", customName: null }], yourRoleId: "r1", linked: true }],
  shifts,
});

const zoe = (over: Record<string, unknown> = {}) =>
  slot({
    id: "s3", state: "worker", companyState: "crew", kind: "worker", crewMemberId: "m2", name: "Zoë Zelf", bookingId: "b1", bookingState: "accepted",
    bookingStartsOn: "2099-01-05", bookingEndsOn: "2099-01-07", workerState: "accepted", ...over,
  });

const worker: Candidate = {
  id: "m4", kind: "worker", name: "Wim Werk", businessName: "Wim Licht", invited: false, roles: [{ id: "r1", name: "Stagehand" }], hasRole: true,
  certificates: { shared: false }, availability: [{ shiftId: "sh1", answer: "can", clash: null }], preferred: false, returned: false,
};

/** What crew_request_hire_context gives: the days of the request, the role of the company with the role of the supplier. */
const hireContext = (free: number | null = null) => ({
  project: { id: "p1", org_id: "s", name: "Festival", starts_on: "2099-01-05", ends_on: "2099-01-07", country_code: "NL", location_name: null, city: "Zwolle" },
  manager: true,
  deadline_days: 3,
  request: { id: "q1", org_name: "Podium Noord", first_day: "2099-01-05", last_day: "2099-01-07", days: ["2099-01-05", "2099-01-07"] },
  roles: [{ company_role_id: "cr1", name: "Stagehand", certificates: [{ type_key: "vca", custom_name: null }], supplier_role: { id: "r1", name: "Podiumhulp" } }],
  slots: [{ id: "s1", shift_id: "sh1", name: "Opbouw", day: "2099-01-05", starts_at: "2099-01-05T10:00:00+01:00", ends_at: "2099-01-05T19:00:00+01:00", role_id: "cr1", state: "open" }],
  candidates: [{
    connection_id: "cn4", state: "active", person_name: "Wim Werk", business_name: "Wim Licht", email: "wim@licht.nl", shares_passport: false,
    intake_valid_until: null, certificates: [], on_project: [], agreements: [], crew_member_id: "m4",
  }],
  lending_status: "none",
  free_dossiers_left: free,
});

function open(path: string, rpc: Record<string, unknown> = {}) {
  const member = membership("s", "Crew Compagnie", "company", "planner");
  const fake = fakeSupabase({
    user: { id: "u1", email: "sanne@crew.nl" },
    tables: {
      org_members: [{ ...member, organizations: { ...member.organizations, can_supply_crew: true, crew_supply_since: "2098-12-01T09:00:00+00:00" } }],
      organizations: [{ id: "s", free_dossiers_used: 0 }],
      org_entitlements: [{ org_id: "s", module_key: "core", is_active: true, source: "pilot", valid_until: "2099-12-31" }],
      certificate_types: [{ key: "vca", name: { nl: "VCA" }, group_key: "safety", typical_validity_months: 120, legal_note: null, legal_source_url: null, sort_order: 1, is_active: true }],
      app_settings: [{ key: "fast_route_max_gap_months", value: 6 }],
    },
    rpc: {
      admin_step: "none",
      crew_requests_for_supplier: [],
      view_crew_request: detail([shift("sh1", "2099-01-05", [slot({}), zoe()])]),
      crew_request_detail: detail([shift("sh1", "2099-01-05", [slot({}), zoe()])]),
      crew_candidates: [worker],
      crew_request_hire_context: hireContext(),
      save_booking_draft: [{ code: "ok", field: null, booking_id: "bk9" }],
      work_roles_overview: [{ id: "r1", name: "Stagehand", example_key: null, certificates: [], used_on: 0, has_answers: false }],
      certificate_types: [],
      ...rpc,
    },
  });
  const router = createMemoryRouter(
    [
      {
        Component: AppLayout,
        children: [
          {
            Component: RequireCrewSupply,
            children: [
              { path: "/aanvragen/:id/inhuren", Component: CrewRequestHirePage },
              { path: "/aanvragen/:id", Component: CrewRequestPage },
              { path: "/crew/beschikbaarheid", Component: () => <p>J15</p> },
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

/** The pretend edge functions: an answer per name, the first time and after. */
function edge(answers: Record<string, unknown[] | unknown> = {}) {
  const sent: Array<{ name: string; body: Record<string, unknown> }> = [];
  vi.stubEnv("VITE_SUPABASE_URL", "https://proef.supabase.co");
  vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_proef");
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit) => {
      const name = url.split("/").pop()!;
      sent.push({ name, body: JSON.parse(String(init.body)) as Record<string, unknown> });
      const answer = answers[name];
      const times = sent.filter((s) => s.name === name).length;
      const value = Array.isArray(answer) ? (answer[times - 1] ?? answer.at(-1)) : (answer ?? { ok: true, data: {} });
      return new Response(JSON.stringify(value));
    }),
  );
  return sent;
}

const found = (selector: string) =>
  waitFor(() => {
    const el = document.querySelector(selector);
    if (!el) throw new Error(`no ${selector}`);
    return el as HTMLElement;
  });

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  resetSessionForTest();
  setSupabaseForTest(undefined);
  document.body.innerHTML = "";
  localStorage.clear();
  sessionStorage.clear();
});

describe("a zzp'er as a crewlid (P.13b)", () => {
  it("Uitnodigen opens E6 with only leiding en toezicht, and sends through create-sub-booking with the slots and the crewlid", async () => {
    const sent = edge({ "create-sub-booking": { ok: true, data: { bookingId: "bk9", mailed: true } } });
    const page = open("/aanvragen/q1");
    await page.user.click(await screen.findByRole("checkbox", { name: /Open/ }));
    await page.user.click(screen.getByRole("button", { name: "Kies crewlid" }));
    const who = await found("[data-who-panel]");
    await within(who).findByText("Wim Werk");
    await page.user.click(within(who).getByRole("button", { name: "Uitnodigen" }));

    const panel = await found("[data-crew-hire-panel]");
    expect(await within(panel).findByText("Je huurt iemand in voor de aanvraag van Podium Noord")).toBeTruthy();
    // Only leiding en toezicht: who contracts whom is not asked under a request (J12 8).
    expect(within(panel).queryByText("Wie sluit de overeenkomst met Wim Werk?")).toBeNull();
    expect(panel.querySelector('[data-chain-contract="self"]')).toBeTruthy();
    expect(within(panel).getByText("Onder wiens leiding en toezicht werkt Wim Werk op de klus?")).toBeTruthy();
    // The role of the supplier, with what the company asks for these slots.
    expect(within(panel).getByText("Jouw rol: Podiumhulp")).toBeTruthy();
    expect(within(panel).getByText("VCA")).toBeTruthy();
    // No concept under a request: the slots go along only when sending.
    expect(within(panel).queryByRole("button", { name: "Als concept bewaren" })).toBeNull();

    // Pointing at the company shows the notice of DOSSIER 7.4 with the lending status, and blocks nothing.
    await page.user.click(within(panel).getByLabelText(/^Onder die van Podium Noord/));
    expect(panel.querySelector("[data-chain-notice]")).toBeTruthy();
    await page.user.click(within(panel).getByLabelText(/^Onder die van mij/));
    await page.user.type(within(panel).getByLabelText(/Bedrag/), "28");
    await page.user.click(within(panel).getByRole("button", { name: "Uitnodiging versturen" }));

    await waitFor(() => expect(sent.find((s) => s.name === "create-sub-booking")).toBeTruthy());
    expect(sent.find((s) => s.name === "create-sub-booking")!.body).toEqual({ bookingId: "bk9", slotIds: ["s1"], crewMemberId: "m4" });
    const save = page.calls.find((c) => c.name === "save_booking_draft")?.args as Record<string, unknown>;
    expect(save).toMatchObject({ p_project: "p1", p_connection: "cn4", p_roles: ["cr1"], p_crew_request: "q1", p_supervision: "own" });
    expect(save).not.toHaveProperty("p_parent");
    // Back to the request: the panel closes.
    await waitFor(() => expect(document.querySelector("[data-crew-hire-panel]")).toBeNull());
  });

  it("sending onto the last shift of another zzp'er cancels his job first, and the retry sends the same draft", async () => {
    const sent = edge({
      "create-sub-booking": [
        { ok: false, error: { code: "conflict", reason: "last_shift", bookingIds: ["b1"] } },
        { ok: true, data: { bookingId: "bk9", mailed: true } },
      ],
      "cancel-booking": { ok: true, data: { bookingId: "b1" } },
    });
    const page = open("/aanvragen/q1");
    await page.user.click(await screen.findByRole("checkbox", { name: /Open/ }));
    await page.user.click(screen.getByRole("button", { name: "Kies crewlid" }));
    const who = await found("[data-who-panel]");
    await within(who).findByText("Wim Werk");
    await page.user.click(within(who).getByRole("button", { name: "Uitnodigen" }));
    const fill = async () => {
      const panel = await found("[data-crew-hire-panel]");
      await page.user.click(await within(panel).findByLabelText(/^Onder die van mij/));
      await page.user.type(within(panel).getByLabelText(/Bedrag/), "28");
      await page.user.click(within(panel).getByRole("button", { name: "Uitnodiging versturen" }));
    };
    await fill();

    const cancel = (await found("[data-cancel-job]")).closest("dialog") as HTMLElement;
    await page.user.type(within(cancel).getByRole("textbox"), "De plek gaat naar iemand anders");
    await page.user.click(within(cancel).getByRole("button", { name: "Klus annuleren" }));
    await waitFor(() => expect(sent.find((s) => s.name === "cancel-booking")).toBeTruthy());
    await fill();

    await waitFor(() => expect(sent.filter((s) => s.name === "create-sub-booking")).toHaveLength(2));
    expect(sent.filter((s) => s.name === "create-sub-booking").map((s) => s.body.bookingId)).toEqual(["bk9", "bk9"]);
    const saves = page.calls.filter((c) => c.name === "save_booking_draft").map((c) => (c.args as Record<string, unknown>).p_booking);
    expect(saves).toEqual([null, "bk9"]);
    await waitFor(() => expect(document.querySelector("[data-crew-hire-panel]")).toBeNull());
  });

  it("a supplier who is a zzp'er sees how many free dossiers are left", async () => {
    edge();
    open("/aanvragen/q1/inhuren?plekken=s1&crewlid=m4", { crew_request_hire_context: hireContext(4) });
    expect(await screen.findByText("Je hebt nog 4 gratis dossiers.")).toBeTruthy();
  });

  it("Niet te leveren on his last shift asks to cancel his job, then puts the slot on Niet te leveren", async () => {
    const sent = edge({
      "decline-crew-slots": [{ ok: false, error: { code: "conflict", reason: "last_shift", bookingIds: ["b1"] } }, { ok: true, data: { declined: 1 } }],
      "cancel-booking": { ok: true, data: { bookingId: "b1" } },
    });
    const page = open("/aanvragen/q1");
    const zzp = await found('[data-slot="s3"]');
    await page.user.click(within(zzp).getByRole("button", { name: "Meer bij deze plek" }));
    await page.user.click(await screen.findByRole("menuitem", { name: "Niet te leveren" }));
    await page.user.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Niet leveren" }));

    const cancel = await found("[data-cancel-job]");
    expect(cancel.getAttribute("data-cancel-job")).toBe("b1");
    const dialog = cancel.closest("dialog") as HTMLElement;
    await page.user.click(within(dialog).getByRole("button", { name: "Klus annuleren" }));
    // A reason is required: the zzp'er reads it.
    expect(sent.find((s) => s.name === "cancel-booking")).toBeUndefined();
    await page.user.type(within(dialog).getByRole("textbox"), "Het bedrijf heeft de plek niet meer nodig");
    await page.user.click(within(dialog).getByRole("button", { name: "Klus annuleren" }));
    await waitFor(() => expect(sent.filter((s) => s.name === "decline-crew-slots")).toHaveLength(2));
    expect(sent.find((s) => s.name === "cancel-booking")!.body).toEqual({ bookingId: "b1", reason: "Het bedrijf heeft de plek niet meer nodig" });
    expect(sent.filter((s) => s.name === "decline-crew-slots").map((s) => s.body)).toEqual([
      { requestId: "q1", slotIds: ["s3"] },
      { requestId: "q1", slotIds: ["s3"] },
    ]);
  });

  it("Bekijk plek takes a withdrawn shift off his job through unassign-crew-slot", async () => {
    const sent = edge({ "unassign-crew-slot": { ok: true, data: {} } });
    const shifts = [shift("sh1", "2099-01-05", [zoe({ state: "withdrawn", companyState: null })]), shift("sh2", "2099-01-06", [zoe({ id: "s5" })])];
    const page = open("/aanvragen/q1", { view_crew_request: detail(shifts) });
    await page.user.click(await screen.findByRole("button", { name: "Bekijk plek" }));
    const dialog = (await found("[data-withdrawn-slot]")).closest("dialog") as HTMLElement;
    expect(within(dialog).queryByRole("button", { name: "Klus annuleren" })).toBeNull();
    await page.user.click(within(dialog).getByRole("button", { name: "Shift van de klus halen" }));
    await waitFor(() => expect(sent.find((s) => s.name === "unassign-crew-slot")).toBeTruthy());
    expect(sent.find((s) => s.name === "unassign-crew-slot")!.body).toEqual({ slotIds: ["s3"] });
  });

  it("Bekijk plek on his last shift is cancelling his job, after a confirmation", async () => {
    const sent = edge({ "cancel-booking": { ok: true, data: { bookingId: "b1" } } });
    const page = open("/aanvragen/q1", { view_crew_request: detail([shift("sh1", "2099-01-05", [slot({}), zoe({ state: "withdrawn", companyState: null })])]) });
    await page.user.click(await screen.findByRole("button", { name: "Bekijk plek" }));
    const dialog = (await found("[data-withdrawn-slot]")).closest("dialog") as HTMLElement;
    await page.user.click(within(dialog).getByRole("button", { name: "Klus annuleren" }));
    const cancel = (await found("[data-cancel-job]")).closest("dialog") as HTMLElement;
    await page.user.type(within(cancel).getByRole("textbox"), "Ingetrokken");
    await page.user.click(within(cancel).getByRole("button", { name: "Klus annuleren" }));
    await waitFor(() => expect(sent.find((s) => s.name === "cancel-booking")).toBeTruthy());
    expect(sent.find((s) => s.name === "unassign-crew-slot")).toBeUndefined();
  });

  it("Iemand anders kiezen after a part was declined opens Wie for the slots that opened again", async () => {
    edge();
    const shifts = [shift("sh1", "2099-01-05", [slot({ lastBookingId: "b1", lastName: "Zoë Zelf" })]), shift("sh2", "2099-01-06", [zoe({ id: "s5" })])];
    const page = open("/aanvragen/q1", { view_crew_request: detail(shifts) });
    expect(await screen.findByText("Zoë Zelf kon 1 shift niet")).toBeTruthy();
    await page.user.click(screen.getByRole("button", { name: "Iemand anders kiezen" }));
    const who = await found("[data-who-panel]");
    expect(within(who).getByText("1 plek gekozen")).toBeTruthy();
  });

  it("why a slot opened again: a no on new times per shift, Ik kan toch niet as withdrawn, never as declined", async () => {
    edge();
    const shifts = [
      shift("sh1", "2099-01-05", [slot({ lastBookingId: "b1", lastName: "Zoë Zelf", lastReason: "times" })]),
      shift("sh2", "2099-01-06", [slot({ id: "s7", lastBookingId: "b2", lastName: "Wim Werk", lastReason: "withdrew" })]),
    ];
    open("/aanvragen/q1", { view_crew_request: detail(shifts) });
    expect(await screen.findByText("Zoë Zelf kan niet op de nieuwe tijden van Opbouw. De plek is weer open.")).toBeTruthy();
    expect(screen.getByText("Wim Werk heeft zich teruggetrokken uit zijn klus. De plekken zijn weer open.")).toBeTruthy();
    expect(screen.queryByText(/afgewezen/)).toBeNull();
    expect(screen.queryByText(/kon \d+ shift/)).toBeNull();
  });

  it("Uitnodigen for a zzp'er who already has a job under the request adds the shifts to that job, without a second job", async () => {
    const sent = edge({ "assign-crew-member": { ok: true, data: { assigned: 1, mailed: 0 } } });
    const zoeCandidate: Candidate = { ...worker, id: "m2", name: "Zoë Zelf", availability: [{ shiftId: "sh2", answer: "can", clash: null }] };
    const shifts = [shift("sh1", "2099-01-05", [zoe()]), shift("sh2", "2099-01-06", [slot({ id: "s5" })])];
    const page = open("/aanvragen/q1", { view_crew_request: detail(shifts), crew_candidates: [zoeCandidate] });
    await page.user.click(await screen.findByRole("checkbox", { name: /Open/ }));
    await page.user.click(screen.getByRole("button", { name: "Kies crewlid" }));
    const who = await found("[data-who-panel]");
    await within(who).findByText("Zoë Zelf");
    await page.user.click(within(who).getByRole("button", { name: "Uitnodigen" }));
    await waitFor(() => expect(sent.find((s) => s.name === "assign-crew-member")).toBeTruthy());
    expect(sent.find((s) => s.name === "assign-crew-member")!.body).toEqual({ slotIds: ["s5"], crewMemberId: "m2", bookingId: "b1" });
    expect(document.querySelector("[data-crew-hire-panel]")).toBeNull();
    expect(await screen.findByText("Zoë Zelf krijgt 1 shift erbij op zijn klus en zegt er ja of nee op.")).toBeTruthy();
    // Outside the days of his job it is a second job, through E6.
    const d = detailFrom(detail([shift("sh1", "2099-01-05", [zoe({ bookingEndsOn: "2099-01-05" })]), shift("sh2", "2099-01-06", [slot({ id: "s5" })])]))!;
    expect(runningJobOf(d, "m2", ["s5"])).toBeNull();
    expect(runningJobOf(detailFrom(detail(shifts))!, "m2", ["s5"])).toBe("b1");
  });

  it("on a phone the form stays after cancelling a job on his last shift, and the retry sends the draft of the first try", async () => {
    const sent = edge({
      "create-sub-booking": [
        { ok: false, error: { code: "conflict", reason: "last_shift", bookingIds: ["b1"] } },
        { ok: true, data: { bookingId: "bk9", mailed: true } },
      ],
      "cancel-booking": { ok: true, data: { bookingId: "b1" } },
    });
    const page = open("/aanvragen/q1/inhuren?plekken=s1&crewlid=m4");
    const fill = async () => {
      const form = await found('[data-page="hire"]');
      await page.user.click(await within(form).findByLabelText(/^Onder die van mij/));
      await page.user.type(within(form).getByLabelText(/Bedrag/), "28");
      await page.user.click(within(form).getByRole("button", { name: "Uitnodiging versturen" }));
    };
    await fill();
    const cancel = (await found("[data-cancel-job]")).closest("dialog") as HTMLElement;
    await page.user.type(within(cancel).getByRole("textbox"), "De plek gaat naar iemand anders");
    await page.user.click(within(cancel).getByRole("button", { name: "Klus annuleren" }));
    await waitFor(() => expect(sent.find((s) => s.name === "cancel-booking")).toBeTruthy());
    await waitFor(() => expect(document.querySelector("[data-cancel-job]")).toBeNull());
    // The form stayed open with what was filled in: sending again is enough.
    await page.user.click(within(await found('[data-page="hire"]')).getByRole("button", { name: "Uitnodiging versturen" }));
    await waitFor(() => expect(sent.filter((s) => s.name === "create-sub-booking")).toHaveLength(2));
    expect(sent.filter((s) => s.name === "create-sub-booking").map((s) => s.body.bookingId)).toEqual(["bk9", "bk9"]);
    const saves = page.calls.filter((c) => c.name === "save_booking_draft").map((c) => (c.args as Record<string, unknown>).p_booking);
    expect(saves).toEqual([null, "bk9"]);
  });

  it("Bekijk beschikbaarheid opens J15 on the days of the request", async () => {
    edge();
    const shifts = [shift("sh1", "2099-01-05", [slot({})]), shift("sh2", "2099-01-07", [slot({ id: "s7" })])];
    open("/aanvragen/q1", { view_crew_request: detail(shifts) });
    const link = await found("[data-availability-link]");
    expect(link.getAttribute("href")).toBe("/crew/beschikbaarheid?van=2099-01-05&tot=2099-01-07&aanvraag=q1");
  });
});

describe("the parts of a zzp'er on a request", () => {
  it("knows the last shift of his job and groups what he declined", () => {
    const d = detailFrom(detail([shift("sh1", "2099-01-05", [slot({ lastBookingId: "b1", lastName: "Zoë Zelf" }), zoe()])]))!;
    expect(lastOfJob(d, "b1", ["s3"])).toBe(true);
    expect(lastOfJob(d, "b1", [])).toBe(false);
    expect(declinedByWorker(d)).toEqual([{ bookingId: "b1", name: "Zoë Zelf", slotIds: ["s1"], reason: "declined", part: true }]);
  });
});
