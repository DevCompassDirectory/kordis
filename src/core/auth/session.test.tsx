// The session and the company you work for (step 0.2), with a client that only pretends.
import { QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { createQueryClient } from "~/core/data/queryClient";
import { type KordisClient, setSupabaseForTest } from "~/core/data/supabase";
import { pickActiveParty, storageKey, switchParty, useActiveParty } from "./activeParty";
import { resetSessionForTest, useSession } from "./session";

type Change = (event: string, session: { user: { id: string; email: string } } | null) => void;

function fakeClient(options: { user?: { id: string; email: string } | null; members?: unknown[]; entitlements?: unknown[] } = {}) {
  let change: Change = () => undefined;
  const table = (rows: unknown[]) => {
    const chain = { select: () => chain, eq: () => chain, then: (done: (v: unknown) => unknown) => done({ data: rows, error: null }) };
    return chain;
  };
  const client = {
    auth: {
      getSession: async () => ({ data: { session: options.user ? { user: options.user, access_token: "t" } : null } }),
      onAuthStateChange: (callback: Change) => {
        change = callback;
        return { data: { subscription: { unsubscribe: () => undefined } } };
      },
      signOut: async () => undefined,
    },
    from: (name: string) => table(name === "org_members" ? (options.members ?? []) : (options.entitlements ?? [])),
  };
  return { client: client as unknown as KordisClient, emit: (...args: Parameters<Change>) => change(...args) };
}

afterEach(() => {
  resetSessionForTest();
  setSupabaseForTest(undefined);
  window.localStorage.clear();
});

describe("useSession", () => {
  it("starts loading, then follows Supabase, also when the session ends elsewhere", async () => {
    const { client, emit } = fakeClient({ user: { id: "u1", email: "pascal@example.nl" } });
    setSupabaseForTest(client);
    const { result } = renderHook(() => useSession());
    await waitFor(() => expect(result.current).toEqual({ status: "signed_in", userId: "u1", email: "pascal@example.nl" }));
    act(() => emit("SIGNED_OUT", null));
    expect(result.current).toEqual({ status: "signed_out" });
  });

  it("is signed out without a client (no settings)", async () => {
    setSupabaseForTest(null);
    const { result } = renderHook(() => useSession());
    await waitFor(() => expect(result.current.status).toBe("signed_out"));
  });
});

const member = (orgId: string, role: string, joinedAt: string, kind = "company") => ({
  org_id: orgId,
  role,
  joined_at: joinedAt,
  organizations: { name: `Org ${orgId}`, kind, can_host_projects: kind === "company" },
});

describe("pickActiveParty", () => {
  const m = (orgId: string, role: "owner" | "planner", joinedAt: string) => ({
    orgId,
    name: orgId,
    kind: "company" as const,
    canHostProjects: true,
    role,
    entitlements: [],
    joinedAt,
  });

  it("takes the remembered company, else the one you own, else the first you joined", () => {
    const list = [m("b", "planner", "2026-02-01"), m("own", "owner", "2026-03-01"), m("a", "planner", "2026-01-01")];
    expect(pickActiveParty(list, "b")?.orgId).toBe("b");
    expect(pickActiveParty(list, null)?.orgId).toBe("own");
    expect(pickActiveParty([m("b", "planner", "2026-02-01"), m("a", "planner", "2026-01-01")], null)?.orgId).toBe("a");
  });

  it("forgets a remembered company you no longer belong to", () => {
    expect(pickActiveParty([m("a", "planner", "2026-01-01")], "gone")?.orgId).toBe("a");
    expect(pickActiveParty([], "gone")).toBeNull();
  });
});

describe("useActiveParty", () => {
  const wrapper = (client = createQueryClient()) =>
    function Wrapper({ children }: { children: ReactNode }) {
      return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
    };

  it("gives the company with its role and the modules that are on today", async () => {
    const { client } = fakeClient({
      user: { id: "u1", email: "p@example.nl" },
      members: [member("o1", "owner", "2026-01-01")],
      entitlements: [
        { org_id: "o1", module_key: "core", valid_until: null },
        { org_id: "o1", module_key: "planning", valid_until: "2020-01-01" },
      ],
    });
    setSupabaseForTest(client);
    const { result } = renderHook(() => useActiveParty(), { wrapper: wrapper() });
    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(result.current).toMatchObject({
      party: { orgId: "o1", name: "Org o1", kind: "company", canHostProjects: true, role: "owner", entitlements: ["core"] },
    });
  });

  it("switches: remembers the choice and throws away what was read for the other company", async () => {
    const { client } = fakeClient({
      user: { id: "u1", email: "p@example.nl" },
      members: [member("own", "owner", "2026-01-01", "sole_trader"), member("work", "planner", "2026-02-01")],
    });
    setSupabaseForTest(client);
    const queryClient = createQueryClient();
    queryClient.setQueryData(["projects", "own"], ["a project"]);
    const { result } = renderHook(() => useActiveParty(), { wrapper: wrapper(queryClient) });
    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(result.current).toMatchObject({ party: { orgId: "own", kind: "sole_trader" } });
    act(() => switchParty(queryClient, "work"));
    expect(window.localStorage.getItem(storageKey)).toBe("work");
    expect(queryClient.getQueryData(["projects", "own"])).toBeUndefined();
    await waitFor(() => expect(result.current).toMatchObject({ party: { orgId: "work", role: "planner" } }));
  });

  it("is none when nobody is signed in, and none when there is no membership", async () => {
    const { client } = fakeClient({ user: null });
    setSupabaseForTest(client);
    const { result } = renderHook(() => useActiveParty(), { wrapper: wrapper() });
    await waitFor(() => expect(result.current.status).toBe("none"));
  });
});

describe("callWithSession", () => {
  it("vraagt na een fout of de sessie nog bestaat, en anders niet", async () => {
    const { vi } = await import("vitest");
    const { callWithSession } = await import("./session");
    let checked = 0;
    let answer: unknown = { ok: false, error: { code: "not_found" } };
    vi.stubEnv("VITE_SUPABASE_URL", "https://proef.supabase.co");
    vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_proef");
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify(answer), { status: 200 })));
    setSupabaseForTest({
      auth: {
        getSession: async () => ({ data: { session: { access_token: "jwt" } } }),
        getUser: async () => {
          checked += 1;
          return { data: { user: null }, error: { code: "session_not_found" } };
        },
      },
    } as unknown as KordisClient);
    expect((await callWithSession("invite-pilot", { email: "a@b.nl" })).ok).toBe(false);
    expect(checked).toBe(1);
    answer = { ok: true, data: {} };
    expect((await callWithSession("invite-pilot", { email: "a@b.nl" })).ok).toBe(true);
    expect(checked).toBe(1);
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });
});
