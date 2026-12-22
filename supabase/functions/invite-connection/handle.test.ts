import { describe, expect, it } from "vitest";
import type { Mail } from "../_shared/mail/send.ts";
import { tokenHash } from "../_shared/token.ts";
import { type CreateArgs, type Deps, handle } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const ORG = "11111111-1111-4111-8111-111111111111";
const CONNECTION = "22222222-2222-4222-8222-222222222222";

function setup(options: { user?: boolean; code?: string; target?: boolean } = {}) {
  const mails: Mail[] = [];
  const calls: CreateArgs[] = [];
  const deps: Deps = {
    getUser: async () => (options.user === false ? null : { id: "planner-1", email: "petra@podium.nl" }),
    hit: async () => true,
    create: async (args) => {
      calls.push(args);
      return { code: options.code ?? "ok", connection_id: CONNECTION, org_name: "Podium Noord", inviter_name: "Petra Jansen", expires_at: "2027-01-04T10:00:00Z" };
    },
    target: async () => (options.target === false ? null : { org_id: ORG, side: "hiring_org", email: "sven@rigging.nl", name: "Sven" }),
    send: async (mail) => {
      mails.push(mail);
      return { sent: true };
    },
    origins: [ORIGIN],
    now: () => new Date("2026-12-21T10:00:00Z"),
    newToken: () => "token-voor-sven-0123456789abcdef",
  };
  return { deps, mails, calls };
}

const post = (body: unknown) =>
  new Request("https://f/invite-connection", { method: "POST", headers: { origin: ORIGIN, authorization: "Bearer jwt" }, body: JSON.stringify(body) });

describe("invite-connection", () => {
  it("zonder sessie is er niets", async () => {
    const { deps, calls } = setup({ user: false });
    const response = await handle(post({ orgId: ORG, side: "hiring_org", email: "sven@rigging.nl" }), deps);
    expect((await response.json()).error.code).toBe("not_found");
    expect(calls).toHaveLength(0);
  });

  it("het bedrijf nodigt een zzp'er uit: alleen de hash gaat naar de database, het token alleen in de mail", async () => {
    const { deps, mails, calls } = setup();
    const response = await handle(post({ orgId: ORG, side: "hiring_org", email: " Sven@Rigging.nl ", name: "Sven" }), deps);
    expect(response.status).toBe(200);
    expect(calls[0]).toMatchObject({ actor: "planner-1", orgId: ORG, side: "hiring_org", email: "sven@rigging.nl", name: "Sven" });
    expect(calls[0]!.tokenHash).toBe(await tokenHash("token-voor-sven-0123456789abcdef"));
    expect(mails[0]!.subject).toBe("Podium Noord wil met je kennismaken in Kordis");
    expect(mails[0]!.text).toContain(`${ORIGIN}/kennismaking/token-voor-sven-0123456789abcdef`);
    expect(mails[0]!.text).not.toMatch(/06|\+31/);
  });

  it("een zzp'er nodigt een bedrijf uit met de mail van zijn kant", async () => {
    const { deps, mails } = setup();
    await handle(post({ orgId: ORG, side: "worker", email: "petra@podium.nl" }), deps);
    expect(mails[0]!.subject).toBe("Petra Jansen wil met je kennismaken in Kordis");
  });

  it("herinneren stuurt een nieuwe link naar hetzelfde adres", async () => {
    const { deps, mails, calls } = setup();
    await handle(post({ connectionId: CONNECTION }), deps);
    expect(calls[0]).toMatchObject({ orgId: ORG, side: "hiring_org", email: "sven@rigging.nl" });
    expect(mails).toHaveLength(1);
    const other = setup({ target: false });
    expect((await (await handle(post({ connectionId: CONNECTION }), other.deps)).json()).error.code).toBe("not_found");
  });

  it.each([
    ["conflict", "conflict", "connected"],
    ["no_company", "conflict", "no_company"],
    ["invalid_input", "invalid_input", "self"],
    ["not_found", "not_found", undefined],
  ])("%s wordt een code zonder mail", async (code, expected, reason) => {
    const { deps, mails } = setup({ code });
    const body = (await (await handle(post({ orgId: ORG, side: "worker", email: "x@y.nl" }), deps)).json()).error;
    expect(body.code).toBe(expected);
    expect(body.reason).toBe(reason);
    expect(mails).toHaveLength(0);
  });
});
