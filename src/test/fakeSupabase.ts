// A pretend Supabase for the tests of the app: rows per table, answers per function, a session.
import { setSupabaseForTest, type KordisClient } from "~/core/data/supabase";

type Row = Record<string, unknown>;
type Listener = (event: string, session: { user: { id: string; email: string } } | null) => void;

export interface FakeOptions {
  user?: { id: string; email: string } | null;
  tables?: Record<string, Row[]>;
  /** An answer per function, or a function of the arguments. */
  rpc?: Record<string, unknown>;
  /** The second step of signing in (auth.mfa), for the admin. */
  mfa?: Record<string, unknown>;
}

export function fakeSupabase({ user = null, tables = {}, rpc = {}, mfa = {} }: FakeOptions) {
  let listener: Listener = () => undefined;
  const calls: Array<{ name: string; args: unknown }> = [];
  const chain = (rows: Row[]): Record<string, unknown> => {
    let filtered = rows;
    const self: Record<string, unknown> = {
      select: () => self,
      eq: (column: string, value: unknown) => {
        filtered = filtered.filter((row) => !(column in row) || row[column] === value);
        return self;
      },
      order: () => self,
      limit: () => self,
      maybeSingle: async () => ({ data: filtered[0] ?? null, error: null }),
      then: (done: (value: unknown) => unknown) => Promise.resolve({ data: filtered, error: null }).then(done),
    };
    return self;
  };
  const client = {
    auth: {
      getSession: async () => ({ data: { session: user ? { user } : null } }),
      onAuthStateChange: (callback: Listener) => {
        listener = callback;
        return { data: { subscription: { unsubscribe: () => undefined } } };
      },
      mfa,
    },
    from: (table: string) => chain(tables[table] ?? []),
    rpc: async (name: string, args?: unknown) => {
      calls.push({ name, args });
      const answer = rpc[name];
      return { data: (typeof answer === "function" ? (answer as (a: unknown) => unknown)(args) : answer) ?? null, error: null };
    },
  };
  setSupabaseForTest(client as unknown as KordisClient);
  return { signOut: () => listener("SIGNED_OUT", null), calls };
}

/** A membership as fetchMemberships reads it. */
export function membership(orgId: string, name: string, kind: "company" | "sole_trader", role = "owner", canHost = kind === "company") {
  return { org_id: orgId, profile_id: "u1", is_active: true, role, joined_at: `2027-01-0${orgId.length}`, organizations: { name, kind, can_host_projects: canHost } };
}
