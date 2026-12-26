import { describe, expect, it } from "vitest";
import type { CrewDeps, CrewResult } from "../_shared/crew.ts";
import type { CrewMailRow } from "../_shared/mail/crewMails.ts";
import type { Mail } from "../_shared/mail/send.ts";
import { makeHandle } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const CONNECTION = "22222222-2222-4222-8222-222222222222";
const AGREEMENT = "33333333-3333-4333-8333-333333333333";
const ROLE = "44444444-4444-4444-8444-444444444444";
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

const proposal = {
  connectionId: CONNECTION,
  validFrom: "2027-01-01",
  validUntil: "2027-12-31",
  rates: [{ workRoleId: ROLE, rateCents: 3500, rateUnit: "hour" }],
  surcharges: { surcharge_evening_pct: 125 },
  note: "Zoals besproken",
};

describe("propose-crew-agreement", () => {
  it("the first proposal of the company: the supplier gets a mail without the rates", async () => {
    calls.length = 0;
    const { deps, mails } = setup([row("supplier_proposed", "supplier", { agreement_id: AGREEMENT })]);
    const handle = makeHandle(recording({ code: "ok", agreementId: AGREEMENT, proposalId: NOTE, notificationIds: [NOTE] }));
    const res = await (await handle(post(proposal), deps)).json();
    expect(res).toEqual({ ok: true, data: { agreementId: AGREEMENT, mailed: 1 } });
    expect(calls[0]).toEqual({ actor: "petra-1", input: proposal });
    expect(mails[0]!.kind).toBe("crew.agreementProposed");
    expect(mails[0]!.text).toContain(`afspraak=${AGREEMENT}`);
    expect(mails[0]!.text).not.toMatch(/3500|35,00|125|€/);
  });

  it("a counter on the open agreement mails agreementCounter", async () => {
    const { deps, mails } = setup([row("supplier_countered", "hiring", { agreement_id: AGREEMENT })]);
    const { connectionId: _, ...rest } = proposal;
    const handle = makeHandle(async () => ({ code: "ok", agreementId: AGREEMENT, notificationIds: [NOTE] }));
    expect((await handle(post({ ...rest, agreementId: AGREEMENT }), deps)).status).toBe(200);
    expect(mails[0]!.kind).toBe("crew.agreementCounter");
  });

  it("refuses what is not a proposal", async () => {
    const { deps } = setup();
    const handle = makeHandle(async () => ({ code: "ok" }));
    const error = async (body: unknown) => (await (await handle(post(body), deps)).json()).error;
    expect(await error({ ...proposal, agreementId: AGREEMENT })).toEqual({ code: "invalid_input", field: "connectionId" });
    expect(await error({ ...proposal, validUntil: "2027-01-01" })).toEqual({ code: "invalid_input", field: "validUntil" });
    expect(await error({ ...proposal, rates: [] })).toMatchObject({ code: "invalid_input", field: "rates" });
    expect(await error({ ...proposal, rates: [{ workRoleId: ROLE, rateCents: 28000, rateUnit: "day" }] })).toMatchObject({ code: "invalid_input", field: "rates" });
    expect(await error({ ...proposal, rates: [{ workRoleId: ROLE, rateCents: 35.5, rateUnit: "hour" }] })).toMatchObject({ code: "invalid_input" });
    expect(await error({ ...proposal, rates: [proposal.rates[0], proposal.rates[0]] })).toMatchObject({ code: "invalid_input", field: "rates" });
    expect(await error({ ...proposal, surcharges: { surcharge_evening_pct: 90 } })).toMatchObject({ code: "invalid_input", field: "surcharges" });
    expect(await error({ ...proposal, surcharges: { price: 1 } })).toMatchObject({ code: "invalid_input", field: "surcharges" });
  });

  it("a rate per day has the hours of a day", async () => {
    const { deps } = setup();
    const body = { ...proposal, rates: [{ workRoleId: ROLE, rateCents: 28000, rateUnit: "day", hoursPerDay: 8 }] };
    expect((await makeHandle(async () => ({ code: "ok", agreementId: AGREEMENT }))(post(body), deps)).status).toBe(200);
  });

  it("the turn, an open proposal and an overlap in the words of the page", async () => {
    const { deps } = setup();
    for (const reason of ["not_your_turn", "open_proposal", "overlap", "not_active", "wrong_state"]) {
      expect((await (await makeHandle(async () => ({ code: reason }))(post(proposal), deps)).json()).error).toEqual({ code: "conflict", reason });
    }
  });
});
