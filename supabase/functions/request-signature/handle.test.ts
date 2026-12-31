import { describe, expect, it } from "vitest";
import type { Mail } from "../_shared/mail/send.ts";
import { tokenHash } from "../_shared/token.ts";
import { type Added, type Deps, handle } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const PROJECT = "77777777-7777-4777-8777-777777777777";
const PDF = new TextEncoder().encode("%PDF-1.7 huisreglement");

function setup(added: Added, file: Uint8Array = PDF) {
  const mails: Mail[] = [];
  const calls: { hash?: string; sign?: boolean; role?: string | null; tokens: string[] } = { tokens: [] };
  let n = 0;
  const deps: Deps = {
    getUser: async () => ({ id: "planner-1", email: "petra@podium.nl" }),
    hit: async () => true,
    download: async () => file,
    add: async (_a, _p, _t, _path, hash, sign, role) => {
      calls.role = role;
      calls.hash = hash;
      calls.sign = sign;
      return added;
    },
    issue: async (_a, _r, hash) => {
      calls.tokens.push(hash);
      return { code: "ok" };
    },
    send: async (mail) => {
      mails.push(mail);
      return { sent: true };
    },
    origins: [ORIGIN],
    now: () => new Date("2099-06-02T10:00:00Z"),
    newToken: () => `token-${(n += 1)}-0123456789abcdef`,
  };
  return { deps, mails, calls };
}
const post = (b: unknown) => new Request("https://f/request-signature", { method: "POST", headers: { origin: ORIGIN, authorization: "Bearer jwt" }, body: JSON.stringify(b) });
const body = { projectId: PROJECT, title: "Huisreglement", path: "org-1/huis.pdf", sign: true };

describe("request-signature", () => {
  it("de hash komt uit het bestand zelf, en iedereen die de klus accepteerde krijgt een link", async () => {
    const { deps, mails, calls } = setup({ code: "ok", documentId: "d-1", orgName: "Podium Noord", title: "Huisreglement",
      requests: [{ requestId: "r-1", email: "sven@example.nl", name: "Sven" }, { requestId: "r-2", email: "lot@example.nl", name: "Lot" }] });
    const result = await (await handle(post(body), deps)).json();
    expect(result.data).toEqual({ documentId: "d-1", requested: 2, mailed: 2 });
    expect(calls.hash).toMatch(/^[0-9a-f]{64}$/);
    expect(calls.sign).toBe(true);
    expect(calls.tokens).toEqual([await tokenHash("token-1-0123456789abcdef"), await tokenHash("token-2-0123456789abcdef")]);
    expect(mails.map((m) => m.to)).toEqual(["sven@example.nl", "lot@example.nl"]);
    expect(mails[0]!.text).toContain(`${ORIGIN}/ondertekenen/token-1-0123456789abcdef`);
  });

  it("ter informatie: geen verzoek en geen mail", async () => {
    const { deps, mails } = setup({ code: "ok", documentId: "d-2", requests: [] });
    expect((await (await handle(post({ ...body, sign: false }), deps)).json()).data).toEqual({ documentId: "d-2", requested: 0, mailed: 0 });
    expect(mails).toHaveLength(0);
  });

  it("een document voor een rol gaat met die rol mee; zonder rol is het voor iedereen", async () => {
    const one = setup({ code: "ok", documentId: "d-3", requests: [] });
    await handle(post({ ...body, role: PROJECT }), one.deps);
    expect(one.calls.role).toBe(PROJECT);
    const all = setup({ code: "ok", documentId: "d-4", requests: [] });
    await handle(post(body), all.deps);
    expect(all.calls.role).toBeNull();
    const wrong = setup({ code: "ok" });
    expect((await (await handle(post({ ...body, role: "Rigger" }), wrong.deps)).json()).error).toEqual({ code: "invalid_input", field: "role" });
  });

  it("alleen een pdf, en een naam is nodig", async () => {
    const notPdf = setup({ code: "ok" }, new TextEncoder().encode("hallo"));
    expect((await (await handle(post(body), notPdf.deps)).json()).error).toEqual({ code: "invalid_input", field: "file" });
    const noName = setup({ code: "ok" });
    expect((await (await handle(post({ ...body, title: " " }), noName.deps)).json()).error).toEqual({ code: "invalid_input", field: "name" });
  });

  it("wie het project niet beheert, krijgt niets", async () => {
    const { deps } = setup({ code: "not_found" });
    expect((await (await handle(post(body), deps)).json()).error).toEqual({ code: "not_found" });
  });
});
