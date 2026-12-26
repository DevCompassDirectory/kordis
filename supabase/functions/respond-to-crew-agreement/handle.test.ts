import { describe, expect, it } from "vitest";
import type { CrewDeps, CrewResult } from "../_shared/crew.ts";
import type { CrewMailRow } from "../_shared/mail/crewMails.ts";
import type { Mail } from "../_shared/mail/send.ts";
import { makeHandle } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const CONNECTION = "22222222-2222-4222-8222-222222222222";
const AGREEMENT = "33333333-3333-4333-8333-333333333333";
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

describe("respond-to-crew-agreement", () => {
  it("Bevestigen: both sides get the mail with the first day", async () => {
    calls.length = 0;
    const second = "66666666-6666-4666-8666-666666666666";
    const rows = [
      row("supplier_confirmed", "hiring", { agreement_id: AGREEMENT, date: "2027-01-01" }),
      { ...row("supplier_confirmed", "supplier", { agreement_id: AGREEMENT, date: "2027-01-01" }), notification_id: second },
    ];
    const { deps, mails, marked } = setup(rows);
    const res = await (await makeHandle(recording({ code: "ok", notificationIds: [NOTE, second] }))(post({ agreementId: AGREEMENT, accept: true }), deps)).json();
    expect(res).toEqual({ ok: true, data: { mailed: 2 } });
    expect(calls[0]).toEqual({ actor: "petra-1", input: { agreementId: AGREEMENT, accept: true } });
    expect(mails.map((m) => [m.kind, m.group])).toEqual([["crew.agreementConfirmed", "planning"], ["crew.agreementConfirmed", "crew"]]);
    expect(mails[0]!.text).toContain("De afspraak geldt vanaf 1 januari 2027.");
    expect(marked).toEqual([NOTE, second]);
  });

  it("Afwijzen: no mail", async () => {
    const { deps, mails } = setup();
    const res = await makeHandle(async () => ({ code: "ok", notificationIds: [] }))(post({ agreementId: AGREEMENT, accept: false }), deps);
    expect((await res.json()).data).toEqual({ mailed: 0 });
    expect(mails).toHaveLength(0);
  });

  it("needs the answer, and says when it is not your turn", async () => {
    const { deps } = setup();
    expect((await (await makeHandle(async () => ({ code: "ok" }))(post({ agreementId: AGREEMENT }), deps)).json()).error).toEqual({ code: "invalid_input", field: "accept" });
    expect((await (await makeHandle(async () => ({ code: "not_your_turn" }))(post({ agreementId: AGREEMENT, accept: true }), deps)).json()).error).toEqual({ code: "conflict", reason: "not_your_turn" });
  });
});
