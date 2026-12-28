import { describe, expect, it } from "vitest";
import { type Deleted, type Deps, handle } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const PROJECT = "66666666-6666-4666-8666-666666666666";

function setup(options: { user?: boolean; result?: Deleted; filesFail?: boolean } = {}) {
  const calls: Array<{ actor: string; projectId: string; name: string }> = [];
  const removed: string[][] = [];
  const deps: Deps = {
    getUser: async () => (options.user === false ? null : { id: "planner-1", email: "petra@podium.nl" }),
    hit: async () => true,
    remove: async (actor, projectId, name) => {
      calls.push({ actor, projectId, name });
      return options.result ?? { code: "ok", paths: ["confirmations/a.pdf", "confirmations/a-signed.pdf"] };
    },
    removeFiles: async (paths) => {
      if (options.filesFail) throw new Error("storage");
      removed.push(paths);
    },
    origins: [ORIGIN],
    now: () => new Date("2026-12-27T10:00:00Z"),
  };
  return { deps, calls, removed };
}
const post = (body: unknown) =>
  new Request("https://f/delete-project", { method: "POST", headers: { origin: ORIGIN, authorization: "Bearer jwt" }, body: JSON.stringify(body) });

describe("delete-project", () => {
  it("verwijdert op naam van wie het vraagt, en haalt de bestanden weg", async () => {
    const { deps, calls, removed } = setup();
    const res = await (await handle(post({ projectId: PROJECT, name: " Zomerfestival " }), deps)).json();
    expect(res).toEqual({ ok: true, data: { projectId: PROJECT } });
    expect(calls).toEqual([{ actor: "planner-1", projectId: PROJECT, name: "Zomerfestival" }]);
    expect(removed).toEqual([["confirmations/a.pdf", "confirmations/a-signed.pdf"]]);
  });

  it("een andere naam: het veld zegt het, en er gaat niets weg", async () => {
    const { deps, removed } = setup({ result: { code: "name_mismatch" } });
    expect((await (await handle(post({ projectId: PROJECT, name: "x" }), deps)).json()).error).toEqual({ code: "invalid_input", field: "name" });
    expect(removed).toHaveLength(0);
  });

  it("zonder naam, zonder sessie, zonder rechten, of als het uit staat", async () => {
    expect((await (await handle(post({ projectId: PROJECT, name: " " }), setup().deps)).json()).error).toEqual({ code: "invalid_input", field: "name" });
    expect((await (await handle(post({ projectId: PROJECT, name: "x" }), setup({ user: false }).deps)).json()).error.code).toBe("not_found");
    expect((await (await handle(post({ projectId: PROJECT, name: "x" }), setup({ result: { code: "not_found" } }).deps)).json()).error.code).toBe("not_found");
    expect((await (await handle(post({ projectId: PROJECT, name: "x" }), setup({ result: { code: "disabled" } }).deps)).json()).error.code).toBe("locked");
  });

  it("lukt het weghalen van een bestand niet, dan is het project toch weg", async () => {
    const res = await (await handle(post({ projectId: PROJECT, name: "x" }), setup({ filesFail: true }).deps)).json();
    expect(res.ok).toBe(true);
  });
});
