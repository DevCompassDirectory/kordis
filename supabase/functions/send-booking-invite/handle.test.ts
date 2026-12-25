import { describe, expect, it } from "vitest";
import { paths as routes } from "../../../src/core/routing/paths.ts";
import { jobPaths, mailDate } from "../_shared/mail/jobMails.ts";
import type { Mail } from "../_shared/mail/send.ts";
import { tokenHash } from "../_shared/token.ts";
import { type Deps, handle, type Sent } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const BOOKING = "33333333-3333-4333-8333-333333333333";
const TOKEN = "token-voor-de-klus-0123456789abcdef";

const okSent: Sent = {
  code: "ok", field: null, email: "sven@rigging.nl", recipient_name: "Sven", org_name: "Podium Noord",
  inviter_name: "Petra Jansen", project_name: "Zomerfestival", starts_on: "2027-03-03", ends_on: "2027-03-05",
  response_deadline: "2027-02-26T09:00:00Z",
};

function setup(options: { user?: boolean; result?: Partial<Sent>; mailFails?: boolean } = {}) {
  const mails: Mail[] = [];
  const calls: Array<{ actor: string; bookingId: string; hash: string }> = [];
  const deps: Deps = {
    getUser: async () => (options.user === false ? null : { id: "planner-1", email: "petra@podium.nl" }),
    hit: async () => true,
    sendInvite: async (actor, bookingId, hash) => {
      calls.push({ actor, bookingId, hash });
      return { ...okSent, ...options.result };
    },
    send: async (mail) => {
      mails.push(mail);
      return options.mailFails ? { sent: false, error: "down" } : { sent: true };
    },
    origins: [ORIGIN],
    now: () => new Date("2026-12-22T10:00:00Z"),
    newToken: () => TOKEN,
  };
  return { deps, mails, calls };
}

const post = (body: unknown) =>
  new Request("https://f/send-booking-invite", { method: "POST", headers: { origin: ORIGIN, authorization: "Bearer jwt" }, body: JSON.stringify(body) });

describe("send-booking-invite", () => {
  it("verstuurt: de database krijgt de hash, de mail de link naar D2 met de dagen, zonder prijs", async () => {
    const { deps, mails, calls } = setup();
    const response = await handle(post({ bookingId: BOOKING }), deps);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true, data: { bookingId: BOOKING, mailed: true } });
    expect(calls).toEqual([{ actor: "planner-1", bookingId: BOOKING, hash: await tokenHash(TOKEN) }]);
    expect(mails).toHaveLength(1);
    const mail = mails[0]!;
    expect(mail.to).toBe("sven@rigging.nl");
    expect(mail.subject).toBe("Podium Noord nodigt je uit voor Zomerfestival");
    expect(mail.text).toContain("Petra Jansen van Podium Noord nodigt je uit voor een klus van 3 maart 2027 tot en met 5 maart 2027.");
    expect(mail.text).toContain("Reageren kan tot 26 februari 2027.");
    expect(mail.text).toContain(`${ORIGIN}/klus/${TOKEN}`);
    expect(mail.text).not.toMatch(/€|\d+,\d{2}/);
  });

  it("een regel die niet klopt: het veld komt mee, er gaat geen mail", async () => {
    const { deps, mails } = setup({ result: { code: "invalid_input", field: "roles" } });
    const response = await handle(post({ bookingId: BOOKING }), deps);
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ ok: false, error: { code: "invalid_input", field: "roles" } });
    expect(mails).toHaveLength(0);
  });

  it("geen recht om in te huren, of niet van jou: de codes van de database", async () => {
    for (const code of ["cannot_hire", "not_found"]) {
      const { deps } = setup({ result: { code } });
      expect((await (await handle(post({ bookingId: BOOKING }), deps)).json()).error.code).toBe(code);
    }
    const { deps } = setup({ result: { code: "iets anders" } });
    expect((await (await handle(post({ bookingId: BOOKING }), deps)).json()).error.code).toBe("unavailable");
  });

  it("zonder sessie of met een onbekende klus: niet gevonden, en de database wordt niet gevraagd", async () => {
    const without = setup({ user: false });
    expect((await handle(post({ bookingId: BOOKING }), without.deps)).status).toBe(404);
    expect(without.calls).toHaveLength(0);
    const bad = setup();
    expect((await (await handle(post({ bookingId: "klus" }), bad.deps)).json()).error).toEqual({ code: "invalid_input", field: "bookingId" });
    expect(bad.calls).toHaveLength(0);
  });

  it("de mail mislukt: de klus is verstuurd, het antwoord zegt dat de mail niet ging", async () => {
    const { deps } = setup({ mailFails: true });
    expect(await (await handle(post({ bookingId: BOOKING }), deps)).json()).toEqual({ ok: true, data: { bookingId: BOOKING, mailed: false } });
  });

  it("het pad in de mail is dat van het register, en een dag staat er zoals je hem zegt", () => {
    expect(routes.linkJob.path).toBe(`${jobPaths.job}:token`);
    expect(routes.job.path).toBe(`${jobPaths.myJob}:id`);
    expect(routes.projectPeople.path).toBe(`${jobPaths.project}:id${jobPaths.people}`);
    expect(mailDate("2027-01-01")).toBe("1 januari 2027");
    expect(mailDate("2026-12-31T23:30:00Z")).toBe("1 januari 2027");
  });

  it("vanuit Inhuur: de shifts gaan eerst op het concept, en staan onder de mail", async () => {
    const { deps, mails } = setup();
    const set: unknown[] = [];
    const slots = [{ shiftId: "44444444-4444-4444-8444-444444444444", roleId: "55555555-5555-4555-8555-555555555555" }];
    deps.setShifts = async (actor, bookingId, s) => {
      set.push({ actor, bookingId, s });
      return { code: "ok" };
    };
    deps.shiftLines = async () => [{ name: "Opbouw", day: "2027-03-03", start: "08:00", end: "17:00", nextDay: false }];
    expect((await handle(post({ bookingId: BOOKING, slots }), deps)).status).toBe(200);
    expect(set).toEqual([{ actor: "planner-1", bookingId: BOOKING, s: slots }]);
    expect(mails[0]!.kind).toBe("job.inviteShifts");
    expect(mails[0]!.text).toContain("Opbouw, 08:00 tot 17:00");
    deps.setShifts = async () => ({ code: "role_not_in_job" });
    expect((await (await handle(post({ bookingId: BOOKING, slots }), deps)).json()).error).toEqual({ code: "conflict", reason: "role_not_in_job" });
  });
});
