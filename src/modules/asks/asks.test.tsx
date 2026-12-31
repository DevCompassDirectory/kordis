// The step Uitvragen of a project (J16, BOUWPLAN U.4): one list for the whole network, per party the shifts and the
// crew, one send for everyone, and Herinneren per recipient. With a pretend Supabase and pretend functions. Who may
// see and do what is checked in the database (N769 to N773).
import { afterEach, describe, expect, it, vi } from "vitest";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import { type NetSupplier, type NetWorker, parties, remindAsk } from "~/modules/asks/asks";
import { fakeSupabase } from "~/test/fakeSupabase";

const worker = (id: string, name: string, extra: Partial<NetWorker> = {}): NetWorker => ({
  connectionId: id,
  name,
  orgId: null,
  businessName: null,
  standing: false,
  roleIds: ["r1"],
  shifts: [
    { shiftId: "s1", answer: "can", onProject: false },
    { shiftId: "s2", answer: "can", onProject: false },
  ],
  ...extra,
});

const supplier = (id: string, name: string, extra: Partial<NetSupplier> = {}): NetSupplier => ({
  supplierConnectionId: id,
  orgId: `org-${id}`,
  name,
  visible: false,
  roleIds: ["r1"],
  ...extra,
});

function functions(answer: (name: string, body: Record<string, unknown>) => unknown) {
  const calls: Array<{ name: string; body: Record<string, unknown> }> = [];
  vi.stubEnv("VITE_SUPABASE_URL", "https://proef.supabase.co");
  vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_proef");
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit) => {
      const name = url.split("/").pop()!;
      const body = JSON.parse(String(init.body)) as Record<string, unknown>;
      calls.push({ name, body });
      return new Response(JSON.stringify(answer(name, body)));
    }),
  );
  return calls;
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  setSupabaseForTest(null);
  resetSessionForTest();
});

describe("the network as one list (J16 4.2)", () => {
  it("puts zzp'ers and suppliers in one list by name, and a zzp'er who also supplies crew once", () => {
    const list = parties({
      workers: [worker("c2", "Sven Rigging", { orgId: "org-x" }), worker("c1", "Anna de Wit")],
      suppliers: [supplier("x", "Sven Rigging", { orgId: "org-x" }), supplier("y", "Crew Oost")],
    });
    expect(list.map((p) => p.name)).toEqual(["Anna de Wit", "Crew Oost", "Sven Rigging"]);
    const sven = list.find((p) => p.name === "Sven Rigging")!;
    expect(sven.worker?.connectionId).toBe("c2");
    expect(sven.supplier?.supplierConnectionId).toBe("x");
  });
});

describe("Herinneren (J16 5)", () => {
  it("reminds one recipient, or one supplier", async () => {
    const calls = functions(() => ({ ok: true, data: { reminded: 1, mailed: 1 } }));
    fakeSupabase({ user: { id: "u1", email: "petra@podium.nl" } });
    await remindAsk("inq1", { recipientId: "rc1" });
    await remindAsk("inq1", { requestId: "cr1" });
    expect(calls.map((c) => c.body)).toEqual([
      { inquiryId: "inq1", recipientId: "rc1" },
      { inquiryId: "inq1", requestId: "cr1" },
    ]);
  });
});
