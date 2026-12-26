import { describe, expect, it } from "vitest";
import type { Mail } from "../_shared/mail/send.ts";
import { tokenHash } from "../_shared/token.ts";
import { type CreateInviteArgs, type Deps, handle } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const ORG = "11111111-1111-4111-8111-111111111111";

function setup(options: { user?: boolean; code?: string } = {}) {
  const mails: Mail[] = [];
  const calls: CreateInviteArgs[] = [];
  const deps: Deps = {
    getUser: async () => (options.user === false ? null : { id: "owner-1", email: "mark@dewit.nl" }),
    hit: async () => true,
    createInvite: async (args) => {
      calls.push(args);
      return { code: options.code ?? "ok", org_name: "De Wit Licht", inviter_name: "Mark de Wit", expires_at: "2027-01-03T10:00:00Z" };
    },
    send: async (mail) => {
      mails.push(mail);
      return { sent: true };
    },
    origins: [ORIGIN],
    now: () => new Date("2026-12-20T10:00:00Z"),
    newToken: () => "token-voor-anna-0123456789abcdef",
  };
  return { deps, mails, calls };
}

const post = (body: unknown) =>
  new Request("https://f/invite-member", { method: "POST", headers: { origin: ORIGIN, authorization: "Bearer jwt" }, body: JSON.stringify(body) });

describe("invite-member", () => {
  it("zonder sessie is er niets", async () => {
    const { deps, calls } = setup({ user: false });
    const response = await handle(post({ orgId: ORG, email: "anna@a.nl", role: "planner" }), deps);
    expect((await response.json()).error.code).toBe("not_found");
    expect(calls).toHaveLength(0);
  });

  it("de eigenaar nodigt uit: alleen de hash gaat naar de database, het token alleen in de mail", async () => {
    const { deps, calls, mails } = setup();
    const response = await handle(post({ orgId: ORG, email: " Anna@A.nl ", role: "employee" }), deps);
    expect(await response.json()).toEqual({ ok: true, data: { expiresAt: "2027-01-03T10:00:00Z" } });
    expect(calls[0]).toMatchObject({ actor: "owner-1", orgId: ORG, email: "anna@a.nl", role: "employee" });
    expect(calls[0]!.tokenHash).toBe(await tokenHash("token-voor-anna-0123456789abcdef"));
    expect(mails[0]!.to).toBe("anna@a.nl");
    expect(mails[0]!.text).toContain(`${ORIGIN}/uitnodiging/token-voor-anna-0123456789abcdef`);
    expect(mails[0]!.text).toContain("als medewerker.");
  });

  it("geen eigenaar en al lid geven de code van de database, zonder mail", async () => {
    for (const code of ["not_found", "conflict"]) {
      const { deps, mails } = setup({ code });
      const response = await handle(post({ orgId: ORG, email: "anna@a.nl", role: "planner" }), deps);
      expect((await response.json()).error.code).toBe(code);
      expect(mails).toHaveLength(0);
    }
  });

  it("een medewerker krijgt zijn rollen op het werk mee; dubbel telt een keer", async () => {
    const { deps, calls } = setup();
    const role = "22222222-2222-4222-8222-222222222222";
    await handle(post({ orgId: ORG, email: "anna@a.nl", role: "employee", workRoles: [role, role] }), deps);
    expect(calls[0]!.workRoles).toEqual([role]);
  });

  it("zonder rollen gaat er niets mee, en rollen bij een andere rol dan medewerker worden geweigerd", async () => {
    const { deps, calls } = setup();
    await handle(post({ orgId: ORG, email: "anna@a.nl", role: "employee", workRoles: [] }), deps);
    expect(calls[0]!.workRoles).toBeNull();
    const response = await handle(
      post({ orgId: ORG, email: "piet@a.nl", role: "planner", workRoles: ["22222222-2222-4222-8222-222222222222"] }),
      deps,
    );
    expect((await response.json()).error).toEqual({ code: "invalid_input", field: "workRoles" });
    expect(calls).toHaveLength(1);
  });

  it("eigenaar is geen rol om uit te nodigen", async () => {
    const { deps, calls } = setup();
    const response = await handle(post({ orgId: ORG, email: "anna@a.nl", role: "owner" }), deps);
    expect((await response.json()).error).toEqual({ code: "invalid_input", field: "role" });
    expect(calls).toHaveLength(0);
  });

  it("een crewlid: de rol crew met zijn rollen, en mail.invite.crew met de dag tot wanneer de link geldt", async () => {
    const { deps, calls, mails } = setup();
    const role = "22222222-2222-4222-8222-222222222222";
    const response = await handle(post({ orgId: ORG, email: "quinten@crew.nl", role: "crew", workRoles: [role] }), deps);
    expect((await response.json()).ok).toBe(true);
    expect(calls[0]).toMatchObject({ role: "crew", workRoles: [role] });
    expect(mails[0]!.kind).toBe("invite.crew");
    expect(mails[0]!.subject).toBe("Mark de Wit nodigt je uit als crewlid van De Wit Licht");
    expect(mails[0]!.text).toContain(`Uitnodiging bekijken: ${ORIGIN}/uitnodiging/token-voor-anna-0123456789abcdef\n\nDeze link is geldig tot 3 januari 2027.`);
    expect(mails[0]!.html).toContain("Deze link is geldig tot 3 januari 2027.");
    expect(mails[0]!.group).toBeUndefined();
  });

  it("de naam van Iemand nieuw gaat mee; zonder naam is hij leeg", async () => {
    const { deps, calls } = setup();
    await handle(post({ orgId: ORG, email: "quinten@crew.nl", role: "crew", name: "  Quinten de Vries " }), deps);
    await handle(post({ orgId: ORG, email: "piet@a.nl", role: "planner" }), deps);
    expect(calls[0]!.name).toBe("Quinten de Vries");
    expect(calls[1]!.name).toBeNull();
  });
});
