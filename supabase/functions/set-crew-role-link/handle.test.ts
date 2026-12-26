import { describe, expect, it } from "vitest";
import type { CrewDeps, CrewResult } from "../_shared/crew.ts";
import type { CrewRequestMailRow } from "../_shared/mail/crewMails.ts";
import type { Mail } from "../_shared/mail/send.ts";
import { makeHandle } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const ROLE = "44444444-4444-4444-8444-444444444444";
const ORG = "88888888-8888-4888-8888-888888888888";
const OWN_ROLE = "99999999-9999-4999-8999-999999999999";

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

describe("set-crew-role-link", () => {
  it("calls the database with the actor and gives back the answer, without the notification ids", async () => {
    calls.length = 0;
    const { deps } = setup([]);
    const res = await (await makeHandle(recording({ code: "ok" }))(post({ supplierOrgId: ORG, clientRoleId: ROLE, ownRoleId: OWN_ROLE }), deps)).json();
    expect(res).toEqual({ ok: true, data: { mailed: 0 } });
    expect(calls[0]).toEqual({ actor: "petra-1", input: { supplierOrgId: ORG, clientRoleId: ROLE, ownRoleId: OWN_ROLE } });
  });

  it("not yours is not_found; a role that does not fit is invalid_input", async () => {
    const { deps } = setup();
    expect((await makeHandle(async () => ({ code: "not_allowed" }))(post({ supplierOrgId: ORG, clientRoleId: ROLE, ownRoleId: OWN_ROLE }), deps)).status).toBe(404);
    expect((await (await makeHandle(async () => ({ code: "invalid" }))(post({ supplierOrgId: ORG, clientRoleId: ROLE, ownRoleId: OWN_ROLE }), deps)).json()).error).toEqual({ code: "invalid_input" });
  });

  it("without a session there is nothing; a wrong input is invalid_input with the field, without a call", async () => {
    calls.length = 0;
    const { deps } = setup([], { user: false });
    expect((await makeHandle(recording({ code: "ok" }))(post({ supplierOrgId: ORG, clientRoleId: ROLE, ownRoleId: OWN_ROLE }), deps)).status).toBe(404);
    const res = await (await makeHandle(recording({ code: "ok" }))(post({ supplierOrgId: ORG, clientRoleId: ROLE }), setup().deps)).json();
    expect(res.error).toEqual({ code: "invalid_input", field: "ownRoleId" });
    expect(calls).toHaveLength(0);
  });
});
