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
const row = (kind: string, audience: "hiring" | "supplier", extra: Partial<CrewMailRow> = {}): CrewMailRow => ({
  notification_id: NOTE, kind, to_email: audience === "hiring" ? "p@bedrijf-a.nl" : "q@crew-c.nl", audience,
  group: audience === "hiring" ? "planning" : "crew", org_name: audience === "hiring" ? "Crew C" : "Bedrijf A bv",
  actor_name: "Petra de Vries", date: null, supplier_connection_id: CONNECTION, agreement_id: null, ...extra,
});
const calls: Array<{ actor: string; input: unknown }> = [];
const recording = (result: CrewResult) => async (actor: string, input: unknown) => {
  calls.push({ actor, input });
  return result;
};

describe("remind-crew-supplier", () => {
  it("Herinner: the supplier hears it again and gets the mail of toegevoegd", async () => {
    calls.length = 0;
    const { deps, mails } = setup([row("supplier_added", "supplier")]);
    const res = await (await makeHandle(recording({ code: "ok", email: "q@crew-c.nl", notificationIds: [NOTE] }))(post({ connectionId: CONNECTION }), deps)).json();
    expect(res).toEqual({ ok: true, data: { mailed: 1 } });
    expect(calls[0]).toEqual({ actor: "petra-1", input: { connectionId: CONNECTION } });
    expect(mails[0]!.kind).toBe("crew.supplierAdded");
  });

  it("once a day: rate_limited with the reason today (status.step.remindLimit)", async () => {
    const { deps, mails } = setup();
    const res = await makeHandle(async () => ({ code: "rate_limited" }))(post({ connectionId: CONNECTION }), deps);
    expect(res.status).toBe(429);
    expect((await res.json()).error).toEqual({ code: "rate_limited", reason: "today" });
    expect(mails).toHaveLength(0);
  });

  it("not an open invitation to a known supplier: conflict wrong_state", async () => {
    const { deps } = setup();
    const res = await makeHandle(async () => ({ code: "wrong_state" }))(post({ connectionId: CONNECTION }), deps);
    expect((await res.json()).error).toEqual({ code: "conflict", reason: "wrong_state" });
    expect((await makeHandle(async () => ({ code: "ok" }))(post({ connectionId: "x" }), deps)).status).toBe(400);
  });
});
