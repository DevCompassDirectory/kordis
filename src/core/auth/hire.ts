// Whether this company may make something new: a project, a role, an invitation, an inquiry, a standing
// agreement (E00 2, COMPONENTS 4.12, ARCHITECTUUR 3.40). Reading and exporting can always. The database
// refuses it as well (can_hire); this only decides what the button says.
import { useQuery } from "@tanstack/react-query";
import { getSupabase } from "~/core/data/supabase";
import { today } from "~/core/i18n/format";
import type { ActiveParty } from "./activeParty";
import { hasPermission } from "./permissions";

/** A sole trader who hires has ten dossiers free (DATABASE 2.1, can_hire). */
export const freeDossiers = 10;

export type HireState =
  | { canHire: true; freeLeft?: number }
  | { canHire: false; reason: "cancelled" | "pilot_ended" | "free_used" | "no_role" };

export interface HireFacts {
  /** The row of the core module, if there ever was one. */
  core: { isActive: boolean; source: "subscription" | "pilot" | "free"; validUntil: string | null } | null;
  freeDossiersUsed: number;
}

export function hireState(party: ActiveParty, facts: HireFacts, now: Date = new Date()): HireState {
  // Never allowed is something else than not allowed now (COMPONENTS 6.6): then there is no button.
  if (!party.canHostProjects || !hasPermission(party.role, "project.create", { isProjectLead: true })) return { canHire: false, reason: "no_role" };
  const core = facts.core;
  const coreOn = core !== null && core.isActive && (core.validUntil === null || core.validUntil >= today(now));
  if (coreOn) return { canHire: true };
  if (party.kind === "sole_trader") {
    const left = freeDossiers - facts.freeDossiersUsed;
    return left > 0 ? { canHire: true, freeLeft: left } : { canHire: false, reason: "free_used" };
  }
  return { canHire: false, reason: core?.source === "pilot" ? "pilot_ended" : "cancelled" };
}

async function fetchHireFacts(orgId: string): Promise<HireFacts> {
  const client = getSupabase();
  if (!client) return { core: null, freeDossiersUsed: 0 };
  const [org, core] = await Promise.all([
    client.from("organizations").select("free_dossiers_used").eq("id", orgId).maybeSingle(),
    client.from("org_entitlements").select("is_active, source, valid_until").eq("org_id", orgId).eq("module_key", "core").maybeSingle(),
  ]);
  if (org.error) throw org.error;
  if (core.error) throw core.error;
  return {
    freeDossiersUsed: org.data?.free_dossiers_used ?? 0,
    core: core.data
      ? { isActive: core.data.is_active, source: core.data.source as "subscription" | "pilot" | "free", validUntil: core.data.valid_until }
      : null,
  };
}

/** The state for the company you work for. While it loads, nothing new can be made. */
export function useHireState(party: ActiveParty): HireState | null {
  return useMaybeHireState(party);
}

/** The same, for a page that may not have its party yet: then nothing. */
export function useMaybeHireState(party: ActiveParty | null): HireState | null {
  const query = useQuery({ queryKey: ["hire", party?.orgId ?? null], queryFn: () => fetchHireFacts(party!.orgId), enabled: party !== null });
  return party && query.data ? hireState(party, query.data) : null;
}
