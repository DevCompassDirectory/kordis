// The check of a Dutch number at the KvK for one company (H2 4, DATABASE 12, ARCHITECTUUR 3.43). Used by
// verify-registration (the button on H2) and by register-account right after registering.
import type { KvkLookup } from "./kvk.ts";

export interface CheckStart {
  code: string;
  number: string | null;
}

export interface CheckDeps {
  start: (actor: string, orgId: string) => Promise<CheckStart>;
  cancel: (orgId: string) => Promise<void>;
  verified: (orgId: string, number: string) => Promise<string | null>;
  lookup: KvkLookup;
}

/** The check for one company, also used by register-account right after registering (DATABASE 12). */
export async function checkCompany(deps: CheckDeps, actor: string, orgId: string) {
  const started = await deps.start(actor, orgId);
  if (started.code === "not_found") return { state: "not_found" as const };
  if (started.code !== "ok" || !started.number) return { state: started.code === "daily" ? ("daily" as const) : ("foreign" as const) };
  const found = await deps.lookup(started.number);
  if (found.state === "unavailable") {
    await deps.cancel(orgId);
    return { state: "unavailable" as const };
  }
  if (found.state === "notFound") return { state: "notFound" as const };
  const at = await deps.verified(orgId, started.number);
  const { state: _state, ...kvk } = found;
  return { state: "verified" as const, at, kvk };
}

