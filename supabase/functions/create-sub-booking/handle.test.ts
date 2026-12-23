// create-sub-booking shares the sending with send-booking-invite (_shared/bookingInvite.ts). Here only what is
// its own: its own limit, and that a missing answer on leiding en toezicht comes back as the field.
import { describe, expect, it } from "vitest";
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
