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

describe("accept-crew-supplier", () => {
  it("accepts with the actor of the session and mails the company that hires", async () => {
    calls.length = 0;
    const { deps, mails } = setup([row("supplier_accepted", "hiring", { actor_name: "Quinten Ooms" })]);
    const res = await (await makeHandle(recording({ code: "ok", notificationIds: [NOTE] }))(post({ connectionId: CONNECTION }), deps)).json();
    expect(res).toEqual({ ok: true, data: { mailed: 1 } });
    expect(calls[0]).toEqual({ actor: "petra-1", input: { connectionId: CONNECTION } });
    expect(mails[0]!.kind).toBe("crew.supplierAccepted");
    expect(mails[0]!.group).toBe("planning");
    expect(mails[0]!.text).toContain("Quinten Ooms van Crew C heeft je uitnodiging geaccepteerd.");
  });

  it("an accepted or ended relation, or Crew leveren off", async () => {
    const { deps } = setup();
    expect((await (await makeHandle(async () => ({ code: "wrong_state" }))(post({ connectionId: CONNECTION }), deps)).json()).error).toEqual({ code: "conflict", reason: "wrong_state" });
    expect((await (await makeHandle(async () => ({ code: "closed" }))(post({ connectionId: CONNECTION }), deps)).json()).error).toEqual({ code: "locked" });
  });

  it("needs a session", async () => {
    const { deps } = setup([], { user: false });
    expect((await makeHandle(async () => ({ code: "ok" }))(post({ connectionId: CONNECTION }), deps)).status).toBe(404);
  });
});
