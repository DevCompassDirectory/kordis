import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Mail } from "../_shared/mail/send.ts";
import { tokenHash } from "../_shared/token.ts";
import { type Attached, type Deps, handle, type Prepared } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const AGREEMENT = "88888888-8888-4888-8888-888888888888";
const body = readFileSync(join(process.cwd(), "docs", "sjablonen", "vaste-afspraak.md"), "utf8").replace(/^<!--[\s\S]*?-->\n+/, "");
const prepared: Prepared = {
  code: "ok", agreementId: AGREEMENT, orgId: "org1", name: "Geluid", effectiveFrom: "2099-07-01", body,
  terms: { rate_cents: 4500, rate_unit: "hour" }, parties: [], insurance: null, actorName: "Petra", workerName: "Sven",
};

function setup(prep: Partial<Prepared> = {}, attach: Partial<Attached> = {}) {
  const calls = { uploads: [] as string[], attach: [] as unknown[][], mails: [] as Mail[] };
  const deps: Deps = {
    getUser: async () => ({ id: "planner-1", email: "petra@podium.nl" }),
    hit: async () => true,
    prepare: async () => ({ ...prepared, ...prep }),
    upload: async (path) => void calls.uploads.push(path),
    attach: async (...args) => {
      calls.attach.push(args);
      return { code: "ok", documentId: "doc1", workerEmail: "sven@example.nl", orgName: "Podium Noord", title: "Vaste afspraak Geluid", ...attach };
    },
    send: async (mail) => {
      calls.mails.push(mail);
      return { sent: true };
    },
    origins: [ORIGIN],
    now: () => new Date("2099-06-02T10:00:00Z"),
    newToken: () => "token-for-sven-0123456789abcdef",
  };
  return { deps, calls };
}
const post = (b: unknown) => new Request("https://f/request-agreement-signature", { method: "POST", headers: { origin: ORIGIN, authorization: "Bearer jwt" }, body: JSON.stringify(b) });

describe("request-agreement-signature", () => {
  it("maakt de afspraak uit het sjabloon en mailt de zzp'er de link naar D3", async () => {
    const { deps, calls } = setup();
    const res = await (await handle(post({ agreementId: AGREEMENT }), deps)).json();
    expect(res).toEqual({ ok: true, data: { documentId: "doc1", mailed: true } });
    expect(calls.uploads[0]).toMatch(new RegExp(`^org1/vaste-afspraak-${AGREEMENT}-\\d+\\.pdf$`));
    const [actor, agreement, path, hash, markdown, sentHash] = calls.attach[0]!;
    expect([actor, agreement, path]).toEqual(["planner-1", AGREEMENT, calls.uploads[0]]);
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
    expect(String(markdown)).toContain("# Vaste afspraak Geluid");
    expect(sentHash).toBe(await tokenHash("token-for-sven-0123456789abcdef"));
    expect(calls.mails[0]!.text).toContain(`${ORIGIN}/ondertekenen/token-for-sven-0123456789abcdef`);
    expect(calls.mails[0]!.text).not.toContain("€");
  });

  it("wie het niet mag, of een afspraak die al klaarstaat, krijgt niets", async () => {
    for (const [code, error] of [["not_found", { code: "not_found" }], ["locked", { code: "locked" }], ["unavailable", { code: "unavailable", reason: "template" }]] as const) {
      const { deps, calls } = setup({ code });
      expect((await (await handle(post({ agreementId: AGREEMENT }), deps)).json()).error).toEqual(error);
      expect(calls.uploads).toHaveLength(0);
    }
  });
});
