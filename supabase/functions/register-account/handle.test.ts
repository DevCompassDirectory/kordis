import { describe, expect, it } from "vitest";
import { legalDocuments } from "../_shared/legal.ts";
import type { Mail } from "../_shared/mail/send.ts";
import { tokenHash } from "../_shared/token.ts";
import { type AcceptedIntro, type CheckedInvite, type CreatedUser, type Deps, handle, MAX_REGISTER_PER_HOUR, type RegisterArgs } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const INVITE = "uitnodiging-voor-de-wit-0123456789";

function setup(options: { taken?: string[]; create?: CreatedUser; registerCode?: string; registerThrows?: boolean; checkThrows?: boolean; mode?: Deps["mode"]; invite?: Partial<CheckedInvite> } = {}) {
  const mails: Mail[] = [];
  const registered: RegisterArgs[] = [];
  const deleted: string[] = [];
  const created: string[] = [];
  const checked: string[] = [];
  const accepted: string[] = [];
  const counts = new Map<string, number>();
  let inviteHash = "";
  void tokenHash(INVITE).then((hash) => (inviteHash = hash));
  const deps: Deps = {
    hit: async (key, action, max) => {
      const n = (counts.get(key + action) ?? 0) + 1;
      counts.set(key + action, n);
      return n <= max;
    },
    checkInvite: async (hash) => (hash === inviteHash ? { code: "ok", email: "mark@dewit.nl", ...options.invite } : { code: "token_invalid", email: null }),
    acceptIntro: async (userId): Promise<AcceptedIntro> => {
      accepted.push(userId);
      return { code: "ok", connection_id: "conn-1", side: "hiring_org", sender_email: "planner@bedrijf.nl", accepter_name: "Mark de Wit" };
    },
    emailTaken: async (email) => (options.taken ?? []).includes(email),
    createUser: async (email) => {
      created.push(email);
      return options.create ?? { ok: true, id: "user-1", tokenHash: "pkce_hash_0123456789" };
    },
    register: async (args) => {
      registered.push(args);
      if (options.registerThrows) throw new Error("database");
      return { code: options.registerCode ?? "ok", org_id: "org-1" };
    },
    deleteUser: async (id) => {
      deleted.push(id);
    },
    send: async (mail) => {
      mails.push(mail);
      return { sent: true };
    },
    checkNumber: async (actor, orgId) => {
      checked.push(`${actor}:${orgId}`);
      if (options.checkThrows) throw new Error("kvk");
    },
    origins: [ORIGIN],
    mode: options.mode ?? "invite_only",
    now: () => new Date("2026-12-20T10:00:00Z"),
  };
  return { deps, mails, registered, deleted, created, checked, accepted };
}

const company = (extra: Record<string, unknown> = {}) => ({
  action: "register",
  kind: "company",
  invite: INVITE,
  firstName: "Mark",
  lastName: "de Wit",
  email: "mark@dewit.nl",
  password: "Paars tapijt op de bühne 7",
  orgName: "De Wit Producties",
  country: "NL",
  registrationNumber: "1234 5678",
  acceptTerms: true,
  acceptDpa: true,
  acceptPilot: true,
  ...extra,
});

const call = (body: unknown, ip = "192.0.2.1") =>
  new Request("https://example.supabase.co/functions/v1/register-account", {
    method: "POST",
    headers: { "content-type": "application/json", origin: ORIGIN, "x-forwarded-for": ip },
    body: JSON.stringify(body),
  });

const answer = async (response: Response) => ({ status: response.status, body: (await response.json()) as Record<string, unknown> });

describe("register-account", () => {
  it("makes the account with the versions of the server, and sends our mail with a link to C4", async () => {
    const { deps, mails, registered } = setup();
    await new Promise((r) => setTimeout(r, 0));
    const { status } = await answer(await handle(call(company({ version: "verzonnen" })), deps));
    expect(status).toBe(200);
    expect(registered[0]).toMatchObject({
      kind: "company",
      countryCode: "NL",
      registrationKind: "kvk",
      registrationNumber: "12345678",
      versions: { terms: legalDocuments.terms.version, privacy: legalDocuments.privacy.version, dpa: legalDocuments.dpa.version, pilot: legalDocuments.pilot.version },
      ip: "192.0.2.1",
    });
    expect(registered[0]!.inviteHash).toBe(await tokenHash(INVITE));
    expect(mails[0]).toMatchObject({ kind: "auth.confirm", to: "mark@dewit.nl" });
    expect(mails[0]!.html).toContain(`${ORIGIN}/e-mail-bevestigen?token_hash=pkce_hash_0123456789`);
  });

  it("checks a Dutch number at the KvK right after registering; a failing check changes nothing", async () => {
    const nl = setup({ checkThrows: true });
    expect((await answer(await handle(await call(company()), nl.deps))).status).toBe(200);
    expect(nl.checked).toEqual(["user-1:org-1"]);
    const be = setup();
    await handle(await call(company({ country: "BE", registrationNumber: "0123456789" })), be.deps);
    expect(be.checked).toEqual([]);
  });

  it("lets the country decide which number counts", async () => {
    const cases: Array<[Record<string, unknown>, Partial<RegisterArgs>]> = [
      [{ country: "BE", registrationNumber: "BE 0123.456.789" }, { countryCode: "BE", registrationKind: "kbo", registrationNumber: "0123456789" }],
      [{ country: "DE", registrationNumber: "DE123456789", tradeRegisterNumber: "HRB 1234" }, { countryCode: "DE", registrationKind: "ust_id", tradeRegisterNumber: "HRB1234" }],
      [{ country: "DE", registrationNumber: "12/345/67890" }, { countryCode: "DE", registrationKind: "tax_number", tradeRegisterNumber: null }],
      [{ country: "other", registrationNumber: "B12345678", vatNumber: "ESB12345678" }, { countryCode: "ZZ", registrationKind: "other", vatNumber: "ESB12345678" }],
    ];
    for (const [extra, expected] of cases) {
      const { deps, registered } = setup();
      await new Promise((r) => setTimeout(r, 0));
      expect((await handle(call(company(extra)), deps)).status).toBe(200);
      expect(registered[0]).toMatchObject(expected);
    }
    const { deps } = setup();
    expect(await answer(await handle(call(company({ registrationNumber: "1234567" })), deps))).toMatchObject({ status: 400, body: { error: { code: "invalid_input", field: "registrationNumber", reason: "kvk" } } });
    expect(await answer(await handle(call(company({ country: "BE", registrationNumber: "12345678" })), deps))).toMatchObject({ body: { error: { reason: "kbo" } } });
  });

  it("answers the same for an address that has an account, and sends the mail that says so", async () => {
    const { deps, mails, created } = setup({ taken: ["mark@dewit.nl"] });
    await new Promise((r) => setTimeout(r, 0));
    const response = await answer(await handle(call(company()), deps));
    expect(response).toEqual({ status: 200, body: { ok: true, data: {} } });
    expect(created).toEqual([]);
    expect(mails[0]).toMatchObject({ kind: "auth.exists", to: "mark@dewit.nl" });
    expect(mails[0]!.html).toContain(`${ORIGIN}/inloggen`);
  });

  it("removes the user again when the database step fails, and keeps the invitation", async () => {
    for (const option of [{ registerThrows: true }, { registerCode: "token_used" }]) {
      const { deps, deleted, mails } = setup(option);
      await new Promise((r) => setTimeout(r, 0));
      const response = await handle(call(company()), deps);
      expect(response.status).toBeGreaterThanOrEqual(400);
      expect(deleted).toEqual(["user-1"]);
      expect(mails).toEqual([]);
    }
  });

  it("asks for an invitation during the pilot, for the address it was sent to", async () => {
    const { deps, created } = setup();
    await new Promise((r) => setTimeout(r, 0));
    expect(await answer(await handle(call(company({ invite: undefined })), deps))).toMatchObject({ status: 404, body: { error: { code: "token_invalid" } } });
    expect(await answer(await handle(call(company({ invite: "een-ander-token-0123" })), deps))).toMatchObject({ body: { error: { code: "token_invalid" } } });
    expect(await answer(await handle(call(company({ email: "iemand@anders.nl" })), deps))).toMatchObject({ body: { error: { code: "token_invalid" } } });
    expect(await answer(await handle(call(company({ kind: "sole_trader" })), deps))).toMatchObject({ body: { error: { code: "token_invalid" } } });
    expect(created).toEqual([]);
  });

  it("lets a zzp'er who applied for the pilot in as zzp'er, with the pilot agreement", async () => {
    const { deps, registered } = setup({ invite: { purpose: "pilot_invite", kind: "sole_trader" } });
    await new Promise((r) => setTimeout(r, 0));
    expect(await answer(await handle(call(company()), deps))).toMatchObject({ body: { error: { code: "token_invalid" } } });
    const worker = company({ kind: "sole_trader", acceptDpa: undefined });
    expect((await handle(call(worker), deps)).status).toBe(200);
    expect(registered[0]!.versions).toEqual({ terms: legalDocuments.terms.version, privacy: legalDocuments.privacy.version, pilot: legalDocuments.pilot.version });
  });

  it("lets a zzp'er in with an invitation to meet from a company, and says yes to it", async () => {
    const { deps, registered, accepted, mails } = setup({ invite: { purpose: "intro_invite", kind: "sole_trader" } });
    await new Promise((r) => setTimeout(r, 0));
    expect(await answer(await handle(call({ action: "check", invite: INVITE }), deps))).toEqual({
      status: 200,
      body: { ok: true, data: { email: "mark@dewit.nl", kind: "sole_trader", pilot: false } },
    });
    const worker = company({ kind: "sole_trader", acceptDpa: undefined, acceptPilot: undefined });
    expect((await handle(call(worker), deps)).status).toBe(200);
    expect(registered[0]!.versions).toEqual({ terms: legalDocuments.terms.version, privacy: legalDocuments.privacy.version });
    expect(accepted).toEqual(["user-1"]);
    expect(mails.map((m) => m.to)).toEqual(["mark@dewit.nl", "planner@bedrijf.nl"]);
  });

  it("lets a new zzp'er in with the link of his job, without the pilot and without saying yes to the job", async () => {
    const { deps, registered, accepted } = setup({ invite: { purpose: "booking_invite", kind: "sole_trader" } });
    await new Promise((r) => setTimeout(r, 0));
    expect(await answer(await handle(call({ action: "check", invite: INVITE }), deps))).toEqual({
      status: 200,
      body: { ok: true, data: { email: "mark@dewit.nl", kind: "sole_trader", pilot: false } },
    });
    const worker = company({ kind: "sole_trader", acceptDpa: undefined, acceptPilot: undefined });
    expect((await handle(call(worker), deps)).status).toBe(200);
    expect(registered[0]!.versions).toEqual({ terms: legalDocuments.terms.version, privacy: legalDocuments.privacy.version });
    expect(accepted).toEqual([]);
  });

  it("needs every acceptance that belongs to the account", async () => {
    const { deps } = setup();
    await new Promise((r) => setTimeout(r, 0));
    for (const [field, extra] of [["acceptTerms", { acceptTerms: false }], ["acceptDpa", { acceptDpa: undefined }], ["acceptPilot", { acceptPilot: false }]] as const) {
      expect(await answer(await handle(call(company(extra)), deps))).toMatchObject({ status: 400, body: { error: { code: "invalid_input", field } } });
    }
  });

  it("lets a sole trader in without an invitation once registering is open, without the processing agreement", async () => {
    const { deps, registered } = setup({ mode: "open" });
    const worker = company({ kind: "sole_trader", invite: undefined, acceptDpa: undefined, acceptPilot: undefined });
    expect((await handle(call(worker), deps)).status).toBe(200);
    expect(registered[0]!.versions).toEqual({ terms: legalDocuments.terms.version, privacy: legalDocuments.privacy.version });
    expect(registered[0]!.inviteHash).toBeNull();
  });

  it("checks an invitation and gives only its address", async () => {
    const { deps } = setup();
    await new Promise((r) => setTimeout(r, 0));
    expect(await answer(await handle(call({ action: "check", invite: INVITE }), deps))).toEqual({ status: 200, body: { ok: true, data: { email: "mark@dewit.nl", kind: "company", pilot: true } } });
    expect(await answer(await handle(call({ action: "check", invite: "onbekend-token-1234" }), deps))).toMatchObject({ status: 404, body: { error: { code: "token_invalid" } } });
  });

  it("counts the attempts per sender", async () => {
    const { deps } = setup({ taken: ["mark@dewit.nl"] });
    await new Promise((r) => setTimeout(r, 0));
    for (let i = 0; i < MAX_REGISTER_PER_HOUR; i++) await handle(call(company()), deps);
    expect(await answer(await handle(call(company()), deps))).toMatchObject({ status: 429, body: { error: { code: "rate_limited" } } });
  });
});
