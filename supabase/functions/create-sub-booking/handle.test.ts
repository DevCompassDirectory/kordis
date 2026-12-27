// create-sub-booking shares the sending with send-booking-invite (_shared/bookingInvite.ts). Here only what is
// its own: its own limit, and that a missing answer on leiding en toezicht comes back as the field.
import { describe, expect, it } from "vitest";
import type { PlanningMailRow } from "../_shared/mail/planningMails.ts";
import type { Mail } from "../_shared/mail/send.ts";
import { type Deps, handle, type Sent } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const BOOKING = "44444444-4444-4444-8444-444444444444";

const okSent: Sent = {
  code: "ok", field: null, email: "anna@podium.nl", recipient_name: "Anna", org_name: "Sven Rigging",
  inviter_name: "Sven", project_name: "Zomerfestival", starts_on: "2027-03-03", ends_on: "2027-03-04",
  response_deadline: "2027-02-26T09:00:00Z",
};

function setup(result: Partial<Sent> = {}) {
  const mails: Mail[] = [];
  const limits: string[] = [];
  const deps: Deps = {
    getUser: async () => ({ id: "sven", email: "sven@rigging.nl" }),
    hit: async (_key, action) => {
      limits.push(action);
      return true;
    },
    sendInvite: async () => ({ ...okSent, ...result }),
    send: async (mail) => {
      mails.push(mail);
      return { sent: true };
    },
    origins: [ORIGIN],
    now: () => new Date("2026-12-23T10:00:00Z"),
    newToken: () => "token-voor-anna-0123456789abcdef",
  };
  return { deps, mails, limits };
}

const post = (body: unknown) =>
  new Request("https://f/create-sub-booking", { method: "POST", headers: { origin: ORIGIN, authorization: "Bearer jwt" }, body: JSON.stringify(body) });

describe("create-sub-booking", () => {
  it("verstuurt de uitnodiging namens zijn eigen onderneming, met zijn eigen grens per uur", async () => {
    const { deps, mails, limits } = setup();
    const response = await handle(post({ bookingId: BOOKING }), deps);
    expect(await response.json()).toEqual({ ok: true, data: { bookingId: BOOKING, mailed: true } });
    expect(mails[0]!.subject).toBe("Sven Rigging nodigt je uit voor Zomerfestival");
    expect(limits).toEqual(["create-sub-booking"]);
  });

  it("zonder antwoord op leiding en toezicht gaat er niets weg", async () => {
    const { deps, mails } = setup({ code: "invalid_input", field: "supervision" });
    const response = await handle(post({ bookingId: BOOKING }), deps);
    expect(await response.json()).toEqual({ ok: false, error: { code: "invalid_input", field: "supervision" } });
    expect(mails).toHaveLength(0);
  });
});

describe("iemand meenemen met shifts (P.23)", () => {
  const SHIFT = "77777777-7777-4777-8777-777777777777";
  const ROLE = "88888888-8888-4888-8888-888888888888";
  const body = { bookingId: BOOKING, slots: [{ shiftId: SHIFT, roleId: ROLE }] };

  it("zet eerst zijn shifts, dan gaat de uitnodiging met de shifts in de mail", async () => {
    const { deps, mails } = setup();
    const order: string[] = [];
    deps.setShifts = async (actor, booking, slots) => {
      order.push(`shifts ${actor} ${booking} ${slots.length}`);
      return { code: "ok" };
    };
    const send = deps.sendInvite;
    deps.sendInvite = async (...args) => {
      order.push("send");
      return send(...args);
    };
    deps.shiftLines = async () => [{ name: "Opbouw", day: "2027-03-03", start: "08:00", end: "17:00", nextDay: false }];
    const response = await handle(post(body), deps);
    expect(await response.json()).toEqual({ ok: true, data: { bookingId: BOOKING, mailed: true } });
    expect(order).toEqual([`shifts sven ${BOOKING} 1`, "send"]);
    expect(mails[0]!.text).toContain("Opbouw, 08:00 tot 17:00");
  });

  it("een shift waar hij zelf niet staat: niets weg", async () => {
    const { deps, mails } = setup();
    let sent = false;
    deps.setShifts = async () => ({ code: "not_on_shift" });
    deps.sendInvite = async () => {
      sent = true;
      return okSent;
    };
    const response = await handle(post(body), deps);
    expect(await response.json()).toEqual({ ok: false, error: { code: "conflict", reason: "not_on_shift" } });
    expect(sent).toBe(false);
    expect(mails).toHaveLength(0);
  });
});

describe("create-sub-booking onder een crew-aanvraag (J12 4)", () => {
  const SLOT = "55555555-5555-4555-8555-555555555555";
  const CREW = "66666666-6666-4666-8666-666666666666";
  const body = { bookingId: BOOKING, slotIds: [SLOT, SLOT], crewMemberId: CREW };

  it("geeft de plekken en het crewlid mee, en de mail heeft zijn shifts", async () => {
    const { deps, mails } = setup({ org_name: "Crew C" });
    const asked: unknown[] = [];
    deps.sendInvite = async (_actor, _booking, _hash, crew) => {
      asked.push(crew);
      return { ...okSent, org_name: "Crew C" };
    };
    deps.shiftLines = async () => [{ name: "Opbouw", day: "2027-03-03", start: "08:00", end: "17:00", nextDay: false }];
    const response = await handle(post(body), deps);
    expect(await response.json()).toEqual({ ok: true, data: { bookingId: BOOKING, mailed: true } });
    expect(asked).toEqual([{ slotIds: [SLOT], crewMemberId: CREW }]);
    expect(mails[0]!.subject).toContain("Crew C");
    expect(mails[0]!.text).toContain("Opbouw, 08:00 tot 17:00");
  });

  it("wie van de plekken af gaat, krijgt zijn mail uit de meldingen", async () => {
    const { deps, mails } = setup();
    deps.sendInvite = async () => ({ ...okSent, notification_ids: ["n-removed"] });
    const removed: PlanningMailRow = {
      notification_id: "n-removed", kind: "shift_removed", to_email: "oud@zand.nl", audience: "worker", project_id: "p1",
      project_name: "Zomerfestival", org_name: "Crew C", booking_id: "b-oud", shift_name: "Opbouw", shift_day: "2027-03-03",
      start_time: "08:00", end_time: "17:00", next_day: false, was_start: null, was_end: null, was_next_day: null,
    };
    deps.planningRows = async (ids) => (ids.includes("n-removed") ? [removed] : []);
    await handle(post(body), deps);
    expect(mails.map((m) => [m.kind, m.to])).toEqual([["shift.removed", "oud@zand.nl"], ["job.invite", "anna@podium.nl"]]);
  });

  it("de codes van de plekken in de woorden van de browser, zonder mail", async () => {
    for (const [result, error] of [
      [{ code: "last_shift", booking_ids: ["b-oud"] }, { code: "conflict", reason: "last_shift", bookingIds: ["b-oud"] }],
      [{ code: "booking_mismatch" }, { code: "conflict", reason: "booking_mismatch" }],
      [{ code: "invalid" }, { code: "invalid_input", field: "slotIds" }],
      [{ code: "not_allowed" }, { code: "not_found" }],
      [{ code: "invalid_input", field: "shifts" }, { code: "invalid_input", field: "shifts" }],
    ] as const) {
      const { deps, mails } = setup(result as Partial<Sent>);
      expect((await (await handle(post(body), deps)).json()).error).toEqual(error);
      expect(mails).toHaveLength(0);
    }
  });

  it("de plekken en het crewlid gaan samen", async () => {
    const { deps } = setup();
    expect((await (await handle(post({ bookingId: BOOKING, slotIds: [SLOT] }), deps)).json()).error).toEqual({ code: "invalid_input", field: "slotIds" });
  });
});
