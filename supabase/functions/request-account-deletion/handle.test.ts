import { describe, expect, it } from "vitest";
import { paths as routes } from "../../../src/core/routing/paths.ts";
import { deletionPaths } from "../_shared/mail/deletionMails.ts";
import type { Mail } from "../_shared/mail/send.ts";
import { type Deps, handle, MAX_REQUESTS_PER_HOUR, type Requested } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const okResult: Requested = { code: "ok", dueOn: "2027-01-06", dueAt: "2027-01-05T23:00:00Z", email: "sven@rigging.nl", name: "Sven" };

function setup(options: { user?: boolean; result?: Requested; allowed?: boolean; throws?: boolean } = {}) {
  const mails: Mail[] = [];
  const calls: string[] = [];
  const hits: Array<{ action: string; max: number; window: number }> = [];
  const deps: Deps = {
    getUser: async () => (options.user === false ? null : { id: "worker-1", email: "sven@rigging.nl" }),
    hit: async (_key, action, max, window) => {
      hits.push({ action, max, window });
      return options.allowed ?? true;
    },
    request: async (actor) => {
      calls.push(actor);
      if (options.throws) throw new Error("db");
      return options.result ?? okResult;
    },
    send: async (mail) => {
      mails.push(mail);
      return { sent: true };
    },
    origins: [ORIGIN],
    now: () => new Date("2026-12-23T10:00:00Z"),
  };
  return { deps, mails, calls, hits };
}
const post = (body: unknown = {}, method = "POST") =>
  new Request("https://f/request-account-deletion", {
    method,
    headers: { origin: ORIGIN, authorization: "Bearer jwt" },
    ...(method === "POST" ? { body: JSON.stringify(body) } : {}),
  });

describe("request-account-deletion", () => {
  it("aangevraagd: de dag terug en de mail met de datum en de knop naar H7", async () => {
    const { deps, mails, calls, hits } = setup();
    const res = await (await handle(post(), deps)).json();
    expect(res).toEqual({ ok: true, data: { dueOn: "2027-01-06" } });
    expect(calls).toEqual(["worker-1"]);
    expect(hits[0]).toEqual({ action: "request-account-deletion", max: MAX_REQUESTS_PER_HOUR, window: 3600 });
    expect(MAX_REQUESTS_PER_HOUR).toBe(5);
    const mail = mails[0]!;
    expect(mail.kind).toBe("delete.requested");
    expect(mail.to).toBe("sven@rigging.nl");
    expect(mail.toName).toBe("Sven");
    expect(mail.subject).toBe("Je account wordt verwijderd op 6 januari 2027");
    expect(mail.text).toContain("Tot 6 januari 2027 kun je dat terugdraaien.");
    expect(mail.text).toContain(`Toch niet verwijderen: ${ORIGIN}/instellingen/privacy`);
    expect(mail.html).toContain(`href="${ORIGIN}/instellingen/privacy"`);
  });

  it("de link van de mail is de route van H7", () => {
    expect(routes.settingsPrivacy.path).toBe(deletionPaths.privacy);
  });

  it("er moet eerst iets gebeuren: conflict met de reden, zonder mail", async () => {
    const { deps, mails } = setup({ result: { code: "blocked", blockers: [{ code: "running_job", count: 1 }] } });
    const response = await handle(post(), deps);
    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({ ok: false, error: { code: "conflict", reason: "blocked" } });
    expect(mails).toHaveLength(0);
  });

  it("al aangevraagd of verwijderd: conflict, zonder mail", async () => {
    const { deps, mails } = setup({ result: { code: "conflict" } });
    const res = await (await handle(post(), deps)).json();
    expect(res).toEqual({ ok: false, error: { code: "conflict" } });
    expect(mails).toHaveLength(0);
  });

  it("zonder sessie: bestaat niet, en de database wordt niet gevraagd", async () => {
    const { deps, calls } = setup({ user: false });
    const res = await (await handle(post(), deps)).json();
    expect(res.error.code).toBe("not_found");
    expect(calls).toHaveLength(0);
  });

  it("te vaak: de minuten, zonder verzoek", async () => {
    const { deps, calls } = setup({ allowed: false });
    const res = await (await handle(post(), deps)).json();
    expect(res.error.code).toBe("rate_limited");
    expect(res.error.minutes).toBeGreaterThan(0);
    expect(calls).toHaveLength(0);
  });

  it("een body met iets erin, of geen POST: geweigerd", async () => {
    const { deps, calls } = setup();
    expect((await (await handle(post({ now: true }), deps)).json()).error.code).toBe("invalid_input");
    expect((await (await handle(post(undefined, "GET"), deps)).json()).error.code).toBe("not_found");
    expect(calls).toHaveLength(0);
  });

  it("de database valt weg: unavailable, zonder mail", async () => {
    const { deps, mails } = setup({ throws: true });
    const res = await (await handle(post(), deps)).json();
    expect(res.error.code).toBe("unavailable");
    expect(mails).toHaveLength(0);
  });

  it("een mail die niet weg kan, draait het verzoek niet terug", async () => {
    const { deps } = setup();
    deps.send = async () => {
      throw new Error("mail");
    };
    const res = await (await handle(post(), deps)).json();
    expect(res).toEqual({ ok: true, data: { dueOn: "2027-01-06" } });
  });
});
