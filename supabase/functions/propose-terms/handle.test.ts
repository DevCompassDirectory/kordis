import { describe, expect, it } from "vitest";
import type { Mail } from "../_shared/mail/send.ts";
import { type Deps, handle, type Proposed } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const CONNECTION = "22222222-2222-4222-8222-222222222222";
const AGREEMENT = "33333333-3333-4333-8333-333333333333";

function setup(options: { user?: boolean; result?: Partial<Proposed> } = {}) {
  const mails: Mail[] = [];
  const calls: unknown[] = [];
  const deps: Deps = {
    getUser: async () => (options.user === false ? null : { id: "planner-1", email: "petra@podium.nl" }),
    hit: async () => true,
    call: async (actor, input) => {
      calls.push({ actor, input });
      return {
        code: "ok",
        agreement_id: AGREEMENT,
        proposal_id: "p-1",
        connection_id: CONNECTION,
        recipient_side: "worker",
        recipients: ["sven@rigging.nl"],
        sender_name: "Petra Jansen",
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

const post = (body: unknown) =>
  new Request("https://f/propose-terms", { method: "POST", headers: { origin: ORIGIN, authorization: "Bearer jwt" }, body: JSON.stringify(body) });

const terms = { rate_cents: 4500, rate_unit: "hour" };

describe("propose-terms", () => {
  it("zonder sessie is er niets", async () => {
    const { deps, calls } = setup({ user: false });
    const response = await handle(post({ connectionId: CONNECTION, name: "Bouwer", effectiveFrom: "2027-01-05", terms }), deps);
    expect((await response.json()).error.code).toBe("not_found");
    expect(calls).toHaveLength(0);
  });

  it("een voorstel gaat naar de database en de andere kant krijgt een mail zonder prijs", async () => {
    const { deps, mails, calls } = setup();
    const response = await handle(post({ connectionId: CONNECTION, name: "Bouwer", effectiveFrom: "2027-01-05", terms }), deps);
    expect(response.status).toBe(200);
    expect((await response.json()).data).toMatchObject({ agreementId: AGREEMENT, proposalId: "p-1" });
    expect(calls[0]).toMatchObject({ actor: "planner-1", input: { connectionId: CONNECTION, terms } });
    expect(mails).toHaveLength(1);
    expect(mails[0]!.to).toBe("sven@rigging.nl");
    expect(mails[0]!.subject).toBe("Petra Jansen doet een voorstel voor een vaste afspraak");
    expect(mails[0]!.text).toContain(`${ORIGIN}/opdrachtgevers/${CONNECTION}`);
    expect(mails[0]!.text).not.toMatch(/45|€/);
  });

  it("de mail naar het bedrijf opent de persoon in het netwerk", async () => {
    const { deps, mails } = setup({ result: { recipient_side: "hiring_org", recipients: ["a@b.nl", "c@d.nl"] } });
    await handle(post({ agreementId: AGREEMENT, terms }), deps);
    expect(mails.map((m) => m.to)).toEqual(["a@b.nl", "c@d.nl"]);
    expect(mails[0]!.text).toContain(`${ORIGIN}/netwerk/${CONNECTION}`);
  });

  it("precies een van relatie en afspraak, en precies een van waarden en eigen voorwaarden", async () => {
    const { deps, calls } = setup();
    for (const body of [
      { terms },
      { connectionId: CONNECTION, agreementId: AGREEMENT, terms },
      { connectionId: CONNECTION, name: "X", effectiveFrom: "2027-01-05" },
      { connectionId: CONNECTION, terms, ownTermsId: AGREEMENT },
    ]) {
      expect((await (await handle(post(body), deps)).json()).error.code).toBe("invalid_input");
    }
    expect(calls).toHaveLength(0);
  });

  it("de rollen gaan mee, en meer dan vijftig of geen id wordt geweigerd", async () => {
    const { deps, calls } = setup();
    const role = "55555555-5555-4555-8555-555555555555";
    await handle(post({ connectionId: CONNECTION, name: "Podiumbouw", effectiveFrom: "2027-01-05", terms, workRoleIds: [role] }), deps);
    expect(calls[0]).toMatchObject({ input: { workRoleIds: [role] } });
    for (const workRoleIds of [["geen-id"], Array.from({ length: 51 }, () => role)]) {
      const response = await handle(post({ connectionId: CONNECTION, name: "X", effectiveFrom: "2027-01-05", terms, workRoleIds }), deps);
      expect((await response.json()).error.code).toBe("invalid_input");
    }
    expect(calls).toHaveLength(1);
  });

  it("de beurt is aan de ander: conflict, en geen mail", async () => {
    const { deps, mails } = setup({ result: { code: "conflict" } });
    const response = await handle(post({ agreementId: AGREEMENT, terms }), deps);
    expect(response.status).toBe(409);
    expect((await response.json()).error).toMatchObject({ code: "conflict", reason: "turn" });
    expect(mails).toHaveLength(0);
  });

  it("niet mogen en niet bestaan geven hetzelfde antwoord", async () => {
    for (const code of ["not_found", "not_allowed"]) {
      const { deps } = setup({ result: { code } });
      expect((await (await handle(post({ connectionId: CONNECTION, name: "X", effectiveFrom: "2027-01-05", terms }), deps)).json()).error.code).toBe("not_found");
    }
  });
  it("bij een klus: de zzp'er stelt voor, het bedrijf krijgt een mail met een knop naar het project, zonder bedrag", async () => {
    const { deps, mails, calls } = setup({
      result: { booking_id: "b-1", connection_id: null, recipient_side: null, side: "worker", project_id: "pr-1", project_name: "Zomerfestival", recipients: ["petra@podium.nl"], sender_name: "Sven de Vries" },
    });
    const body = (await (await handle(post({ bookingId: "44444444-4444-4444-8444-444444444444", terms, note: "Mijn prijs" }), deps)).json()).data;
    expect(body.bookingId).toBe("b-1");
    expect((calls[0] as { input: { bookingId: string } }).input.bookingId).toBe("44444444-4444-4444-8444-444444444444");
    expect(mails[0]!.subject).toBe("Sven de Vries stelt andere afspraken voor bij Zomerfestival");
    expect(mails[0]!.text).toContain(`${ORIGIN}/projecten/pr-1/team`);
    expect(mails[0]!.text).not.toContain("45");
  });

  it("bij een klus: het bedrijf stelt terug voor, de zzp'er krijgt een knop naar zijn klus", async () => {
    const { deps, mails } = setup({
      result: { booking_id: "b-1", connection_id: null, recipient_side: null, side: "hiring_org", project_id: "pr-1", project_name: "Zomerfestival", recipients: ["sven@rigging.nl"], sender_name: "Podium" },
    });
    await handle(post({ bookingId: "44444444-4444-4444-8444-444444444444", terms }), deps);
    expect(mails[0]!.text).toContain(`${ORIGIN}/klussen/b-1`);
  });

  it("bij een klus: waarden of een afspraak, niet allebei", async () => {
    const { deps, calls } = setup();
    const error = (await (await handle(post({ bookingId: "44444444-4444-4444-8444-444444444444" }), deps)).json()).error;
    expect(error.code).toBe("invalid_input");
    expect(calls).toHaveLength(0);
  });
});
