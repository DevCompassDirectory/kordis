import { describe, expect, it } from "vitest";
import type { Mail } from "../_shared/mail/send.ts";
import { renderPdf } from "../_shared/pdf/confirmation.ts";
import { tokenHash } from "../_shared/token.ts";
import { type Declined, type Deps, handle, type Signed, signedCopyPath } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const TOKEN = "token-for-sven-0123456789abcdef";
const REQUEST = "77777777-7777-4777-8777-777777777777";
const HASH = "d".repeat(64);
const evidence = [{ method: "email_link", at: "2099-06-03T09:15:00Z", name: "Sven", email: "sven@example.nl", ip: "203.0.113.7", documentHash: HASH }];

function setup(signed: Partial<Signed> = {}, declined: Partial<Declined> = {}) {
  const calls = { sign: [] as unknown[][], decline: [] as unknown[][], uploads: [] as string[], copies: [] as string[], mails: [] as Mail[] };
  const deps: Deps = {
    hit: async () => true,
    getUser: async (authorization) => (authorization ? { id: "sven-1", email: "sven@example.nl" } : null),
    sign: async (...args) => {
      calls.sign.push(args);
      return { code: "ok", complete: false, documentId: "doc1", title: "Vaste afspraak Geluid", filePath: "o/s.pdf", signedAt: "2099-06-03T09:15:00Z", signerName: "Sven", emails: ["sven@example.nl", "petra@podium.nl"], evidence, ...signed };
    },
    decline: async (...args) => {
      calls.decline.push(args);
      return { code: "ok", title: "Vaste afspraak Geluid", signerName: "Sven", emails: ["petra@podium.nl"], ...declined };
    },
    attachCopy: async (_doc, path) => {
      calls.copies.push(path);
      return "ok";
    },
    storage: {
      download: async () => renderPdf("# Vaste afspraak\n\nTekst", "Vaste afspraak", new Date("2099-06-02T10:00:00Z")),
      upload: async (path) => void calls.uploads.push(path),
    },
    send: async (mail) => {
      calls.mails.push(mail);
      return { sent: true };
    },
    origins: [ORIGIN],
    now: () => new Date("2099-06-03T09:15:00Z"),
  };
  return { deps, calls };
}
const post = (body: unknown, authorization?: string) =>
  new Request("https://f/submit-signature", {
    method: "POST",
    headers: { origin: ORIGIN, "x-forwarded-for": "203.0.113.7", "user-agent": "proef", ...(authorization ? { authorization } : {}) },
    body: JSON.stringify(body),
  });

describe("submit-signature", () => {
  it("tekenen met de link: met de naam, het kenmerk, het adres en de hash van het token", async () => {
    const { deps, calls } = setup();
    const res = await (await handle(post({ token: TOKEN, action: "sign", name: " Sven de Vries ", documentHash: HASH }), deps)).json();
    expect(res).toEqual({ ok: true, data: { signedAt: "2099-06-03T09:15:00Z", complete: false } });
    expect(calls.sign[0]).toEqual([null, await tokenHash(TOKEN), null, "Sven de Vries", HASH, "203.0.113.7", "proef"]);
    expect(calls.mails).toHaveLength(0);
  });

  it("de laatste handtekening: het bewijsblad achter het origineel, en een mail aan iedereen", async () => {
    const { deps, calls } = setup({ complete: true });
    await handle(post({ requestId: REQUEST, action: "sign", name: "Sven", documentHash: HASH }, "Bearer jwt"), deps);
    expect(calls.sign[0]!.slice(0, 3)).toEqual(["sven-1", null, REQUEST]);
    expect(calls.uploads).toEqual(["o/s-getekend.pdf"]);
    expect(calls.copies).toEqual(["o/s-getekend.pdf"]);
    expect(calls.mails.map((m) => m.to)).toEqual(["sven@example.nl", "petra@podium.nl"]);
    expect(calls.mails[0]!.text).toContain(`${ORIGIN}/ondertekenen`);
    expect(calls.mails[0]!.text).not.toMatch(/€|Aandachtspunten|Twijfel/);
    expect(signedCopyPath("a/b.pdf")).toBe("a/b-getekend.pdf");
  });

  it("een handtekening zet niemand vast: geen mail van de planning (O.51)", async () => {
    const { deps, calls } = setup({ complete: true });
    await handle(post({ token: TOKEN, action: "sign", name: "Sven", documentHash: HASH }), deps);
    expect(calls.mails.map((m) => m.kind)).not.toContain("shift.confirmed");
  });

  it("met een verzoek alleen ingelogd; een veranderd document of een gebruikte link wordt geweigerd", async () => {
    const anonymous = setup();
    expect((await (await handle(post({ requestId: REQUEST, action: "sign", name: "Sven", documentHash: HASH }), anonymous.deps)).json()).error).toEqual({ code: "not_found" });
    expect(anonymous.calls.sign).toHaveLength(0);
    const changed = setup({ code: "conflict", reason: "changed" });
    expect((await (await handle(post({ token: TOKEN, action: "sign", name: "Sven", documentHash: HASH }), changed.deps)).json()).error).toEqual({ code: "conflict", reason: "changed" });
    const used = setup({ code: "token_used" });
    expect((await (await handle(post({ token: TOKEN, action: "sign", name: "Sven", documentHash: HASH }), used.deps)).json()).error).toEqual({ code: "token_used" });
    const short = setup();
    expect((await (await handle(post({ token: TOKEN, action: "sign", name: "S", documentHash: HASH }), short.deps)).json()).error).toEqual({ code: "invalid_input", field: "name" });
  });

  it("ik teken niet: wie vroeg krijgt een mail, zonder de reden erin", async () => {
    const { deps, calls } = setup();
    const res = await (await handle(post({ token: TOKEN, action: "decline", reason: "Eerst bellen" }), deps)).json();
    expect(res).toEqual({ ok: true, data: { declined: true } });
    expect(calls.decline[0]).toEqual([null, await tokenHash(TOKEN), null, "Eerst bellen"]);
    expect(calls.mails[0]!.to).toBe("petra@podium.nl");
    expect(calls.mails[0]!.text).not.toContain("Eerst bellen");
  });
});
