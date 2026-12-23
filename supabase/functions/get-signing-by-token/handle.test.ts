import { describe, expect, it } from "vitest";
import { tokenHash } from "../_shared/token.ts";
import { type Deps, handle, type SigningByToken } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const TOKEN = "token-for-sven-0123456789abcdef";

function setup(view: SigningByToken) {
  const seen: string[] = [];
  const deps: Deps = {
    hit: async () => true,
    view: async (hash) => {
      seen.push(hash);
      return view;
    },
    signUrl: async (path) => `https://files/${path}?t=1`,
    origins: [ORIGIN],
    now: () => new Date("2099-06-02T10:00:00Z"),
  };
  return { deps, seen };
}
const post = (body: unknown) => new Request("https://f/get-signing-by-token", { method: "POST", headers: { origin: ORIGIN }, body: JSON.stringify(body) });

describe("get-signing-by-token", () => {
  it("het document met een link naar het bestand die kort geldt, gezocht op de hash van het token", async () => {
    const { deps, seen } = setup({ code: "ok", signing: { title: "Vaste afspraak Geluid", status: "awaiting_signature" }, filePath: "o/s.pdf" });
    const res = await (await handle(post({ token: TOKEN }), deps)).json();
    expect(res).toEqual({ ok: true, data: { state: "open", signing: { title: "Vaste afspraak Geluid", status: "awaiting_signature" }, fileUrl: "https://files/o/s.pdf?t=1" } });
    expect(seen).toEqual([await tokenHash(TOKEN)]);
  });

  it("een link die niet werkt, toont niets van het document", async () => {
    const expired = setup({ code: "token_expired", orgName: "Podium Noord", signing: { title: "geheim" } });
    expect((await (await handle(post({ token: TOKEN }), expired.deps)).json()).data).toEqual({ state: "expired", sender: "Podium Noord" });
    for (const [code, state] of [["token_blocked", "blocked"], ["token_invalid", "invalid"]] as const) {
      const { deps } = setup({ code, signing: { title: "geheim" } });
      expect((await (await handle(post({ token: TOKEN }), deps)).json()).data).toEqual({ state });
    }
    const { deps } = setup({ code: "ok" });
    expect((await (await handle(post({ token: "kort" }), deps)).json()).data).toEqual({ state: "invalid" });
  });
});
