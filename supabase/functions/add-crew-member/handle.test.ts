import { describe, expect, it } from "vitest";
import type { CrewDeps, CrewResult } from "../_shared/crew.ts";
import type { CrewRequestMailRow } from "../_shared/mail/crewMails.ts";
import type { Mail } from "../_shared/mail/send.ts";
import { makeHandle } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const CONNECTION = "22222222-2222-4222-8222-222222222222";
const ROLE = "44444444-4444-4444-8444-444444444444";
const ORG = "88888888-8888-4888-8888-888888888888";
const CREW = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";

function setup(rows: CrewRequestMailRow[] = [], options: { user?: boolean } = {}) {
  const mails: Mail[] = [];
  const marked: string[] = [];
  const deps: CrewDeps = {
    getUser: async () => (options.user === false ? null : { id: "petra-1", email: "p@bedrijf-a.nl" }),
    hit: async () => true,
    send: async (mail) => (mails.push(mail), { sent: true }),
    requestRows: async (ids) => rows.filter((r) => ids.includes(r.notification_id)),
    markMailed: async (id) => void marked.push(id),
    origins: [ORIGIN],
    now: () => new Date("2026-12-26T10:00:00Z"),
  };
  return { deps, mails, marked };
}
const post = (body: unknown) =>
  new Request("https://f/x", { method: "POST", headers: { origin: ORIGIN, authorization: "Bearer jwt" }, body: JSON.stringify(body) });
const calls: Array<{ actor: string; input: unknown }> = [];
const recording = (result: CrewResult) => async (actor: string, input: unknown) => {
  calls.push({ actor, input });
  return result;
};

describe("add-crew-member", () => {
  it("calls the database with the actor and gives back the answer, without the notification ids", async () => {
    calls.length = 0;
    const { deps } = setup([]);
    const res = await (await makeHandle(recording({ code: "ok", crewMemberId: CREW }))(post({ orgId: ORG, memberId: CREW, roleIds: [ROLE] }), deps)).json();
    expect(res).toEqual({ ok: true, data: { crewMemberId: CREW, mailed: 0 } });
    expect(calls[0]).toEqual({ actor: "petra-1", input: { orgId: ORG, memberId: CREW, connectionId: null, roleIds: [ROLE] } });
  });

  it("exists is a conflict with that reason; not yours is not_found", async () => {
    const { deps } = setup();
    const res = await makeHandle(async () => ({ code: "exists" }))(post({ orgId: ORG, memberId: CREW, roleIds: [ROLE] }), deps);
    expect(res.status).toBe(409);
    expect((await res.json()).error).toEqual({ code: "conflict", reason: "exists" });
    expect((await makeHandle(async () => ({ code: "not_allowed" }))(post({ orgId: ORG, memberId: CREW, roleIds: [ROLE] }), deps)).status).toBe(404);
  });

  it("without a session there is nothing; a wrong input is invalid_input with the field, without a call", async () => {
    calls.length = 0;
    const { deps } = setup([], { user: false });
    expect((await makeHandle(recording({ code: "ok" }))(post({ orgId: ORG, memberId: CREW, roleIds: [ROLE] }), deps)).status).toBe(404);
    const res = await (await makeHandle(recording({ code: "ok" }))(post({ orgId: ORG, memberId: CREW, connectionId: CONNECTION }), setup().deps)).json();
    expect(res.error).toEqual({ code: "invalid_input", field: "memberId" });
    expect(calls).toHaveLength(0);
  });
});
