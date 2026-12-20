import { describe, expect, it } from "vitest";
import { cleanStack, scrub } from "../_shared/clientError.ts";
import { type Deps, type ErrorRow, MAX_PER_HOUR, handle } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";

function setup(overrides: Partial<Deps> = {}) {
  const counts = new Map<string, number>();
  const rows: ErrorRow[] = [];
  const deps: Deps = {
    hit: async (key, _action, max) => {
      const n = (counts.get(key) ?? 0) + 1;
      counts.set(key, n);
      return n <= max;
    },
    insert: async (row) => {
      rows.push(row);
    },
    origins: [ORIGIN],
    now: () => new Date("2026-12-20T10:15:00Z"),
    ...overrides,
  };
  return { deps, rows };
}

const post = (body: unknown, ip = "203.0.113.7") =>
  new Request("https://example.supabase.co/functions/v1/report-error", {
    method: "POST",
    headers: { "content-type": "application/json", origin: ORIGIN, "x-forwarded-for": ip },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });

const report = {
  reference: "K7Q2M9XA",
  message: "Cannot read properties of undefined (reading 'name') for mark@dewit.nl",
  stack:
    "TypeError: x\n    at Row (https://kordis-iota.vercel.app/assets/Row-abc.js?v=1:12:5)\n    at render (https://kordis-iota.vercel.app/assets/react.js:1:2)",
  route: "/projecten/:id",
  release: "0f8576d",
  browser: "safari",
  device: "mobile",
};

describe("report-error", () => {
  it("writes the row, cleaned: no e-mail address, no host and no query in the stack", async () => {
    const { deps, rows } = setup();
    const response = await handle(post(report), deps);
    expect(response.status).toBe(200);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ reference: "K7Q2M9XA", route: "/projecten/:id", release: "0f8576d", browser: "safari", device: "mobile" });
    expect(rows[0]!.message).toBe("Cannot read properties of undefined (reading 'name') for [email]");
    expect(rows[0]!.stack).toBe("at Row (/assets/Row-abc.js:12:5)\nat render (/assets/react.js:1:2)");
  });

  it("refuses a report without a reference or with a real address that has a query", async () => {
    const { deps, rows } = setup();
    expect((await handle(post({ ...report, reference: "x" }), deps)).status).toBe(400);
    expect((await handle(post({ ...report, route: "/link/abc?token=1" }), deps)).status).toBe(400);
    expect((await handle(post("not json"), deps)).status).toBe(400);
    expect(rows).toHaveLength(0);
  });

  it(`writes at most ${MAX_PER_HOUR} an hour from one connection, and answers the same after that`, async () => {
    const { deps, rows } = setup();
    for (let i = 0; i <= MAX_PER_HOUR; i++) expect((await handle(post(report), deps)).status).toBe(200);
    expect(rows).toHaveLength(MAX_PER_HOUR);
  });

  it("says unavailable when the database cannot be reached", async () => {
    const { deps } = setup({
      insert: async () => {
        throw new Error("down");
      },
    });
    expect((await handle(post(report), deps)).status).toBe(503);
  });
});

describe("scrub and cleanStack", () => {
  it("replaces numbers, tokens and addresses, and keeps the rest", () => {
    expect(scrub("token abcdefghijklmnopqrstuvwxyz012345 for 0612345678")).toBe("token [token] for [number]");
    expect(scrub("see https://x.nl/link?t=secret#a done")).toBe("see https://x.nl/link done");
  });

  it("keeps only the lines that say where in the code, at most 2000 characters", () => {
    const long = Array.from({ length: 200 }, (_, i) => `    at f${i} (https://h/assets/a.js:${i}:1)`).join("\n");
    const stack = cleanStack(`Error: secret text\n${long}`)!;
    expect(stack.startsWith("at f0 (/assets/a.js:0:1)")).toBe(true);
    expect(stack).not.toContain("secret text");
    expect(stack.length).toBeLessThanOrEqual(2_000);
  });
});
