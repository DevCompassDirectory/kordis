import { describe, expect, it } from "vitest";
import type { CrewDeps, CrewResult } from "../_shared/crew.ts";
import type { CrewMailRow } from "../_shared/mail/crewMails.ts";
import type { Mail } from "../_shared/mail/send.ts";
import { makeHandle } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const CONNECTION = "22222222-2222-4222-8222-222222222222";
const NOTE = "55555555-5555-4555-8555-555555555555";

function setup(rows: CrewMailRow[] = [], options: { user?: boolean } = {}) {
  const mails: Mail[] = [];
  const marked: string[] = [];
  const deps: CrewDeps = {
    getUser: async () => (options.user === false ? null : { id: "petra-1", email: "p@bedrijf-a.nl" }),
    hit: async () => true,
    send: async (mail) => (mails.push(mail), { sent: true }),
    mailRows: async (ids) => rows.filter((r) => ids.includes(r.notification_id)),
    markMailed: async (id) => void marked.push(id),
    origins: [ORIGIN],
    now: () => new Date("2026-12-25T10:00:00Z"),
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

describe("end-crew-supplier", () => {
  it("ends the relation from either side, without a mail", async () => {
    calls.length = 0;
    const { deps, mails } = setup();
    const res = await (await makeHandle(recording({ code: "ok", notificationIds: [] }))(post({ connectionId: CONNECTION }), deps)).json();
    expect(res).toEqual({ ok: true, data: { mailed: 0 } });
    expect(calls[0]).toEqual({ actor: "petra-1", input: { connectionId: CONNECTION } });
    expect(mails).toHaveLength(0);
  });

  it("an ended relation: conflict wrong_state; not yours: not_found", async () => {
    const { deps } = setup();
    expect((await (await makeHandle(async () => ({ code: "wrong_state" }))(post({ connectionId: CONNECTION }), deps)).json()).error).toEqual({ code: "conflict", reason: "wrong_state" });
    expect((await makeHandle(async () => ({ code: "not_allowed" }))(post({ connectionId: CONNECTION }), deps)).status).toBe(404);
  });
});
