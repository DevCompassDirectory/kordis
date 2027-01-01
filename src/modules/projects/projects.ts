// The data of the projects (E2 to E5, ARCHITECTUUR 3.62). Read through project_overview and project_detail,
// which give the names of the leads and, per job, the facts for the step of that person; changed through
// create_project, update_project and set_project_archived only (0038_projects.sql).
import { callWithSession } from "~/core/auth/session";
import type { FunctionResult } from "~/core/data/callFunction";
import { reportError } from "~/core/data/reportError";
import { getSupabase } from "~/core/data/supabase";
import { projectStand, type Stand } from "~/core/patterns";
import { type PersonStepInput, type StepFacts, stepInput } from "~/core/status/personStep";

function client() {
  const c = getSupabase();
  if (!c) throw new Error("Supabase is not configured");
  return c;
}

/** Nederland and the six countries with rules (DOSSIER 9), in this order. */
export const workCountries = ["NL", "BE", "DE", "FR", "AT", "CH", "GB"] as const;
export type WorkCountry = (typeof workCountries)[number];
export const countryKey = (code: string) => `common.country.${code.toLowerCase()}` as `common.country.${Lowercase<WorkCountry>}`;
export const isWorkCountry = (code: string): code is WorkCountry => (workCountries as readonly string[]).includes(code);

export interface Lead {
  profileId: string;
  firstName: string;
  lastName: string;
}
export const leadName = (lead: Pick<Lead, "firstName" | "lastName">) => `${lead.firstName} ${lead.lastName}`.trim();

export type Viewer = "manager" | "project_lead";

export interface Project {
  id: string;
  name: string;
  reference: string | null;
  startsOn: string;
  endsOn: string;
  locationName: string | null;
  city: string | null;
  countryCode: string;
  clientName: string | null;
  isAutoCreated: boolean;
  archivedAt: string | null;
  leads: Lead[];
  /** De projectleider op locatie (ARCHITECTUUR 3.98). project_detail gives it, and the list since 0128. */
  contact: ProjectContact | null;
  /** The address of the work site, for Kosten (0129). Only project_detail. */
  address: string | null;
  /** The budget for hiring in cents, for owner and planner only (0129). Only project_detail. */
  budgetCents: number | null;
  /** One per job that was not declined or cancelled, as personStep wants it. */
  people: PersonStepInput[];
  viewer: Viewer;
  /** What a row of the list shows (project_places, 0128). Only the list. */
  places: ProjectPlaces | null;
  /** The raming of Kosten (O.54): only in Projecten, only for owner and planner; null for anyone else. */
  cost: { estimateCents: number; fullCents: number | null } | null;
  /** Optie, Voorlopig or Vast follows from these two (projectStand, O.42). */
  clientConfirmedAt: string | null;
  planningConfirmedAt: string | null;
}

/**
 * The places of the shifts, filled never more than needed (0078), firm once confirmed (0119); the shifts and the days;
 * the names that wait for a choice and whether the planning can be confirmed, counted as on the Startpunt (0128).
 */
export interface ProjectPlaces {
  total: number;
  filled: number;
  firm: number;
  shifts: number;
  days: number;
  toChoose: number;
  canConfirm: boolean;
  /** The open places from today: a place of a day gone by asks for nothing any more (0127). */
  openAhead: number;
}

export interface ProjectContact {
  name: string | null;
  phone: string | null;
  email: string | null;
  /** Where people park, for Praktisch in the chat (0144). Only when it is set. */
  parking: string | null;
}

type StepRow = StepFacts;

interface ProjectRow {
  id: string;
  name: string;
  reference: string | null;
  starts_on: string;
  ends_on: string;
  location_name: string | null;
  city: string | null;
  country_code: string;
  client_name: string | null;
  is_auto_created: boolean;
  archived_at: string | null;
  leads: unknown;
  people: unknown;
  viewer: string;
  contact?: unknown;
  address?: string | null;
  budget_cents?: number | null;
  client_confirmed_at: string | null;
  planning_confirmed_at: string | null;
}

export function contactFrom(raw: unknown): ProjectContact | null {
  if (!raw || typeof raw !== "object") return null;
  const c = raw as Record<string, unknown>;
  const field = (v: unknown) => (typeof v === "string" && v.trim() !== "" ? v : null);
  const contact = {
    name: field(c.name),
    phone: field(c.phone),
    email: field(c.email),
    parking: field(c.parking),
  };
  return contact.name || contact.phone || contact.email || contact.parking ? contact : null;
}

function toProject(row: ProjectRow): Project {
  const viewer: Viewer = row.viewer === "manager" ? "manager" : "project_lead";
  const leads =
    (row.leads as Array<{
      profile_id: string;
      first_name: string | null;
      last_name: string | null;
    }>) ?? [];
  const people = (row.people as StepRow[]) ?? [];
  return {
    id: row.id,
    name: row.name,
    reference: row.reference,
    startsOn: row.starts_on,
    endsOn: row.ends_on,
    locationName: row.location_name,
    city: row.city,
    countryCode: row.country_code,
    clientName: row.client_name,
    isAutoCreated: row.is_auto_created,
    archivedAt: row.archived_at,
    leads: leads.map((l) => ({
      profileId: l.profile_id,
      firstName: l.first_name ?? "",
      lastName: l.last_name ?? "",
    })),
    contact: contactFrom(row.contact),
    address: row.address ?? null,
    budgetCents: row.budget_cents ?? null,
    people: people.map((p) => stepInput(p, viewer)),
    viewer,
    places: null,
    cost: null,
    clientConfirmedAt: row.client_confirmed_at ?? null,
    planningConfirmedAt: row.planning_confirmed_at ?? null,
  };
}

export async function fetchProjects(orgId: string): Promise<Project[]> {
  const [overview, places, costs] = await Promise.all([
    client().rpc("project_overview", { p_org: orgId }),
    client().rpc("project_places", { p_org: orgId }),
    client().rpc("project_cost_totals", { p_org: orgId }),
  ]);
  if (overview.error) throw overview.error;
  if (places.error) throw places.error;
  // Without the raming the list still works: each row then says there is no raming yet.
  if (costs.error) reportError(costs.error);
  const byProject = new Map((places.data ?? []).map((p) => [p.project_id, p]));
  type CostRow = { project_id: string; estimate_cents: number; full_cents: number | null };
  const costOf = new Map(((costs.error ? [] : (costs.data ?? [])) as CostRow[]).map((c) => [c.project_id, c]));
  return ((overview.data ?? []) as ProjectRow[]).map((row) => {
    const p = byProject.get(row.id);
    return {
      ...toProject(row),
      contact: contactFrom(p?.contact),
      cost: (() => {
        const c = costOf.get(row.id);
        return c ? { estimateCents: Number(c.estimate_cents), fullCents: c.full_cents === null ? null : Number(c.full_cents) } : null;
      })(),
      places: p
        ? {
            total: p.total,
            filled: p.filled,
            firm: p.firm,
            shifts: p.shifts,
            days: p.days,
            toChoose: p.to_choose,
            canConfirm: p.can_confirm,
            openAhead: p.open_ahead,
          }
        : null,
    };
  });
}

/** Null when it does not exist or may not be seen: one answer (I1). */
export async function fetchProject(id: string): Promise<Project | null> {
  const { data, error } = await client().rpc("project_detail", {
    p_project: id,
  });
  if (error) throw error;
  const row = ((data ?? []) as ProjectRow[])[0];
  return row ? toProject(row) : null;
}

export async function fetchLeadCandidates(orgId: string): Promise<Lead[]> {
  const { data, error } = await client().rpc("project_lead_candidates", {
    p_org: orgId,
  });
  if (error) throw error;
  return (data ?? []).map((r) => ({
    profileId: r.profile_id,
    firstName: r.first_name ?? "",
    lastName: r.last_name ?? "",
  }));
}

export interface ProjectValues {
  name: string;
  startsOn: string;
  endsOn: string;
  locationName: string;
  city: string;
  countryCode: WorkCountry;
  reference: string;
  clientName: string;
  leads: string[];
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  /** Parkeren at the location (0144): empty is none. */
  parking: string;
  address: string;
  /** Only owner and planner have it in the form; null is no budget. */
  budgetCents: number | null;
  /** The client confirmed the project: no longer an option. Only owner and planner set it. */
  confirmed: boolean;
}

export const projectValues = (project: Project): ProjectValues => ({
  name: project.name,
  startsOn: project.startsOn,
  endsOn: project.endsOn,
  locationName: project.locationName ?? "",
  city: project.city ?? "",
  countryCode: isWorkCountry(project.countryCode) ? project.countryCode : "NL",
  reference: project.reference ?? "",
  clientName: project.clientName ?? "",
  leads: project.leads.map((l) => l.profileId),
  contactName: project.contact?.name ?? "",
  contactPhone: project.contact?.phone ?? "",
  contactEmail: project.contact?.email ?? "",
  parking: project.contact?.parking ?? "",
  address: project.address ?? "",
  budgetCents: project.budgetCents,
  confirmed: project.clientConfirmedAt !== null,
});

const contactOf = (values: ProjectValues) => ({
  name: values.contactName,
  phone: values.contactPhone,
  email: values.contactEmail,
  parking: values.parking,
});

/** `leads` and the budget only for owner and planner, who may set them. */
export async function createProject(orgId: string, values: ProjectValues, assignLeads: boolean): Promise<string> {
  const { data, error } = await client().rpc("create_project", {
    target_org: orgId,
    project_name: values.name,
    starts: values.startsOn,
    ends: values.endsOn,
    location: values.locationName,
    project_city: values.city,
    country: values.countryCode,
    reference_code: values.reference,
    client: values.clientName,
    leads: assignLeads ? values.leads : (null as unknown as string[]),
    contact: contactOf(values),
    p_confirmed: values.confirmed,
    p_address: values.address,
    p_budget: assignLeads ? (values.budgetCents as number) : (null as unknown as number),
  });
  if (error) throw error;
  return data as string;
}

/**
 * A new project from an old one, in one step (0094, 0129): the roles, the days with shifts moved to the new period, and
 * with `documents` the documents. Names, jobs and dossiers never go along; with `people` those asked before stand
 * ready in Uitvragen, without being sent anything.
 */
export async function duplicateProject(
  sourceId: string,
  values: ProjectValues,
  assignLeads: boolean,
  what: { documents: boolean; people: boolean },
): Promise<string> {
  const { data, error } = await client().rpc("duplicate_project", {
    p_source: sourceId,
    project_name: values.name,
    starts: values.startsOn,
    ends: values.endsOn,
    location: values.locationName,
    project_city: values.city,
    country: values.countryCode,
    reference_code: values.reference,
    client: values.clientName,
    leads: assignLeads ? values.leads : (null as unknown as string[]),
    contact: contactOf(values),
    p_confirmed: values.confirmed,
    p_address: values.address,
    p_budget: assignLeads ? (values.budgetCents as number) : (null as unknown as number),
    p_documents: what.documents,
    p_people: what.people,
  });
  if (error) throw error;
  return data as string;
}

export type UpdateOutcome =
  { outcome: "ok" } | { outcome: "outside_period"; names: string[] } | { outcome: "not_allowed" | "not_found" | "archived" | "invalid" };

export async function updateProject(id: string, values: ProjectValues, assignLeads: boolean): Promise<UpdateOutcome> {
  const { data, error } = await client().rpc("update_project", {
    p_project: id,
    p_name: values.name,
    p_starts: values.startsOn,
    p_ends: values.endsOn,
    p_location: values.locationName,
    p_city: values.city,
    p_country: values.countryCode,
    p_reference: values.reference,
    p_client: values.clientName,
    p_leads: assignLeads ? values.leads : (null as unknown as string[]),
    p_contact: contactOf(values),
    p_address: values.address,
    p_budget: values.budgetCents as number,
    p_budget_set: assignLeads,
  });
  if (error) throw error;
  const row = (data ?? [])[0];
  if (row?.outcome === "outside_period") return { outcome: "outside_period", names: row.names ?? [] };
  if (row?.outcome === "ok") return { outcome: "ok" };
  return {
    outcome: (row?.outcome ?? "invalid") as "not_allowed" | "not_found" | "archived" | "invalid",
  };
}

/** Owner and planner only. Back to an option is refused once the planning is confirmed (planned). */
export async function setClientConfirmed(id: string, confirmed: boolean): Promise<boolean> {
  const { data, error } = await client().rpc("set_project_client_confirmed", {
    p_project: id,
    p_confirmed: confirmed,
  });
  if (error) throw error;
  return data === "ok";
}

export type ArchiveOutcome = "ok" | "busy" | "not_allowed" | "not_found";

export async function setArchived(id: string, archived: boolean): Promise<ArchiveOutcome> {
  const { data, error } = await client().rpc("set_project_archived", {
    p_project: id,
    p_archived: archived,
  });
  if (error) throw error;
  return data as ArchiveOutcome;
}

export type ProjectTab = "current" | "past" | "archive";

/** Which list a project is in: the archive, or by its last day against today. */
export function projectTab(project: Pick<Project, "archivedAt" | "endsOn">, today: string): ProjectTab {
  if (project.archivedAt) return "archive";
  return project.endsOn < today ? "past" : "current";
}

export type PeriodFilter = "month" | "quarter";

/** The last day of a period: the end of this month, or of the third month counting this one. */
function periodEnd(period: PeriodFilter, today: string): string {
  const [y, m] = today.split("-").map(Number) as [number, number];
  const months = period === "month" ? 1 : 3;
  const end = new Date(Date.UTC(y, m - 1 + months, 0));
  return end.toISOString().slice(0, 10);
}

export interface ProjectFilter {
  tab: ProjectTab;
  search: string;
  /** Deze maand, or Komende 3 maanden: the project has a day between the first of this month and the end of that. */
  period: PeriodFilter | null;
  stand: Stand | null;
}

/** The list of a tab. Lopend en komend: the next first. Geweest and Archief: the latest first (ARCHITECTUUR 3.62). */
export function filterProjects(projects: Project[], filter: ProjectFilter, today: string): Project[] {
  const query = filter.search.trim().toLowerCase();
  const end = filter.period ? periodEnd(filter.period, today) : null;
  const list = projects.filter(
    (p) =>
      projectTab(p, today) === filter.tab &&
      (end === null || (p.startsOn <= end && p.endsOn >= `${today.slice(0, 7)}-01`)) &&
      (filter.stand === null || projectStand(p.clientConfirmedAt, p.planningConfirmedAt) === filter.stand) &&
      (query === "" || [p.name, p.reference, p.locationName, p.city].some((v) => (v ?? "").toLowerCase().includes(query))),
  );
  return list.sort((a, b) => (filter.tab === "current" ? a.startsOn.localeCompare(b.startsOn) : b.startsOn.localeCompare(a.startsOn)));
}

/** How many projects each tab has, for the counts after the names. */
export function tabCounts(projects: Project[], today: string): Record<ProjectTab, number> {
  const counts = { current: 0, past: 0, archive: 0 };
  for (const p of projects) counts[projectTab(p, today)] += 1;
  return counts;
}

export type ProjectWait = { kind: "choose" | "dossiers" | "open"; count: number } | { kind: "confirm" };

/**
 * The one thing that waits on you for a project (E2 3): names to choose and the planning to confirm in Inplannen,
 * dossiers in Dossiers, open places in Uitvragen, in that order. Only for what still runs: Geweest and Archief have none.
 */
export function projectWait(project: Project, dossiersWaiting: number, today: string): ProjectWait | null {
  if (projectTab(project, today) !== "current") return null;
  const places = project.places;
  if (places && places.toChoose > 0) return { kind: "choose", count: places.toChoose };
  if (places?.canConfirm) return { kind: "confirm" };
  if (dossiersWaiting > 0) return { kind: "dossiers", count: dossiersWaiting };
  const open = places?.openAhead ?? 0;
  return open > 0 ? { kind: "open", count: open } : null;
}

/** Exporteer alle dossiers (E4 3, step 2.16): one pdf with a bundle per locked dossier, as a link of five minutes. */
export function exportProject(projectId: string): Promise<FunctionResult<{ url: string; fileName: string }>> {
  return callWithSession("export-dossier", { projectId });
}

/** What Project verwijderen would take with it (ARCHITECTUUR 3.141). Null for whoever may not delete it. */
export interface DeletePreview {
  enabled: boolean;
  counts?: {
    bookings: number;
    dossiers: number;
    lockedDossiers: number;
    documents: number;
    signatures: number;
    shifts: number;
    inquiries: number;
    crewRequests: number;
    messages: number;
  };
}

export async function fetchDeletePreview(id: string): Promise<DeletePreview | null> {
  const { data, error } = await client().rpc("project_delete_preview", { p_project: id });
  if (error) throw error;
  return (data as DeletePreview | null) ?? null;
}

/** Deletes the project with everything on it, with its name typed as it stands (delete-project). */
export function deleteProject(id: string, name: string): Promise<FunctionResult<{ projectId: string }>> {
  return callWithSession("delete-project", { projectId: id, name });
}

/** Whether Project verwijderen is on (app_settings, which everyone signed in reads). */
export async function fetchDeleteEnabled(): Promise<boolean> {
  const { data, error } = await client().from("app_settings").select("value").eq("key", "project_delete_enabled").maybeSingle();
  if (error) throw error;
  return Number(data?.value) === 1;
}
