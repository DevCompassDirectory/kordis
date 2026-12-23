import { describe, expect, it } from "vitest";
import { type Deps, handle, type Withdrawn } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const DOSSIER = "55555555-5555-4555-8555-555555555555";

function setup(options: { user?: boolean; result?: Partial<Withdrawn> } = {}) {
  const calls: Array<{ actor: string; dossierId: string; reason: string }> = [];
  const deps: Deps = {
    getUser: async () => (options.user === false ? null : { id: "planner-1", email: "petra@podium.nl" }),
    hit: async () => true,
    withdraw: async (actor, dossierId, reason) => {
      calls.push({ actor, dossierId, reason });
      return { code: "ok", booking_id: "b1", project_id: "p1", ...options.result };
    },
    origins: [ORIGIN],
    now: () => new Date("2026-12-23T10:00:00Z"),
  };
  return { deps, calls };
}
const post = (body: unknown) =>
  new Request("https://f/withdraw-dossier", { method: "POST", headers: { origin: ORIGIN, authorization: "Bearer jwt" }, body: JSON.stringify(body) });

describe("withdraw-dossier", () => {
  it("trekt in met de reden, op naam van wie het vraagt", async () => {
    const { deps, calls } = setup();
    const res = await (await handle(post({ dossierId: DOSSIER, reason: " De werkwijze is aangepast " }), deps)).json();
    expect(res).toEqual({ ok: true, data: { dossierId: DOSSIER, bookingId: "b1", projectId: "p1" } });
    expect(calls).toEqual([{ actor: "planner-1", dossierId: DOSSIER, reason: "De werkwijze is aangepast" }]);
  });

  it("zonder reden: niets", async () => {
    const { deps, calls } = setup();
    expect((await (await handle(post({ dossierId: DOSSIER, reason: "  " }), deps)).json()).error).toEqual({ code: "invalid_input", field: "reason" });
    expect(calls).toHaveLength(0);
  });

  it("zonder sessie, als projectleider, of al ingetrokken", async () => {
    expect((await (await handle(post({ dossierId: DOSSIER, reason: "x" }), setup({ user: false }).deps)).json()).error.code).toBe("not_found");
    expect((await (await handle(post({ dossierId: DOSSIER, reason: "x" }), setup({ result: { code: "forbidden" } }).deps)).json()).error.code).toBe("not_found");
    expect((await (await handle(post({ dossierId: DOSSIER, reason: "x" }), setup({ result: { code: "conflict" } }).deps)).json()).error.code).toBe("conflict");
  });
});
