import { describe, expect, it } from "vitest";
import type { Mail } from "../_shared/mail/send.ts";
import { type Deps, handle, type Responded } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const CONNECTION = "22222222-2222-4222-8222-222222222222";
const PROPOSAL = "44444444-4444-4444-8444-444444444444";

function setup(result: Partial<Responded> = {}) {
  const mails: Mail[] = [];
  const deps: Deps = {
    getUser: async () => ({ id: "sven-1", email: "sven@rigging.nl" }),
    hit: async () => true,
    call: async () => ({
      code: "ok",
      agreement_id: "a-1",
      connection_id: CONNECTION,
      recipient_side: "hiring_org",
      recipients: ["petra@podium.nl"],
      responder_name: "Sven de Vries",
      ...result,
    }),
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
  new Request("https://f/respond-to-terms", { method: "POST", headers: { origin: ORIGIN, authorization: "Bearer jwt" }, body: JSON.stringify(body) });

describe("respond-to-terms", () => {
  it("akkoord: wie voorstelde krijgt een mail dat de afspraak getekend kan worden", async () => {
    const { deps, mails } = setup();
    const response = await handle(post({ proposalId: PROPOSAL, action: "accept" }), deps);
    expect(response.status).toBe(200);
    expect(mails[0]!.subject).toBe("Jullie afspraak kan worden getekend");
    expect(mails[0]!.text).toContain(`${ORIGIN}/netwerk/${CONNECTION}`);
  });

  it("een ander antwoord dan akkoord of afwijzen wordt geweigerd", async () => {
    const { deps } = setup();
    expect((await (await handle(post({ proposalId: PROPOSAL, action: "counter" }), deps)).json()).error.code).toBe("invalid_input");
  });

  it("al beantwoord: conflict", async () => {
    const { deps, mails } = setup({ code: "conflict" });
    expect((await handle(post({ proposalId: PROPOSAL, action: "accept" }), deps)).status).toBe(409);
    expect(mails).toHaveLength(0);
  });
});
