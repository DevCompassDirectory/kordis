import { describe, expect, it } from "vitest";
import { type Deps, type Evaluated, handle } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const DOSSIER = "44444444-4444-4444-8444-444444444444";
const okResult: Evaluated = { code: "ok", dossier_id: DOSSIER, booking_id: "b1", project_id: "p1", missing: 0 };

function setup(options: { user?: boolean; result?: Partial<Evaluated> } = {}) {
  const calls: Array<{ actor: string; dossierId: string }> = [];
  const deps: Deps = {
    getUser: async () => (options.user === false ? null : { id: "planner-1", email: "petra@podium.nl" }),
    hit: async () => true,
    evaluate: async (actor, dossierId) => {
      calls.push({ actor, dossierId });
      return { ...okResult, ...options.result };
    },
    origins: [ORIGIN],
    now: () => new Date("2026-12-22T10:00:00Z"),
  };
  return { deps, calls };
}
const post = (body: unknown) =>
  new Request("https://f/evaluate-dossier", { method: "POST", headers: { origin: ORIGIN, authorization: "Bearer jwt" }, body: JSON.stringify(body) });

describe("evaluate-dossier", () => {
  it("telt met de naam van wie het vraagt, en geeft de uitkomst niet terug", async () => {
    const { deps, calls } = setup();
    const res = await (await handle(post({ dossierId: DOSSIER }), deps)).json();
    expect(res).toEqual({ ok: true, data: { dossierId: DOSSIER, bookingId: "b1", projectId: "p1" } });
    expect(calls).toEqual([{ actor: "planner-1", dossierId: DOSSIER }]);
    expect(JSON.stringify(res)).not.toMatch(/outcome|independent|attention|doubt|employment/);
  });

  it("niet alles bevestigd: hoeveel er nog open staan", async () => {
    const { deps } = setup({ result: { code: "incomplete", missing: 3 } });
    expect(await (await handle(post({ dossierId: DOSSIER }), deps)).json()).toEqual({ ok: false, error: { code: "conflict", reason: "incomplete:3" } });
  });

  it("zonder sessie, een vreemd dossier of een fout id: niets", async () => {
    expect((await (await handle(post({ dossierId: DOSSIER }), setup({ user: false }).deps)).json()).error.code).toBe("not_found");
    expect((await (await handle(post({ dossierId: DOSSIER }), setup({ result: { code: "not_found" } }).deps)).json()).error.code).toBe("not_found");
    const { deps, calls } = setup();
    expect((await (await handle(post({ dossierId: "x" }), deps)).json()).error).toEqual({ code: "invalid_input", field: "dossierId" });
    expect(calls).toHaveLength(0);
  });

  it("vastgelegd: locked", async () => {
    expect((await (await handle(post({ dossierId: DOSSIER }), setup({ result: { code: "locked" } }).deps)).json()).error.code).toBe("locked");
  });
});
