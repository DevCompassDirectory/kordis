import { describe, expect, it } from "vitest";
import type { CrewRequestMailRow } from "../_shared/mail/crewMails.ts";
import type { Mail } from "../_shared/mail/send.ts";
import { type Deps, handle, type Responded } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const TOKEN = "token-voor-sven-0123456789abcdef";
const BOOKING = "33333333-3333-4333-8333-333333333333";
const PROJECT = "44444444-4444-4444-8444-444444444444";

function setup(options: { user?: boolean; result?: Partial<Responded> } = {}) {
  const mails: Mail[] = [];
  const calls: unknown[] = [];
  const deps: Deps = {
    hit: async () => true,
    getUser: async () => (options.user === false ? null : { id: "user-1", email: "sven@rigging.nl" }),
    respond: async (args) => {
      calls.push(args);
      return {
        code: "ok",
        booking_id: BOOKING,
        project_id: PROJECT,
        project_name: "Zomerfestival",
        worker_name: "Sven de Vries",
        recipients: ["petra@podium.nl"],
        ...options.result,
      };
    },
    send: async (mail) => {
      mails.push(mail);
      return { sent: true };
    },
    origins: [ORIGIN],
    now: () => new Date("2026-12-22T10:00:00Z"),
  };
  return { deps, mails, calls };
}

const post = (body: unknown) => new Request("https://f/respond-to-booking", { method: "POST", headers: { origin: ORIGIN }, body: JSON.stringify(body) });

describe("respond-to-booking", () => {
  it("accepteren vraagt een sessie", async () => {
    const { deps, calls } = setup({ user: false });
    expect((await (await handle(post({ action: "accept", token: TOKEN }), deps)).json()).error.code).toBe("not_found");
    expect(calls).toHaveLength(0);
  });

  it("afwijzen kan met alleen de link, met een reden", async () => {
    const { deps, calls, mails } = setup({ user: false });
    const body = await (await handle(post({ action: "decline", token: TOKEN, reason: "Andere klus" }), deps)).json();
    expect(body.data).toEqual({ bookingId: BOOKING });
    expect(calls[0]).toMatchObject({ userId: null, bookingId: null, action: "decline", reason: "Andere klus" });
    expect(mails[0]!.subject).toBe("Sven de Vries heeft de klus op Zomerfestival afgewezen");
    expect(mails[0]!.text).not.toContain("Andere klus");
  });

  it("in de app afwijzen vraagt een sessie", async () => {
    const { deps, calls } = setup({ user: false });
    expect((await (await handle(post({ action: "decline", bookingId: BOOKING }), deps)).json()).error.code).toBe("not_found");
    expect(calls).toHaveLength(0);
  });

  it("accepteren: het bedrijf krijgt een mail met een knop naar het project, zonder bedrag", async () => {
    const { deps, mails } = setup();
    await handle(post({ action: "accept", token: TOKEN }), deps);
    expect(mails[0]!.to).toBe("petra@podium.nl");
    expect(mails[0]!.subject).toBe("Sven de Vries heeft de klus op Zomerfestival geaccepteerd");
    expect(mails[0]!.text).toContain(`${ORIGIN}/projecten/${PROJECT}/team`);
    expect(mails[0]!.text).not.toMatch(/€|\d+,\d{2}/);
  });

  it("wie later op het project komt, krijgt het verzoek om te tekenen met een eigen link", async () => {
    const { deps, mails } = setup();
    const issued: string[] = [];
    deps.pendingSignatures = async () => ["req-1"];
    deps.issueSignature = async (requestId) => {
      issued.push(requestId);
      return { code: "ok", email: "sven@rigging.nl", title: "Huisreglement", orgName: "Podium Noord" };
    };
    deps.newToken = () => "teken-link-0123456789abcdef";
    await handle(post({ action: "accept", token: TOKEN }), deps);
    expect(issued).toEqual(["req-1"]);
    expect(mails.map((m) => m.to)).toEqual(["petra@podium.nl", "sven@rigging.nl"]);
    expect(mails[1]!.text).toContain(`${ORIGIN}/ondertekenen/teken-link-0123456789abcdef`);
  });

  it.each([
    ["no_worker_account", "conflict", "no_worker_account"],
    ["conflict", "conflict", "turn"],
    ["wrong_account", "wrong_account", undefined],
    ["token_used", "token_used", undefined],
  ])("%s wordt %s", async (code, expected, reason) => {
    const { deps, mails } = setup({ result: { code, booking_id: null } });
    const error = (await (await handle(post({ action: "accept", token: TOKEN }), deps)).json()).error;
    expect(error.code).toBe(expected);
    expect(error.reason).toBe(reason);
    expect(mails).toHaveLength(0);
  });

  it("een link die niet klopt", async () => {
    const { deps } = setup();
    expect((await (await handle(post({ action: "accept", token: "kort" }), deps)).json()).error.code).toBe("token_invalid");
  });

  describe("een klus van een zzp'er onder een crew-aanvraag", () => {
    const REQUEST = "55555555-5555-4555-8555-555555555555";
    const row: CrewRequestMailRow = {
      notification_id: "n-declined", kind: "job_declined", to_email: "qo@crew-c.nl", audience: "supplier", group: "crew",
      org_name: "Podium Noord", actor_name: null, person_name: "Sven de Vries", project_id: PROJECT, project_name: "Zomerfestival",
      crew_request_id: REQUEST, first_day: "2027-03-03", last_day: "2027-03-04", shifts: [],
    };
    const names: CrewRequestMailRow = {
      ...row, notification_id: "n-names", kind: "crew_request_names", to_email: "petra@podium.nl", audience: "hiring",
      group: "planning", org_name: "Crew C", person_name: null,
    };
    const crew = (ids: string[]) => ({
      recipients: ["qo@crew-c.nl"], crew_request_id: REQUEST, client_name: "Podium Noord", notification_ids: ids,
    });

    it("afwijzen: de leverancier krijgt mail.crew.jobDeclined naar de aanvraag, niet de gewone mail", async () => {
      const { deps, mails } = setup({ user: false, result: crew(["n-declined"]) });
      const marked: string[] = [];
      deps.requestRows = async (ids) => [row, names].filter((r) => ids.includes(r.notification_id));
      deps.markMailed = async (id) => void marked.push(id);
      const body = await (await handle(post({ action: "decline", token: TOKEN }), deps)).json();
      expect(body.data).toEqual({ bookingId: BOOKING, crewRequestId: REQUEST });
      expect(mails.map((m) => [m.kind, m.to, m.group])).toEqual([["crew.jobDeclined", "qo@crew-c.nl", "crew"]]);
      expect(mails[0]!.text).toContain(`${ORIGIN}/aanvragen/${REQUEST}`);
      expect(marked).toEqual(["n-declined"]);
    });

    it("accepteren: de leverancier krijgt mail.crew.jobAccepted naar de aanvraag, het bedrijf de namen", async () => {
      const { deps, mails } = setup({ result: crew(["n-accepted", "n-names"]) });
      deps.requestRows = async (ids) => [row, names].filter((r) => ids.includes(r.notification_id));
      await handle(post({ action: "accept", token: TOKEN }), deps);
      expect(mails.map((m) => [m.kind, m.to, m.group])).toEqual([
        ["crew.jobAccepted", "qo@crew-c.nl", "crew"],
        ["crew.names", "petra@podium.nl", "planning"],
      ]);
      expect(mails[0]!.subject).toBe("Sven de Vries heeft de klus op Zomerfestival geaccepteerd");
      expect(mails[0]!.text).toContain(`${ORIGIN}/aanvragen/${REQUEST}`);
      expect(mails[0]!.text).toContain("In de aanvraag van Podium Noord staat Sven de Vries nu op de plek.");
      expect(mails[0]!.text).toContain(`Aanvraag bekijken: ${ORIGIN}/aanvragen/${REQUEST}`);
      expect(mails[0]!.text).not.toContain("/projecten/");
      expect(mails[0]!.text).not.toContain("Naar het project");
    });
  });
});
