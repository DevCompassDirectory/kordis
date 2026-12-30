import { describe, expect, it } from "vitest";
import type { Mail } from "../_shared/mail/send.ts";
import { type Deps, handle, type InviteView, type MailFacts } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const TOKEN = "uitnodiging-anna-0123456789abcdef";
const open: InviteView = {
  code: "ok",
  purpose: "org_invite",
  email: "anna@a.nl",
  role: "planner",
  orgName: "De Wit Licht",
  inviterName: "Mark de Wit",
  expiresAt: "2027-01-03T10:00:00Z",
  usedAt: null,
  hasAccount: false,
};

function setup(
  options: {
    view?: InviteView;
    user?: { id: string; email: string } | null;
    acceptCode?: string;
    created?: Awaited<ReturnType<Deps["createUser"]>>;
    decline?: MailFacts;
    request?: MailFacts;
  } = {},
) {
  const mails: Mail[] = [];
  const accepted: Array<[string, string | null, string | null]> = [];
  const created: string[] = [];
  const deleted: string[] = [];
  const deps: Deps = {
    hit: async () => true,
    getUser: async () => options.user ?? null,
    view: async () => options.view ?? open,
    accept: async (_hash, userId, firstName, lastName) => {
      accepted.push([userId, firstName, lastName]);
      return { code: options.acceptCode ?? "ok", member_org: "org-1" };
    },
    decline: async () => options.decline ?? { code: "ok", email: "anna@a.nl", ownerEmail: "mark@dewit.nl" },
    request: async () => options.request ?? { code: "ok", sent: true, email: "anna@a.nl", ownerEmail: "mark@dewit.nl" },
    createUser: async (email) => {
      created.push(email);
      return options.created ?? { ok: true, id: "new-user" };
    },
    deleteUser: async (id) => {
      deleted.push(id);
    },
    send: async (mail) => {
      mails.push(mail);
      return { sent: true };
    },
    origins: [ORIGIN],
    now: () => new Date("2026-12-20T10:00:00Z"),
  };
  return { deps, mails, accepted, created, deleted };
}

const post = (body: unknown) => new Request("https://f/accept-org-invite", { method: "POST", headers: { origin: ORIGIN }, body: JSON.stringify(body) });
const json = async (response: Response) =>
  (await response.json()) as { ok: boolean; data?: Record<string, unknown>; error?: { code: string; field?: string; reason?: string } };

describe("accept-org-invite: bekijken", () => {
  it("een open uitnodiging geeft wat D1 toont", async () => {
    const { deps } = setup();
    expect((await json(await handle(post({ action: "view", token: TOKEN }), deps))).data).toEqual({
      state: "open",
      purpose: "org_invite",
      email: "anna@a.nl",
      expiresAt: "2027-01-03T10:00:00Z",
      role: "planner",
      orgName: "De Wit Licht",
      inviterName: "Mark de Wit",
      hasAccount: false,
    });
  });

  it("passes the roles on the work of a medewerker on to the page (O.32)", async () => {
    const { deps } = setup({ view: { ...open, role: "employee", workRoles: ["Podiumbouwer", "Heftruckchauffeur"] } });
    const data = (await json(await handle(post({ action: "view", token: TOKEN }), deps))).data as { workRoles?: string[] };
    expect(data.workRoles).toEqual(["Podiumbouwer", "Heftruckchauffeur"]);
    const without = setup();
    expect("workRoles" in ((await json(await handle(post({ action: "view", token: TOKEN }), without.deps))).data as object)).toBe(false);
  });

  it("de controle van het BOUWPLAN: een token voor een ander doel opent niets en noemt niemand", async () => {
    const { deps } = setup({ view: { code: "token_invalid" } });
    expect((await json(await handle(post({ action: "view", token: TOKEN }), deps))).data).toEqual({ state: "invalid" });
  });

  it("een token dat niet in een link past, gaat niet naar de database", async () => {
    const { deps } = setup();
    const response = await json(await handle(post({ action: "view", token: "kort" }), deps));
    expect(response.error!.code).toBe("token_invalid");
  });

  it("verlopen en ingetrokken noemen wie hem stuurde; geblokkeerd en gebruikt niet", async () => {
    const states: Array<[string, Record<string, unknown>]> = [
      ["token_expired", { state: "expired", purpose: "org_invite", inviterName: "Mark de Wit" }],
      ["token_revoked", { state: "revoked", purpose: "org_invite", inviterName: "Mark de Wit" }],
      ["token_blocked", { state: "blocked" }],
      ["token_used", { state: "used", purpose: "org_invite", usedAt: "2026-12-19T09:00:00Z" }],
    ];
    for (const [code, expected] of states) {
      const { deps } = setup({ view: { ...open, code, usedAt: "2026-12-19T09:00:00Z" } });
      expect((await json(await handle(post({ action: "view", token: TOKEN }), deps))).data).toEqual(expected);
    }
  });

  it("een uitnodiging voor de pilot noemt geen bedrijf en geen afzender", async () => {
    const pilot: InviteView = {
      code: "ok",
      purpose: "pilot_invite",
      email: "mark@dewit.nl",
      expiresAt: "2027-01-03T10:00:00Z",
      inviterName: null,
      orgName: null,
      role: null,
    };
    const { deps } = setup({ view: pilot });
    expect((await json(await handle(post({ action: "view", token: TOKEN }), deps))).data).toEqual({
      state: "open",
      purpose: "pilot_invite",
      email: "mark@dewit.nl",
      expiresAt: "2027-01-03T10:00:00Z",
    });
    const expired = setup({ view: { ...pilot, code: "token_expired" } });
    expect((await json(await handle(post({ action: "view", token: TOKEN }), expired.deps))).data).toEqual({ state: "expired", purpose: "pilot_invite" });
  });
});

describe("accept-org-invite: accepteren", () => {
  it("met een sessie accepteert hij als die gebruiker", async () => {
    const { deps, accepted, created } = setup({ user: { id: "anna-1", email: "anna@a.nl" } });
    expect((await json(await handle(post({ action: "accept", token: TOKEN }), deps))).data).toEqual({ orgId: "org-1", signIn: false });
    expect(accepted).toEqual([["anna-1", null, null]]);
    expect(created).toHaveLength(0);
  });

  it("ingelogd met een ander account geeft wrong_account", async () => {
    const { deps } = setup({ user: { id: "x", email: "x@x.nl" }, acceptCode: "wrong_account" });
    expect((await json(await handle(post({ action: "accept", token: TOKEN }), deps))).error!.code).toBe("wrong_account");
  });

  it("zonder account: naam en wachtwoord maken een bevestigde gebruiker met het adres van de link", async () => {
    const { deps, accepted, created } = setup();
    const response = await json(
      await handle(post({ action: "accept", token: TOKEN, firstName: "Anna", lastName: "Bos", password: "een-lange-zin-als-wachtwoord" }), deps),
    );
    expect(response.data).toEqual({ orgId: "org-1", signIn: true, email: "anna@a.nl" });
    expect(created).toEqual(["anna@a.nl"]);
    expect(accepted).toEqual([["new-user", "Anna", "Bos"]]);
  });

  it("mislukt het lidmaatschap, dan gaat de nieuwe gebruiker weer weg", async () => {
    const { deps, deleted } = setup({ acceptCode: "token_used" });
    const response = await json(
      await handle(post({ action: "accept", token: TOKEN, firstName: "Anna", lastName: "Bos", password: "een-lange-zin-als-wachtwoord" }), deps),
    );
    expect(response.error!.code).toBe("token_used");
    expect(deleted).toEqual(["new-user"]);
  });

  it("een adres met een account logt eerst in", async () => {
    const { deps, created } = setup({ view: { ...open, hasAccount: true } });
    const response = await json(
      await handle(post({ action: "accept", token: TOKEN, firstName: "Anna", lastName: "Bos", password: "een-lange-zin-als-wachtwoord" }), deps),
    );
    expect(response.error).toEqual({ code: "conflict", reason: "has_account" });
    expect(created).toHaveLength(0);
  });

  it("zonder naam of met een kort wachtwoord geen gebruiker", async () => {
    const { deps, created } = setup();
    expect((await json(await handle(post({ action: "accept", token: TOKEN, lastName: "Bos", password: "een-lange-zin-als-wachtwoord" }), deps))).error).toEqual(
      { code: "invalid_input", field: "firstName" },
    );
    expect((await json(await handle(post({ action: "accept", token: TOKEN, firstName: "A", lastName: "B", password: "kort" }), deps))).error).toEqual({
      code: "invalid_input",
      field: "password",
    });
    expect(created).toHaveLength(0);
  });
});

describe("accept-org-invite: afwijzen en een nieuwe link", () => {
  it("Dit is niet voor mij stuurt de eigenaar een mail", async () => {
    const { deps, mails } = setup();
    expect((await json(await handle(post({ action: "decline", token: TOKEN }), deps))).ok).toBe(true);
    expect(mails[0]!.to).toBe("mark@dewit.nl");
    expect(mails[0]!.subject).toBe("anna@a.nl heeft je uitnodiging niet geaccepteerd");
  });

  it("een nieuwe link vragen mailt de afzender een keer", async () => {
    const first = setup();
    await handle(post({ action: "request", token: TOKEN }), first.deps);
    expect(first.mails[0]!.subject).toBe("anna@a.nl vraagt een nieuwe link");
    const again = setup({ request: { code: "ok", sent: false } });
    await handle(post({ action: "request", token: TOKEN }), again.deps);
    expect(again.mails).toHaveLength(0);
  });
});
