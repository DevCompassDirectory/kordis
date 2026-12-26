import { describe, expect, it } from "vitest";
import type { Mail } from "../_shared/mail/send.ts";
import { type Cancelled, type Deps, handle } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const BOOKING = "33333333-3333-4333-8333-333333333333";
const PROJECT = "44444444-4444-4444-8444-444444444444";
const TOKEN = "token-voor-de-klus-0123456789abcdef";
const okResult: Cancelled = {
  code: "ok", side: "hiring_org", booking_id: BOOKING, project_id: PROJECT, project_name: "Zomerfestival",
  org_name: "Podium Noord", worker_name: "Sven de Vries", worker_has_account: true, link_made: false,
  recipients: ["sven@rigging.nl"],
};

function setup(options: { result?: Partial<Cancelled> } = {}) {
  const mails: Mail[] = [];
  const calls: Array<{ reason: string }> = [];
  const deps: Deps = {
    getUser: async () => ({ id: "planner-1", email: "petra@podium.nl" }),
    hit: async () => true,
    cancel: async (_actor, _bookingId, reason) => {
      calls.push({ reason });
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
  new Request("https://f/cancel-booking", { method: "POST", headers: { origin: ORIGIN, authorization: "Bearer jwt" }, body: JSON.stringify(body) });

describe("cancel-booking", () => {
  it("het bedrijf annuleert: de zzp'er krijgt een mail naar zijn klus, zonder de reden", async () => {
    const { deps, mails, calls } = setup();
    const res = await (await handle(post({ bookingId: BOOKING, reason: "Het podium gaat niet door" }), deps)).json();
    expect(res).toEqual({ ok: true, data: { bookingId: BOOKING, side: "hiring_org" } });
    expect(calls[0]!.reason).toBe("Het podium gaat niet door");
    expect(mails[0]!.kind).toBe("job.cancelled");
    expect(mails[0]!.text).toContain(`${ORIGIN}/klussen/${BOOKING}`);
    expect(mails[0]!.text).not.toContain("podium gaat niet door");
  });

  it("zonder account: een nieuwe link naar D2, waar de klus als geannuleerd staat", async () => {
    const { deps, mails } = setup({ result: { worker_has_account: false, link_made: true } });
    await handle(post({ bookingId: BOOKING, reason: "Weg" }), deps);
    expect(mails[0]!.text).toContain(`${ORIGIN}/klus/${TOKEN}`);
  });

  it("de zzp'er trekt zich terug: het bedrijf krijgt een mail naar de tab Mensen", async () => {
    const { deps, mails } = setup({ result: { side: "worker", recipients: ["petra@podium.nl", "lars@podium.nl"] } });
    await handle(post({ bookingId: BOOKING, reason: "Ik ben ziek" }), deps);
    expect(mails.map((m) => m.to)).toEqual(["petra@podium.nl", "lars@podium.nl"]);
    expect(mails[0]!.kind).toBe("job.withdrew");
    expect(mails[0]!.text).toContain(`${ORIGIN}/projecten/${PROJECT}/team`);
    expect(mails[0]!.text).not.toContain("ziek");
  });

  it("de zzp'er van een crew-aanvraag trekt zich terug: de leverancier krijgt een mail naar de aanvraag, in Crew leveren", async () => {
    const REQUEST = "77777777-7777-4777-8777-777777777777";
    const { deps, mails } = setup({
      result: { side: "worker", org_name: "Crew C", client_name: "Podium Noord", crew_request_id: REQUEST, recipients: ["qo@crew-c.nl"] },
    });
    await handle(post({ bookingId: BOOKING, reason: "Ik ben ziek" }), deps);
    expect(mails.map((m) => [m.kind, m.group, m.to])).toEqual([["crew.jobWithdrew", "crew", "qo@crew-c.nl"]]);
    expect(mails[0]!.text).toContain(`${ORIGIN}/aanvragen/${REQUEST}`);
    expect(mails[0]!.text).not.toContain("/projecten/");
    expect(mails[0]!.text).toContain("Podium Noord");
    expect(mails[0]!.text).not.toContain("ziek");
  });

  it("zonder reden gaat er niets weg", async () => {
    const { deps, calls } = setup();
    const res = await (await handle(post({ bookingId: BOOKING, reason: "  " }), deps)).json();
    expect(res).toEqual({ ok: false, error: { code: "invalid_input", field: "reason" } });
    expect(calls).toHaveLength(0);
  });
});
