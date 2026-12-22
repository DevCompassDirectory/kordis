import { describe, expect, it } from "vitest";
import type { Mail } from "../_shared/mail/send.ts";
import { type Deps, handle, type Posted } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const BOOKING = "33333333-3333-4333-8333-333333333333";
const PROJECT = "44444444-4444-4444-8444-444444444444";
const okResult: Posted = {
  code: "ok", to_worker: false, mail_to: ["petra@podium.nl"], booking_id: BOOKING, project_id: PROJECT,
  project_name: "Zomerfestival", sender_name: "Sven de Vries",
};

function setup(options: { result?: Partial<Posted> } = {}) {
  const mails: Mail[] = [];
  const deps: Deps = {
    getUser: async () => ({ id: "sven-1", email: "sven@rigging.nl" }),
    hit: async () => true,
    post: async () => ({ ...okResult, ...options.result }),
    send: async (mail) => {
      mails.push(mail);
      return { sent: true };
    },
    origins: [ORIGIN],
    now: () => new Date("2026-12-22T10:00:00Z"),
  };
  return { deps, mails };
}
const post = (body: unknown) =>
  new Request("https://f/post-booking-message", { method: "POST", headers: { origin: ORIGIN, authorization: "Bearer jwt" }, body: JSON.stringify(body) });

describe("post-booking-message", () => {
  it("een bericht van de zzp'er: het bedrijf krijgt een mail naar de tab Mensen, zonder de tekst", async () => {
    const { deps, mails } = setup();
    const res = await (await handle(post({ bookingId: BOOKING, body: "Ik neem mijn harnas mee" }), deps)).json();
    expect(res).toEqual({ ok: true, data: { bookingId: BOOKING } });
    expect(mails[0]!.subject).toBe("Een bericht van Sven de Vries bij Zomerfestival");
    expect(mails[0]!.text).toContain(`${ORIGIN}/projecten/${PROJECT}/mensen`);
    expect(mails[0]!.text).not.toContain("harnas");
  });

  it("een bericht van het bedrijf gaat naar de klus van de zzp'er", async () => {
    const { deps, mails } = setup({ result: { to_worker: true, mail_to: ["sven@rigging.nl"] } });
    await handle(post({ bookingId: BOOKING, body: "Prima" }), deps);
    expect(mails[0]!.text).toContain(`${ORIGIN}/klussen/${BOOKING}`);
  });

  it("binnen het uur geen tweede mail", async () => {
    const { deps, mails } = setup({ result: { mail_to: [] } });
    await handle(post({ bookingId: BOOKING, body: "Nog iets" }), deps);
    expect(mails).toHaveLength(0);
  });

  it("een leeg bericht gaat niet weg", async () => {
    const { deps } = setup();
    const res = await (await handle(post({ bookingId: BOOKING, body: "   " }), deps)).json();
    expect(res).toEqual({ ok: false, error: { code: "invalid_input", field: "body" } });
  });
});
