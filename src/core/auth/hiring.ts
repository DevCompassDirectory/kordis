// Modules en abonnement (H4, ARCHITECTUUR 3.45): what a company has, until when, and for a sole trader
// Zelf mensen inhuren. Turning it on goes through enable-hiring, which records the acceptance of the
// processing agreement; turning it off through disable_hiring. Crew leveren (H4 10, ARCHITECTUUR 3.107) is the
// flag can_supply_crew, on and off through set_crew_supply for the owner: no new acceptance.
import type { FunctionResult } from "~/core/data/callFunction";
import { getSupabase } from "~/core/data/supabase";
import { callWithSession } from "./session";

export const freeDossiers = 10;

export interface Plan {
  kind: "company" | "sole_trader";
  canHostProjects: boolean;
  /** Crew leveren aan (H4 10). */
  canSupplyCrew: boolean;
  /** Since when Crew leveren was first on (0084); null when it never was. */
  crewSupplySince: string | null;
  freeLeft: number;
  /** The core module: from the pilot, a subscription or free, and until when. Null: none that holds. */
  core: { source: "pilot" | "subscription" | "free"; validUntil: string | null } | null;
}

export async function fetchPlan(orgId: string, today: string = new Date().toISOString().slice(0, 10)): Promise<Plan> {
  const client = getSupabase();
  if (!client) throw new Error("Supabase is not configured");
  const [org, rights] = await Promise.all([
    client.from("organizations").select("kind, can_host_projects, can_supply_crew, crew_supply_since, free_dossiers_used").eq("id", orgId).single(),
    client.from("org_entitlements").select("source, valid_until").eq("org_id", orgId).eq("module_key", "core").eq("is_active", true),
  ]);
  if (org.error) throw org.error;
  if (rights.error) throw rights.error;
  const holds = (rights.data ?? []).find((r) => r.valid_until === null || r.valid_until >= today);
  return {
    kind: org.data.kind === "sole_trader" ? "sole_trader" : "company",
    canHostProjects: org.data.can_host_projects,
    canSupplyCrew: org.data.can_supply_crew,
    crewSupplySince: org.data.crew_supply_since ?? null,
    freeLeft: Math.max(0, freeDossiers - org.data.free_dossiers_used),
    core: holds ? { source: holds.source as "pilot" | "subscription" | "free", validUntil: holds.valid_until } : null,
  };
}

export async function enableHiring(orgId: string): Promise<FunctionResult<unknown>> {
  return callWithSession("enable-hiring", { orgId, acceptDpa: true });
}

/** Zelf mensen inhuren uit: refused while a job runs, or while Crew leveren is on (H4 10). */
export async function disableHiring(orgId: string): Promise<"ok" | "running" | "crew_on" | "failed"> {
  const client = getSupabase();
  if (!client) return "failed";
  const { data, error } = await client.rpc("disable_hiring", { p_org: orgId });
  if (error) return "failed";
  return data === "ok" ? "ok" : data === "conflict" ? "running" : data === "crew_on" ? "crew_on" : "failed";
}

/** Whether the company may make something new now: can_hire in the database (DATABASE 2.1). */
export function planOpen(plan: Plan): boolean {
  return plan.canHostProjects && (plan.core !== null || (plan.kind === "sole_trader" && plan.freeLeft > 0));
}

export type CrewSupplyOutcome = "ok" | "not_found" | "needs_hiring" | "closed" | "conflict" | "failed";

/** Crew leveren aan or uit (H4 10), for the owner. */
export async function setCrewSupply(orgId: string, on: boolean): Promise<CrewSupplyOutcome> {
  const client = getSupabase();
  if (!client) return "failed";
  const { data, error } = await client.rpc("set_crew_supply", { p_org: orgId, p_on: on });
  if (error) return "failed";
  const code = data as unknown as string;
  return code === "ok" || code === "not_found" || code === "needs_hiring" || code === "closed" || code === "conflict" ? code : "failed";
}
