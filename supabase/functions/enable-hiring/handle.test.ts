import { describe, expect, it } from "vitest";
import { legalDocuments } from "../_shared/legal.ts";
import { type Deps, type EnableArgs, handle } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const ORG = "11111111-1111-4111-8111-111111111111";

function setup(options: { user?: boolean; code?: string } = {}) {
  const calls: EnableArgs[] = [];
  const deps: Deps = {
    getUser: async () => (options.user === false ? null : { id: "owner-1", email: "mark@devries.nl" }),
    hit: async () => true,
    enable: async (args) => (calls.push(args), options.code ?? "ok"),
    origins: [ORIGIN],
    now: () => new Date("2026-12-20T10:00:00Z"),
  };
  return { deps, calls };
}

const post = (body: unknown) =>
  new Request("https://f/enable-hiring", {
    method: "POST",
    headers: { origin: ORIGIN, authorization: "Bearer jwt", "x-forwarded-for": "192.0.2.7, 10.0.0.1" },
    body: JSON.stringify(body),
  });

describe("enable-hiring", () => {
  it("without a session nothing changes", async () => {
    const { deps, calls } = setup({ user: false });
    expect((await (await handle(post({ orgId: ORG, acceptDpa: true }), deps)).json()).error.code).toBe("not_found");
    expect(calls).toHaveLength(0);
  });

  it("without the tick nothing changes", async () => {
    const { deps, calls } = setup();
    const body = await (await handle(post({ orgId: ORG, acceptDpa: false }), deps)).json();
    expect(body.error).toMatchObject({ code: "invalid_input", field: "acceptDpa" });
    expect(calls).toHaveLength(0);
  });

  it("records the version of the server and the address of the connection, never what the browser sends", async () => {
    const { deps, calls } = setup();
    const response = await handle(post({ orgId: ORG, acceptDpa: true, dpaVersion: "eigen versie" }), deps);
    expect(response.status).toBe(200);
    expect(calls[0]).toEqual({ actor: "owner-1", orgId: ORG, dpaVersion: legalDocuments.dpa.version, ip: "192.0.2.7" });
  });

  it("not the owner of a sole trader gives the same answer as not there", async () => {
    const { deps } = setup({ code: "not_found" });
    expect((await (await handle(post({ orgId: ORG, acceptDpa: true }), deps)).json()).error.code).toBe("not_found");
  });
});
