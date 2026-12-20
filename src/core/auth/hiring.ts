// Modules en abonnement (H4, ARCHITECTUUR 3.45): what a company has, until when, and for a sole trader
// Zelf mensen inhuren. Turning it on goes through enable-hiring, which records the acceptance of the
// processing agreement; turning it off through disable_hiring.
import { type FunctionResult, callFunction } from "~/core/data/callFunction";
import { getSupabase } from "~/core/data/supabase";
import { accessToken } from "./session";

export const freeDossiers = 10;

export interface Plan {
  kind: "company" | "sole_trader";
  canHostProjects: boolean;
  freeLeft: number;
  /** The core module: from the pilot, a subscription or free, and until when. Null: none that holds. */
  core: { source: "pilot" | "subscription" | "free"; validUntil: string | null } | null;
}

export async function fetchPlan(orgId: string, today: string = new Date().toISOString().slice(0, 10)): Promise<Plan> {
  const client = getSupabase();
  if (!client) throw new Error("Supabase is not configured");
  const [org, rights] = await Promise.all([
    client.from("organizations").select("kind, can_host_projects, free_dossiers_used").eq("id", orgId).single(),
    client.from("org_entitlements").select("source, valid_until").eq("org_id", orgId).eq("module_key", "core").eq("is_active", true),
  ]);
  if (org.error) throw org.error;
  if (rights.error) throw rights.error;
  const holds = (rights.data ?? []).find((r) => r.valid_until === null || r.valid_until >= today);
  return {
    kind: org.data.kind === "sole_trader" ? "sole_trader" : "company",
    canHostProjects: org.data.can_host_projects,
    freeLeft: Math.max(0, freeDossiers - org.data.free_dossiers_used),
    core: holds ? { source: holds.source as "pilot" | "subscription" | "free", validUntil: holds.valid_until } : null,
  };
}

export async function enableHiring(orgId: string): Promise<FunctionResult<unknown>> {
  return callFunction("enable-hiring", { orgId, acceptDpa: true }, { accessToken: await accessToken() });
}

export async function disableHiring(orgId: string): Promise<"ok" | "running" | "failed"> {
  const client = getSupabase();
  if (!client) return "failed";
  const { data, error } = await client.rpc("disable_hiring", { p_org: orgId });
  if (error) return "failed";
  return data === "ok" ? "ok" : data === "conflict" ? "running" : "failed";
}
