import { describe, expect, it } from "vitest";
import type { CrewDeps, CrewResult } from "../_shared/crew.ts";
import type { CrewMailRow } from "../_shared/mail/crewMails.ts";
import type { Mail } from "../_shared/mail/send.ts";
import { makeHandle } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const ORG = "11111111-1111-4111-8111-111111111111";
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

describe("invite-crew-supplier", () => {
  it("adds a supplier that works with Kordis, with the actor of the session, and mails its managers", async () => {
    calls.length = 0;
    const { deps, mails, marked } = setup([row("supplier_added", "supplier")]);
    const handle = makeHandle(recording({ code: "ok", connectionId: CONNECTION, known: true, notificationIds: [NOTE] }));
    const res = await (await handle(post({ orgId: ORG, name: " Crew C ", email: " Q@Crew-C.nl " }), deps)).json();
    expect(res).toEqual({ ok: true, data: { connectionId: CONNECTION, mailed: 1 } });
    expect(calls[0]).toEqual({ actor: "petra-1", input: { orgId: ORG, name: "Crew C", email: "q@crew-c.nl" } });
    expect(mails[0]!.kind).toBe("crew.supplierAdded");
    expect(mails[0]!.group).toBe("crew");
    expect(marked).toEqual([NOTE]);
  });

  it("during the pilot an unknown address gets no mail: conflict no_supplier", async () => {
    const { deps, mails } = setup();
    for (const reason of ["no_supplier", "exists", "self"]) {
      const res = await makeHandle(async () => ({ code: reason }))(post({ orgId: ORG, email: "x@y.nl" }), deps);
      expect((await res.json()).error).toEqual({ code: "conflict", reason });
    }
    expect(mails).toHaveLength(0);
  });

  it("refuses an address that is none, and answers in the words of the browser", async () => {
    const { deps } = setup();
    const handle = makeHandle(async () => ({ code: "ok" }));
    expect((await (await handle(post({ orgId: ORG, email: "geen-adres" }), deps)).json()).error).toEqual({ code: "invalid_input", field: "email" });
    for (const [db, browser] of [["not_allowed", "not_found"], ["closed", "locked"], ["invalid", "invalid_input"], ["new_code", "unavailable"]] as const) {
      expect((await (await makeHandle(async () => ({ code: db }))(post({ orgId: ORG, email: "x@y.nl" }), deps)).json()).error.code).toBe(browser);
    }
  });

  it("needs a session", async () => {
    const { deps } = setup([], { user: false });
    expect((await makeHandle(async () => ({ code: "ok" }))(post({ orgId: ORG, email: "x@y.nl" }), deps)).status).toBe(404);
  });
});
