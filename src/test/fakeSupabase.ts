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
  /** Storage: an upload fails with this message when set (the passport, step 1.2). */
  uploadError?: string;
}

export function fakeSupabase({ user = null, tables = {}, rpc = {}, mfa = {}, uploadError }: FakeOptions) {
  let listener: Listener = () => undefined;
  const calls: Array<{ name: string; args: unknown }> = [];
  const files: Array<{ bucket: string; action: "upload" | "remove" | "link"; path: string }> = [];
  const writes: Array<{ table: string; action: "insert" | "delete" | "update" | "upsert"; rows?: unknown }> = [];
  const chain = (rows: Row[]): Record<string, unknown> => {
    let filtered = rows;
    const self: Record<string, unknown> = {
      select: () => self,
      eq: (column: string, value: unknown) => {
        filtered = filtered.filter((row) => !(column in row) || row[column] === value);
        return self;
      },
      neq: (column: string, value: unknown) => {
        filtered = filtered.filter((row) => !(column in row) || row[column] !== value);
        return self;
      },
      is: (column: string, value: unknown) => {
        filtered = filtered.filter((row) => !(column in row) || row[column] === value);
        return self;
      },
      // Ranges and or-filters are left to the rows the test gives.
      lte: () => self,
      gte: () => self,
      or: () => self,
      in: () => self,
      order: () => self,
      limit: () => self,
      maybeSingle: async () => ({ data: filtered[0] ?? null, error: null }),
      single: async () => (filtered[0] ? { data: filtered[0], error: null } : { data: null, error: { message: "no row" } }),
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
    from: (table: string) => ({
      ...chain(tables[table] ?? []),
      insert: async (rows: unknown) => {
        writes.push({ table, action: "insert", rows });
        return { data: null, error: null };
      },
      upsert: async (rows: unknown) => {
        writes.push({ table, action: "upsert", rows });
        return { data: null, error: null };
      },
      delete: () => {
        writes.push({ table, action: "delete" });
        return chain([]);
      },
      update: (rows: unknown) => {
        writes.push({ table, action: "update", rows });
        return chain([]);
      },
    }),
    storage: {
      from: (bucket: string) => ({
        upload: async (path: string) => {
          files.push({ bucket, action: "upload", path });
          return uploadError ? { data: null, error: { message: uploadError } } : { data: { path }, error: null };
        },
        remove: async (paths: string[]) => {
          for (const path of paths) files.push({ bucket, action: "remove", path });
          return { data: [], error: null };
        },
        createSignedUrl: async (path: string) => {
          files.push({ bucket, action: "link", path });
          return { data: { signedUrl: `https://files.test/${bucket}/${path}` }, error: null };
        },
      }),
    },
    rpc: async (name: string, args?: unknown) => {
      calls.push({ name, args });
      const answer = rpc[name];
      const data = typeof answer === "function" ? (answer as (a: unknown) => unknown)(args) : answer;
      // An Error as the answer is a refusal of the database.
      if (data instanceof Error) return { data: null, error: { message: data.message } };
      return { data: data ?? null, error: null };
    },
  };
  setSupabaseForTest(client as unknown as KordisClient);
  return { signOut: () => listener("SIGNED_OUT", null), calls, files, writes };
}

/** A membership as fetchMemberships reads it. */
export function membership(orgId: string, name: string, kind: "company" | "sole_trader", role = "owner", canHost = kind === "company") {
  return { org_id: orgId, profile_id: "u1", is_active: true, role, joined_at: `2027-01-0${orgId.length}`, organizations: { name, kind, can_host_projects: canHost } };
}
