import { describe, expect, it } from "vitest";
import type { Mail } from "../_shared/mail/send.ts";
import { type Accepted, type Deps, handle } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const TOKEN = "token-voor-sven-0123456789abcdef";
const CONNECTION = "22222222-2222-4222-8222-222222222222";
const ORG = "11111111-1111-4111-8111-111111111111";

function setup(options: { user?: boolean; accepted?: Partial<Accepted>; declined?: string } = {}) {
  const mails: Mail[] = [];
  const accepts: unknown[] = [];
  const declines: unknown[] = [];
  const deps: Deps = {
    hit: async () => true,
    getUser: async () => (options.user === false ? null : { id: "user-1", email: "sven@rigging.nl" }),
    accept: async (args) => {
      accepts.push(args);
      return { code: "ok", connection_id: CONNECTION, side: "hiring_org", sender_email: "petra@podium.nl", accepter_name: "Sven de Vries", ...options.accepted };
    },
    decline: async (args) => {
      declines.push(args);
      return { code: options.declined ?? "ok", senderEmail: "petra@podium.nl", name: "Sven" };
    },
    send: async (mail) => {
      mails.push(mail);
      return { sent: true };
    },
    origins: [ORIGIN],
    now: () => new Date("2026-12-21T10:00:00Z"),
  };
  return { deps, mails, accepts, declines };
}

const post = (body: unknown) => new Request("https://f/accept-connection", { method: "POST", headers: { origin: ORIGIN }, body: JSON.stringify(body) });

describe("accept-connection", () => {
  it("accepteren vraagt een sessie", async () => {
    const { deps, accepts } = setup({ user: false });
    expect((await (await handle(post({ action: "accept", token: TOKEN }), deps)).json()).error.code).toBe("not_found");
    expect(accepts).toHaveLength(0);
  });

  it("accepteren met de link: de afzender krijgt een mail met een knop naar de persoon", async () => {
    const { deps, mails } = setup();
    const body = (await (await handle(post({ action: "accept", token: TOKEN }), deps)).json()).data;
    expect(body).toEqual({ connectionId: CONNECTION, side: "hiring_org" });
    expect(mails[0]!.to).toBe("petra@podium.nl");
    expect(mails[0]!.subject).toBe("Sven de Vries staat nu in je netwerk");
    expect(mails[0]!.text).toContain(`${ORIGIN}/netwerk/${CONNECTION}`);
  });

  it("in de app kiest een bedrijf zijn onderneming; de knop gaat naar de opdrachtgever", async () => {
    const { deps, mails, accepts } = setup({ accepted: { side: "worker" } });
    await handle(post({ action: "accept", connectionId: CONNECTION, orgId: ORG }), deps);
    expect(accepts[0]).toEqual({ userId: "user-1", hash: null, connectionId: CONNECTION, orgId: ORG });
    expect(mails[0]!.text).toContain(`${ORIGIN}/opdrachtgevers/${CONNECTION}`);
  });

  it.each([
    ["conflict", "conflict", "connected"],
    ["no_worker_account", "conflict", "no_worker_account"],
    ["wrong_account", "wrong_account", undefined],
    ["token_used", "token_used", undefined],
  ])("%s geeft een code en geen mail", async (code, expected, reason) => {
    const { deps, mails } = setup({ accepted: { code } });
    const error = (await (await handle(post({ action: "accept", token: TOKEN }), deps)).json()).error;
    expect(error).toMatchObject({ code: expected, ...(reason ? { reason } : {}) });
    expect(mails).toHaveLength(0);
  });

  it("afwijzen kan met alleen de link; de afzender krijgt een mail zonder knop", async () => {
    const { deps, mails, declines } = setup({ user: false });
    expect((await handle(post({ action: "decline", token: TOKEN }), deps)).status).toBe(200);
    expect(declines).toHaveLength(1);
    expect(mails[0]!.subject).toBe("Sven heeft je uitnodiging niet geaccepteerd");
    expect(mails[0]!.text).not.toContain("http");
  });

  it("afwijzen in de app vraagt een sessie", async () => {
    const { deps, declines } = setup({ user: false });
    expect((await (await handle(post({ action: "decline", connectionId: CONNECTION }), deps)).json()).error.code).toBe("not_found");
    expect(declines).toHaveLength(0);
  });

  it("accepteren en akkoord: de relatie staat en de afzender hoort dat de afspraak getekend kan worden", async () => {
    const { deps, mails } = setup();
    const agreed: unknown[] = [];
    deps.agree = async (userId, proposalId) => {
      agreed.push({ userId, proposalId });
      return { code: "ok", responder_name: "Sven de Vries", recipients: ["petra@podium.nl"] };
    };
    const body = (await (await handle(post({ action: "accept", token: TOKEN, agreeProposalId: ORG }), deps)).json()).data;
    expect(body).toEqual({ connectionId: CONNECTION, side: "hiring_org", agreed: true });
    expect(agreed).toEqual([{ userId: "user-1", proposalId: ORG }]);
    expect(mails.map((m) => m.subject)).toEqual(["Sven de Vries staat nu in je netwerk", "Jullie afspraak kan worden getekend"]);
  });

  it("lukt het akkoord niet, dan staat de relatie toch", async () => {
    const { deps, mails } = setup();
    deps.agree = async () => ({ code: "conflict", responder_name: null, recipients: null });
    const body = (await (await handle(post({ action: "accept", token: TOKEN, agreeProposalId: ORG }), deps)).json()).data;
    expect(body).toEqual({ connectionId: CONNECTION, side: "hiring_org", agreed: false });
    expect(mails).toHaveLength(1);
  });
});

