import { describe, expect, it } from "vitest";
import { MAX_PER_HOUR } from "../_shared/tokenLink.ts";
import { newToken, tokenHash } from "../_shared/token.ts";
import { handle as confirm, type Deps } from "./handle.ts";
import { handle as unsubscribe } from "../unsubscribe-newsletter/handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";

function setup(answer = "ok") {
  const counts = new Map<string, number>();
  const calls: Array<{ hash: string; ip: string | null }> = [];
  const deps: Deps = {
    hit: async (key, _action, max) => {
      const n = (counts.get(key) ?? 0) + 1;
      counts.set(key, n);
      return n <= max;
    },
    run: async (hash, ip) => {
      calls.push({ hash, ip });
      return answer;
    },
    origins: [ORIGIN],
    now: () => new Date("2026-12-20T10:15:00Z"),
  };
  return { deps, calls };
}

function post(body: unknown, ip = "203.0.113.7") {
  return new Request("https://example.supabase.co/functions/v1/confirm-newsletter", {
    method: "POST",
    headers: { "content-type": "application/json", origin: ORIGIN, "x-forwarded-for": ip },
    body: JSON.stringify(body),
  });
}

describe.each([
  ["confirm-newsletter", confirm],
  ["unsubscribe-newsletter", unsubscribe],
])("%s", (_name, handle) => {
  it("hands the hash of the token and the sender to the database", async () => {
    const token = newToken();
    const { deps, calls } = setup();
    const response = await handle(post({ token }), deps);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true, data: {} });
    expect(calls).toEqual([{ hash: await tokenHash(token), ip: "203.0.113.7" }]);
  });

  it.each(["token_invalid", "token_expired", "token_used", "token_revoked"])("passes on %s", async (code) => {
    const { deps } = setup(code);
    const response = await handle(post({ token: newToken() }), deps);
    expect(response.status).toBe(code === "token_invalid" ? 404 : 410);
    expect(await response.json()).toEqual({ ok: false, error: { code } });
  });

  it("refuses a token that cannot be one, without asking the database", async () => {
    const { deps, calls } = setup();
    for (const body of [{}, { token: "kort" }, { token: "a/b".repeat(20) }]) {
      expect(await (await handle(post(body), deps)).json()).toEqual({ ok: false, error: { code: "token_invalid" } });
    }
    expect(calls).toHaveLength(0);
  });

  it("limits the attempts per sender", async () => {
    const { deps } = setup("token_invalid");
    for (let i = 0; i < MAX_PER_HOUR; i++) await handle(post({ token: newToken() }), deps);
    expect((await handle(post({ token: newToken() }), deps)).status).toBe(429);
    expect((await handle(post({ token: newToken() }, "198.51.100.1"), deps)).status).toBe(404);
  });

  it("says the service is unavailable when the database does not answer", async () => {
    const { deps } = setup();
    deps.run = async () => Promise.reject(new Error("down"));
    expect((await handle(post({ token: newToken() }), deps)).status).toBe(503);
  });
});

describe("newToken", () => {
  it("makes 43 characters that are safe in a path, never the same twice", () => {
    const tokens = new Set(Array.from({ length: 50 }, newToken));
    expect(tokens.size).toBe(50);
    for (const token of tokens) expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/);
  });
});
