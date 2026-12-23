// E7 Dossiers, overzicht (step 2.17, FLOWS KE-10 and KE-11): every dossier of the company over all projects,
// read through dossier_overview (0058_lists.sql). The database decides who sees what: owner and planner all,
// a project lead the dossiers of his own projects, a sole trader who hires the dossiers he made as the hiring
// side. This is the only list with the outcome in it (E7 8). Exporteren sends the locked dossiers of the
// selection to export-dossier; more than 20 and the file is made in the background, fetched later with
// {latest: true}.
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { callWithSession } from "~/core/auth/session";
import type { FunctionResult } from "~/core/data/callFunction";
import { getSupabase } from "~/core/data/supabase";
import { dossierOutcomes, dossierStates } from "~/core/status/enums";

function client() {
  const c = getSupabase();
  if (!c) throw new Error("Supabase is not configured");
  return c;
}

/** The most dossiers in one export (export-dossier MAX_SELECTION, dossiers.export.tooMany). */
export const maxSelection = 200;

export interface OverviewFilters {
  search?: string;
  projectId?: string;
  /** The job days overlap [from, to]; either side may be open. */
  from?: string;
  to?: string;
  state?: (typeof dossierStates)[number];
  outcome?: (typeof dossierOutcomes)[number];
  /** Withdrawn dossiers stand under a filter (E7 8): left out unless this, or state withdrawn. */
  withdrawn?: boolean;
}

const rowSchema = z.object({
  dossierId: z.string(),
  bookingId: z.string(),
  projectId: z.string(),
  projectName: z.string(),
  startsOn: z.string(),
  endsOn: z.string(),
  personName: z.string(),
  businessName: z.string().nullable(),
  roles: z.array(z.string()),
  state: z.enum(dossierStates),
  lockedAt: z.string().nullable(),
  outcome: z.enum(dossierOutcomes).nullable(),
  signature: z.object({ state: z.enum(["signed", "waiting", "none"]), waiting: z.array(z.string()) }),
  replacedBy: z.string().nullable(),
  replaces: z.string().nullable(),
});

const overviewSchema = z.object({
  total: z.number(),
  locked: z.number(),
  // The locked dossiers of the whole selection, also past the rows shown; at most 201 (one over the most).
  lockedIds: z.array(z.string()),
  projects: z.array(z.object({ id: z.string(), name: z.string() })),
  rows: z.array(rowSchema),
});

export type OverviewRow = z.infer<typeof rowSchema>;
export type Overview = z.infer<typeof overviewSchema>;

/** Null: not a member, or an employee. A shape this page does not know is an error, not an empty list. */
export function overviewFrom(raw: unknown): Overview | null {
  if (raw === null || raw === undefined) return null;
  return overviewSchema.parse(raw);
}

/** Only the filters that are set go to the database, so the key of the query is the same for the same list. */
export function cleanFilters(filters: OverviewFilters): OverviewFilters {
  const clean: OverviewFilters = {};
  const search = filters.search?.trim();
  if (search) clean.search = search;
  if (filters.projectId) clean.projectId = filters.projectId;
  if (filters.from) clean.from = filters.from;
  if (filters.to) clean.to = filters.to;
  if (filters.state) clean.state = filters.state;
  if (filters.outcome) clean.outcome = filters.outcome;
  if (filters.withdrawn) clean.withdrawn = true;
  return clean;
}

export async function dossierOverview(orgId: string, filters: OverviewFilters): Promise<Overview | null> {
  const { data, error } = await client().rpc("dossier_overview" as never, { p_org: orgId, p_filters: cleanFilters(filters) } as never);
  if (error) throw error;
  return overviewFrom(data);
}

export const dossierOverviewKey = (orgId: string, filters: OverviewFilters) => ["dossiers", orgId, cleanFilters(filters)] as const;

/** While a new filter loads, the list before it stays, so typing a name does not blink the page. */
export function useDossierOverview(orgId: string | null, filters: OverviewFilters) {
  return useQuery({
    queryKey: dossierOverviewKey(orgId ?? "", filters),
    queryFn: () => dossierOverview(orgId!, filters),
    enabled: orgId !== null,
    placeholderData: keepPreviousData,
  });
}

/**
 * The dossiers that go along in an export: the locked ones of the whole selection, from the database, so a
 * selection longer than the rows shown still sends them all. A draft or a withdrawn dossier never goes.
 */
export const exportIds = (overview: { lockedIds: string[] }) => overview.lockedIds;

export type SelectionExport = { url: string; fileName: string } | { busy: true };

/** Up to 20 the link comes at once; more and the answer is busy, and a notification follows. */
export function exportSelection(dossierIds: string[]): Promise<FunctionResult<SelectionExport>> {
  return callWithSession("export-dossier", { dossierIds });
}

/** The newest export of a selection by you in this company, for a day. Older or none: conflict gone. */
export function fetchLatestExport(orgId: string): Promise<FunctionResult<{ url: string; fileName: string }>> {
  return callWithSession("export-dossier", { latest: true, orgId });
}
