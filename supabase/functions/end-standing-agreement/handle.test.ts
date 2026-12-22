import { describe, expect, it } from "vitest";
import type { Mail } from "../_shared/mail/send.ts";
import { type Deps, handle } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const CONNECTION = "22222222-2222-4222-8222-222222222222";
const AGREEMENT = "33333333-3333-4333-8333-333333333333";

function setup(user = true) {
  const mails: Mail[] = [];
  const deps: Deps = {
    getUser: async () => (user ? { id: "sven-1", email: "sven@rigging.nl" } : null),
    hit: async () => true,
    call: async () => ({
      code: "ok",
      agreement_id: AGREEMENT,
      connection_id: CONNECTION,
      recipient_side: "hiring_org",
      recipients: ["petra@podium.nl"],
      actor_name: "Sven de Vries",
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
  new Request("https://f/end-standing-agreement", { method: "POST", headers: { origin: ORIGIN, authorization: "Bearer jwt" }, body: JSON.stringify(body) });

describe("end-standing-agreement", () => {
  it("beeindigen meldt het de andere kant", async () => {
    const { deps, mails } = setup();
    expect((await handle(post({ agreementId: AGREEMENT }), deps)).status).toBe(200);
    expect(mails[0]!.subject).toBe("Sven de Vries heeft een vaste afspraak beeindigd");
  });

  it("zonder sessie is er niets", async () => {
    const { deps, mails } = setup(false);
    expect((await (await handle(post({ agreementId: AGREEMENT }), deps)).json()).error.code).toBe("not_found");
    expect(mails).toHaveLength(0);
  });
});
