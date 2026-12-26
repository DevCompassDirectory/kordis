import { describe, expect, it } from "vitest";
import type { ConversationDeps, ConversationResult } from "../_shared/conversation.ts";
import { MAX_STARTS_PER_HOUR, makeHandle } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const ORG = "11111111-1111-4111-8111-111111111111";
const WITH = "22222222-2222-4222-8222-222222222222";
const CONVERSATION = "33333333-3333-4333-8333-333333333333";

function setup(result: ConversationResult = { code: "ok", conversationId: CONVERSATION, created: true }, allowed = true) {
  const calls: Array<{ actor: string; input: unknown }> = [];
  const limits: Array<{ action: string; max: number }> = [];
  const deps: ConversationDeps = {
    getUser: async () => ({ id: "anna-1", email: "anna@podium.nl" }),
    hit: async (_key, action, max) => {
      limits.push({ action, max });
      return allowed;
    },
    send: async () => ({ sent: true }),
    mailRows: async () => [],
    markMailed: async () => undefined,
    origins: [ORIGIN],
    now: () => new Date("2026-12-26T10:00:00Z"),
  };
  const handle = makeHandle(async (actor, input) => {
    calls.push({ actor, input });
    return result;
  });
  return { deps, calls, limits, handle };
}
const request = (body: unknown) =>
  new Request("https://f/start-conversation", { method: "POST", headers: { origin: ORIGIN, authorization: "Bearer jwt" }, body: JSON.stringify(body) });
const input = { orgId: ORG, kind: "supplier", withId: WITH };

describe("start-conversation", () => {
  it("opens the conversation and says whether it is new", async () => {
    const { deps, calls, limits, handle } = setup();
    const res = await (await handle(request(input), deps)).json();
    expect(res).toEqual({ ok: true, data: { conversationId: CONVERSATION, created: true } });
    expect(calls).toEqual([{ actor: "anna-1", input }]);
    expect(limits[0]).toEqual({ action: "start-conversation", max: MAX_STARTS_PER_HOUR });
    expect(MAX_STARTS_PER_HOUR).toBe(60);
  });

  it("gives created false for a conversation that was there", async () => {
    const { deps, handle } = setup({ code: "ok", conversationId: CONVERSATION, created: false });
    const res = await (await handle(request(input), deps)).json();
    expect(res.data).toEqual({ conversationId: CONVERSATION, created: false });
  });

  it("knows only connection, colleague and supplier", async () => {
    const { deps, calls, handle } = setup();
    const res = await (await handle(request({ ...input, kind: "project" }), deps)).json();
    expect(res).toEqual({ ok: false, error: { code: "invalid_input", field: "kind" } });
    expect(calls).toHaveLength(0);
  });

  it.each([
    ["not_allowed", { code: "not_found" }],
    ["not_found", { code: "not_found" }],
    ["no_relation", { code: "conflict", reason: "no_relation" }],
    ["invalid", { code: "invalid_input" }],
    ["something", { code: "unavailable" }],
  ])("maps %s", async (code, error) => {
    const { deps, handle } = setup({ code });
    const res = await (await handle(request(input), deps)).json();
    expect(res).toEqual({ ok: false, error });
  });

  it("without a session there is nothing", async () => {
    const { deps, calls, handle } = setup();
    deps.getUser = async () => null;
    const res = await (await handle(request(input), deps)).json();
    expect(res.error.code).toBe("not_found");
    expect(calls).toHaveLength(0);
  });

  it("stops above the limit", async () => {
    const { deps, calls, handle } = setup(undefined, false);
    const res = await (await handle(request(input), deps)).json();
    expect(res.error.code).toBe("rate_limited");
    expect(calls).toHaveLength(0);
  });
});
