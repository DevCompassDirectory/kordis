// The database for a function: PostgREST with the key with all rights. That key exists only here,
// in the function, and never in code that runs in a browser (CLAUDE.md).
import type { RateLimitHit } from "./rateLimit.ts";

export interface Db {
  rpc<T>(name: string, args: Record<string, unknown>): Promise<T>;
  insert<T>(table: string, row: Record<string, unknown>): Promise<T>;
}

export function createDb(url: string, serviceKey: string, doFetch: typeof fetch = fetch): Db {
  const headers = {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    "Content-Type": "application/json",
  };
  async function call<T>(path: string, body: unknown, extra: Record<string, string> = {}): Promise<T> {
    const response = await doFetch(`${url}/rest/v1/${path}`, {
      method: "POST",
      headers: { ...headers, ...extra },
      body: JSON.stringify(body),
    });
    if (!response.ok) throw new Error(`database ${path}: ${response.status}`);
    return (await response.json()) as T;
  }
  return {
    rpc: (name, args) => call(`rpc/${name}`, args),
    insert: async <T>(table: string, row: Record<string, unknown>) => {
      const rows = await call<T[]>(table, row, { Prefer: "return=representation" });
      return rows[0] as T;
    },
  };
}

export function rateLimitHit(db: Db): RateLimitHit {
  return (keyHash, action, max, windowSeconds) =>
    db.rpc<boolean>("rate_limit_hit", {
      p_key_hash: keyHash,
      p_action: action,
      p_max: max,
      p_window: `${windowSeconds} seconds`,
    });
}
