// The rules of Kan (U.9e): who can per shift and role, how many people can, how long the akkoord can, which yes lapses
// soon, why it did not go, and that akkoord and Laten weten call one function per zzp'er and one per name.
import { afterEach, describe, expect, it, vi } from "vitest";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import {
  approve,
  approveErrorText,
  type CanCrew,
  canCount,
  canOf,
  type CanYes,
  daysLeftText,
  lapsingSoon,
  letKnow,
} from "~/modules/asks/approve";
import { fakeSupabase } from "~/test/fakeSupabase";

const yes = (id: string, extra: Partial<CanYes> = {}): CanYes => ({
  kind: "yes",
  responseId: id,
  recipientId: `rc-${id}`,
  inquiryId: "inq1",
  connectionId: `c-${id}`,
  shiftId: "s1",
  roleId: "r1",
  name: id,
  businessName: null,
  answeredAt: "2099-05-02T10:00:00Z",
  validUntil: "2099-05-20",
  startsAt: null,
  endsAt: null,
  lapsed: false,
  lapsedOn: null,
  terms: null,
  ...extra,
});

const named = (id: string, extra: Partial<CanCrew> = {}): CanCrew => ({
  kind: "crew",
  assignmentId: id,
  slotId: `slot-${id}`,
  requestId: "cr1",
  shiftId: "s1",
  roleId: "r1",
  name: id,
  supplierName: "Meers",
  answeredAt: "2099-05-03T10:00:00Z",
  lapsed: false,
  missing: null,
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
  fakeSupabase({ user: { id: "u1", email: "petra@podium.nl" } });
  return calls;
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  setSupabaseForTest(null);
  resetSessionForTest();
});

describe("canOf", () => {
  it("puts the yes answers and the names of a supplier of one shift and role under Kan, the lapsed apart", () => {
    const list = [yes("a"), named("k"), yes("b", { lapsed: true }), yes("c", { shiftId: "s2" }), yes("d", { roleId: "r2" })];
    const can = canOf(list, "s1", "r1");
    expect(can.live.map((e) => e.name)).toEqual(["a", "k"]);
    expect(can.lapsed.map((e) => e.name)).toEqual(["b"]);
  });

  it("counts a person once, however many shifts he can, and a lapsed yes not", () => {
    const list = [yes("a"), yes("a2", { connectionId: "c-a", shiftId: "s2" }), named("k"), yes("b", { lapsed: true })];
    expect(canCount(list)).toBe(2);
  });
});

describe("daysLeftText and lapsingSoon", () => {
  const now = new Date("2099-05-17T10:00:00Z");
  it("counts the days up to and including the date, and the last day has its own text", () => {
    expect(daysLeftText("2099-05-20", now)).toEqual({ key: "ask.approve.daysLeft", values: { count: 3 } });
    expect(daysLeftText("2099-05-17", now)).toEqual({ key: "ask.approve.today" });
  });

  it("names a yes that lapses within seven days once per zzp'er, with his first day; a name never", () => {
    const list = [
      yes("a", { validUntil: "2099-05-23" }),
      yes("a2", { recipientId: "rc-a", name: "a", validUntil: "2099-05-19" }),
      yes("b", { validUntil: "2099-06-30" }),
      named("k"),
    ];
    expect(lapsingSoon(list, now)).toEqual([{ recipientId: "rc-a", name: "a", days: 2 }]);
  });
});

describe("approveErrorText", () => {
  it("lapsed, taken and changed get their own text; cannot_hire the text of the free dossiers", () => {
    expect(approveErrorText({ code: "conflict", reason: "lapsed" }, "Sven").key).toBe("ask.approve.error.lapsed");
    expect(approveErrorText({ code: "conflict", reason: "full" }, "Sven").key).toBe("ask.approve.error.taken");
    expect(approveErrorText({ code: "locked", reason: "decided" }, "Kees").key).toBe("ask.approve.error.taken");
    expect(approveErrorText({ code: "conflict", reason: "removed" }, "Sven")).toEqual({ key: "ask.approve.error.changed", values: { name: "Sven" } });
    expect(approveErrorText({ code: "cannot_hire", reason: "free_used" }, "Sven").key).toBe("common.error.cannotHire.freeUsed");
  });
});

describe("approve and letKnow", () => {
  it("gives the akkoord per zzp'er through assign-inquiry and per name through choose-crew-name; a failure does not stop the rest", async () => {
    const calls = functions((name) =>
      name === "choose-crew-name" ? { ok: false, error: { code: "conflict", reason: "full" } } : { ok: true, data: { result: "assigned", assigned: 2 } },
    );
    const outcome = await approve("p1", [yes("a"), yes("a2", { recipientId: "rc-a", shiftId: "s2" }), named("k")]);
    expect(calls).toEqual([
      { name: "assign-inquiry", body: { recipientId: "rc-a", projectId: "p1", responseIds: ["a", "a2"], action: "assign" } },
      { name: "choose-crew-name", body: { assignmentId: "k" } },
    ]);
    expect(outcome.done).toBe(2);
    expect(outcome.total).toBe(3);
    expect(outcome.failed.map((f) => f.name)).toEqual(["k"]);
  });

  it("Laten weten tells a zzp'er through assign-inquiry and a supplier through withdraw-crew-slot", async () => {
    const calls = functions(() => ({ ok: true, data: {} }));
    const outcome = await letKnow("p1", [yes("a"), named("k")]);
    expect(calls).toEqual([
      { name: "assign-inquiry", body: { recipientId: "rc-a", projectId: "p1", responseIds: ["a"], action: "not_this_time" } },
      { name: "withdraw-crew-slot", body: { assignmentId: "k" } },
    ]);
    expect(outcome).toEqual({ done: 2, total: 2, failed: [], lapsed: [] });
  });
});
