import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { paths as routes } from "../../../src/core/routing/paths.ts";
import type { Mail } from "../_shared/mail/send.ts";
import { signPaths } from "../_shared/mail/signMails.ts";
import { tokenHash } from "../_shared/token.ts";
import { type Attached, type Deps, handle, type Locked } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const DOSSIER = "66666666-6666-4666-8666-666666666666";
const body = readFileSync(join(process.cwd(), "docs", "sjablonen", "opdrachtbevestiging.md"), "utf8").replace(/^<!--[\s\S]*?-->\n+/, "");

const lockedOk: Locked = {
  code: "ok", dossierId: DOSSIER, bookingId: "b1", projectId: "p1", orgId: "o1",
  snapshot: { content: { projectName: "Festival Noord", personName: "Sven", roles: ["Rigger"], startsOn: "2099-06-11", endsOn: "2099-06-13", terms: {}, viewpoints: [], source: { version: "2027.1" } }, parties: [] },
  snapshotHash: "a".repeat(64), lockedBy: "Petra", lockedAt: "2099-06-02T10:00:00Z", body,
  workerName: "Sven", workerEmail: "sven@example.nl", orgName: "Podium Noord", projectName: "Festival Noord",
};

function setup(options: { lock?: Partial<Locked>; attach?: Partial<Attached>; upload?: () => Promise<void> } = {}) {
  const calls = { lock: 0, upload: [] as string[], attach: [] as unknown[][], mails: [] as Mail[] };
  const deps: Deps = {
    getUser: async () => ({ id: "planner-1", email: "petra@podium.nl" }),
    hit: async () => true,
    lock: async () => {
      calls.lock += 1;
      return { ...lockedOk, ...options.lock };
    },
    upload: options.upload ?? (async (path) => void calls.upload.push(path)),
    attach: async (...args) => {
      calls.attach.push(args);
      return { code: "ok", documentId: "doc1", workerEmail: "sven@example.nl", ...options.attach };
    },
    send: async (mail) => {
      calls.mails.push(mail);
      return { sent: true };
    },
    origins: [ORIGIN],
    now: () => new Date("2099-06-02T10:00:00Z"),
    newToken: () => "token-for-sven-0123456789",
  };
  return { deps, calls };
}
const post = (b: unknown) =>
  new Request("https://f/lock-dossier", {
    method: "POST",
    headers: { origin: ORIGIN, authorization: "Bearer jwt", "x-forwarded-for": "203.0.113.7", "user-agent": "proef" },
    body: JSON.stringify(b),
  });

describe("lock-dossier", () => {
  it("legt vast, maakt de bevestiging, tekent voor wie vastlegt en mailt de zzp'er de link naar D3", async () => {
    const { deps, calls } = setup();
    const res = await (await handle(post({ dossierId: DOSSIER }), deps)).json();
    expect(res).toEqual({ ok: true, data: { dossierId: DOSSIER, bookingId: "b1", projectId: "p1", documentId: "doc1", mailed: true } });
    expect(calls.upload).toEqual([`o1/b1/opdrachtbevestiging-${DOSSIER}.pdf`]);
    const [actor, dossier, path, hash, sentHash, ip, ua] = calls.attach[0]!;
    expect([actor, dossier, path, ip, ua]).toEqual(["planner-1", DOSSIER, calls.upload[0], "203.0.113.7", "proef"]);
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
    expect(sentHash).toBe(await tokenHash("token-for-sven-0123456789"));
    expect(calls.mails[0]!.to).toBe("sven@example.nl");
    expect(calls.mails[0]!.text).toContain(`${ORIGIN}/ondertekenen/token-for-sven-0123456789`);
    expect(calls.mails[0]!.text).not.toMatch(/Aandachtspunten|Twijfel|Zelfstandig|€/);
  });

  it("is het account van de zzp'er verwijderd, dan is er geen verzoek voor hem en geen mail", async () => {
    const { deps, calls } = setup({ attach: { requestId: null, workerEmail: null } });
    const res = await (await handle(post({ dossierId: DOSSIER }), deps)).json();
    expect(res.ok).toBe(true);
    expect(res.data.mailed).toBe(false);
    expect(calls.mails).toHaveLength(0);
  });

  it("wat nog ontbreekt, zegt waarom, en er wordt niets gemaakt", async () => {
    for (const [code, error] of [
      ["note_required", { code: "conflict", reason: "note_required" }],
      ["decision_required", { code: "conflict", reason: "decision_required" }],
      ["incomplete", { code: "conflict", reason: "incomplete" }],
      ["forbidden", { code: "not_found" }],
      ["unavailable", { code: "unavailable", reason: "template" }],
      ["locked", { code: "locked" }],
    ] as const) {
      const { deps, calls } = setup({ lock: { code } });
      expect((await (await handle(post({ dossierId: DOSSIER }), deps)).json()).error).toEqual(error);
      expect(calls.upload).toHaveLength(0);
    }
  });

  it("mislukt de pdf, dan blijft het vastgelegd en gaat een tweede poging verder", async () => {
    const failing = setup({ upload: async () => Promise.reject(new Error("storage")) });
    expect((await (await handle(post({ dossierId: DOSSIER }), failing.deps)).json()).error).toEqual({ code: "unavailable", reason: "pending" });
    expect(failing.calls.attach).toHaveLength(0);
    const again = setup({ lock: { code: "resume" } });
    expect((await (await handle(post({ dossierId: DOSSIER }), again.deps)).json()).ok).toBe(true);
  });

  it("dezelfde momentopname geeft dezelfde pdf", async () => {
    const one = setup();
    const two = setup();
    await handle(post({ dossierId: DOSSIER }), one.deps);
    await handle(post({ dossierId: DOSSIER }), two.deps);
    expect(one.calls.attach[0]![3]).toBe(two.calls.attach[0]![3]);
  });

  it("het pad in de mail is dat van het register", () => {
    expect(routes.linkSign.path).toBe(`${signPaths.sign}:token`);
  });
});
