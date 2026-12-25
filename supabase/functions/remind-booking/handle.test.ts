import { describe, expect, it } from "vitest";
import type { Mail } from "../_shared/mail/send.ts";
import { tokenHash } from "../_shared/token.ts";
import { type Deps, handle, type Reminded } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const BOOKING = "33333333-3333-4333-8333-333333333333";
const TOKEN = "token-voor-de-klus-0123456789abcdef";
const okResult: Reminded = {
  code: "ok", kind: "reminder", email: "sven@rigging.nl", booking_id: BOOKING, org_name: "Podium Noord",
  project_name: "Zomerfestival", response_deadline: "2027-02-26T09:00:00Z",
};

function setup(options: { user?: boolean; result?: Partial<Reminded> } = {}) {
  const mails: Mail[] = [];
  const calls: Array<{ actor: string; bookingId: string; hash: string }> = [];
  const deps: Deps = {
    getUser: async () => (options.user === false ? null : { id: "planner-1", email: "petra@podium.nl" }),
    hit: async () => true,
    remind: async (actor, bookingId, hash) => {
      calls.push({ actor, bookingId, hash });
      return { ...okResult, ...options.result };
    },
    send: async (mail) => {
      mails.push(mail);
      return { sent: true };
    },
    origins: [ORIGIN],
    now: () => new Date("2026-12-22T10:00:00Z"),
    newToken: () => TOKEN,
  };
  return { deps, mails, calls };
}
const post = (body: unknown) =>
  new Request("https://f/remind-booking", { method: "POST", headers: { origin: ORIGIN, authorization: "Bearer jwt" }, body: JSON.stringify(body) });

describe("remind-booking", () => {
  it("uitgenodigd: de herinnering met een nieuwe link naar D2", async () => {
    const { deps, mails, calls } = setup();
    const res = await (await handle(post({ bookingId: BOOKING }), deps)).json();
    expect(res).toEqual({ ok: true, data: { bookingId: BOOKING, kind: "reminder", mailed: true } });
    expect(calls[0]).toEqual({ actor: "planner-1", bookingId: BOOKING, hash: await tokenHash(TOKEN) });
    expect(mails[0]!.kind).toBe("job.reminder");
    expect(mails[0]!.text).toContain(`${ORIGIN}/klus/${TOKEN}`);
    expect(mails[0]!.subject).toBe("Herinnering: Podium Noord wacht op je antwoord voor Zomerfestival");
  });

  it("geaccepteerd met iets dat ontbreekt: de mail naar de klus in de app", async () => {
    const { deps, mails } = setup({ result: { kind: "todo" } });
    await handle(post({ bookingId: BOOKING }), deps);
    expect(mails[0]!.kind).toBe("job.remindTodo");
    expect(mails[0]!.text).toContain(`${ORIGIN}/klussen/${BOOKING}`);
    expect(mails[0]!.text).not.toContain(TOKEN);
  });

  it("vandaag al herinnerd: geweigerd, zonder mail", async () => {
    const { deps, mails } = setup({ result: { code: "rate_limited" } });
    const res = await (await handle(post({ bookingId: BOOKING }), deps)).json();
    expect(res).toEqual({ ok: false, error: { code: "rate_limited", reason: "today" } });
    expect(mails).toHaveLength(0);
  });

  it("zonder sessie: bestaat niet", async () => {
    const { deps, calls } = setup({ user: false });
    const res = await (await handle(post({ bookingId: BOOKING }), deps)).json();
    expect(res.error.code).toBe("not_found");
    expect(calls).toHaveLength(0);
  });

  it("nieuwe tijden zonder antwoord: was en wordt per shift, naar zijn klus", async () => {
    const shifts = [{ name: "Opbouw", day: "2027-03-03", start: "09:00", end: "17:00", nextDay: false, wasStart: "08:00", wasEnd: "17:00", wasNextDay: false }];
    const { deps, mails } = setup({ result: { kind: "times", shifts } });
    await handle(post({ bookingId: BOOKING }), deps);
    expect(mails[0]!.kind).toBe("shift.changedReminder");
    expect(mails[0]!.text).toContain("Opbouw, 08:00 tot 17:00");
    expect(mails[0]!.text).toContain(`${ORIGIN}/klussen/${BOOKING}`);
  });
});
