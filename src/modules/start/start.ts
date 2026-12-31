// E1 Startpunt (O.43, E1, E00): what asks for attention today, in five groups. Each group is its own call of
// start_tasks, so a slow or failing group does not hold the page up (E1 6). The database decides who sees what: a
// project lead only his own projects and nothing only a planner can do, an employee only what he signs. Never an
// outcome and never a price.
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { getSupabase } from "~/core/data/supabase";

function client() {
  const c = getSupabase();
  if (!c) throw new Error("Supabase is not configured");
  return c;
}

/** The groups, in the order of Wat op je wacht (E1 3). */
export const startGroups = ["plan", "doc", "sign", "exp", "other"] as const;
export type StartGroup = (typeof startGroups)[number];

const project = { projectId: z.string(), projectName: z.string() };
const job = { ...project, bookingId: z.string(), name: z.string(), startsOn: z.string() };

const rowSchema = z.discriminatedUnion("kind", [
  // Planning.
  z.object({
    kind: z.literal("choose"),
    ...project,
    startsOn: z.string(),
    count: z.number(),
    /** How many of them came from a supplier; its name when there is only one. */
    crew: z.number(),
    supplierName: z.string().nullable(),
  }),
  z.object({ kind: z.literal("confirmPlanning"), ...project, startsOn: z.string(), count: z.number() }),
  z.object({ kind: z.literal("otherTerms"), ...project, recipientId: z.string(), name: z.string(), startsOn: z.string() }),
  z.object({ kind: z.literal("proposal"), ...job }),
  // Dossier. A job with no dossier yet is to be completed as well: then there is no dossier id.
  z.object({ kind: z.literal("complete"), ...job, dossierId: z.string().nullable(), roles: z.string().nullable() }),
  z.object({ kind: z.literal("lock"), ...job, dossierId: z.string(), roles: z.string().nullable() }),
  // Tekenen.
  z.object({
    kind: z.literal("sign"),
    requestId: z.string(),
    documentKind: z.string(),
    document: z.string(),
    name: z.string().nullable(),
    projectName: z.string().nullable(),
  }),
  z.object({ kind: z.literal("agreement"), connectionId: z.string(), name: z.string() }),
  // Loopt af.
  z.object({
    kind: z.literal("holdExpiring"),
    ...project,
    recipientId: z.string(),
    name: z.string(),
    date: z.string(),
    days: z.array(z.string()),
  }),
  z.object({ kind: z.literal("certificate"), ...job, certificate: z.string(), date: z.string() }),
  z.object({ kind: z.literal("intake"), ...job, date: z.string() }),
  z.object({ kind: z.literal("abroad"), ...job, item: z.string(), date: z.string() }),
  // Wacht op ander.
  z.object({ kind: z.literal("waitDocs"), ...job, missing: z.number(), total: z.number() }),
  z.object({
    kind: z.literal("noSignature"),
    requestId: z.string(),
    document: z.string(),
    // A standing agreement has no project.
    projectId: z.string().nullable(),
    projectName: z.string().nullable(),
    name: z.string(),
    since: z.string(),
  }),
  z.object({
    kind: z.literal("askNoAnswer"),
    ...project,
    startsOn: z.string(),
    people: z.number(),
    suppliers: z.number(),
    waiting: z.number(),
    open: z.number(),
  }),
]);

export type StartRow = z.infer<typeof rowSchema>;

const envelope = z.object({ rows: z.array(z.unknown()) });

/**
 * The rows of one group, the most urgent first, as the database sorts them. Null (not a member) is no
 * rows. A row of a kind this version does not know is left out, so a group that grows with a module
 * (E1 8) does not break an older page.
 */
export function startRowsFrom(raw: unknown): StartRow[] {
  if (raw === null || raw === undefined) return [];
  const { rows } = envelope.parse(raw);
  return rows.flatMap((row) => {
    const parsed = rowSchema.safeParse(row);
    return parsed.success ? [parsed.data] : [];
  });
}

async function startItems(orgId: string, group: StartGroup): Promise<StartRow[]> {
  const { data, error } = await client().rpc("start_tasks" as never, { p_org: orgId, p_group: group } as never);
  if (error) throw error;
  return startRowsFrom(data);
}

export function useStartGroup(orgId: string, group: StartGroup, enabled = true) {
  return useQuery({ queryKey: ["start", orgId, group], queryFn: () => startItems(orgId, group), enabled });
}

/** How many days from today to a day, both without time. */
export function daysFrom(today: string, day: string): number {
  return Math.round((Date.parse(`${day}T12:00:00Z`) - Date.parse(`${today}T12:00:00Z`)) / 86_400_000);
}

// ---------------------------------------------------------------- the figures (start_overview, 0126)
// The four numbers, the occupancy of thirteen weeks, the upcoming projects and the band. The same count as
// Inplannen. Null for an employee: he gets no figures. Never a price, never an outcome.

const figuresSchema = z.object({
  running: z.number(),
  runningOptions: z.number(),
  openPlaces: z.number(),
  openProjects: z.number(),
  dossiersOpen: z.number(),
  dossiersMine: z.number(),
  dossiersFirstDay: z.string().nullable(),
  weeks: z.array(z.object({ startsOn: z.string(), needed: z.number(), filled: z.number(), firm: z.number() })),
  upcoming: z.array(
    z.object({
      projectId: z.string(),
      name: z.string(),
      startsOn: z.string(),
      endsOn: z.string(),
      city: z.string().nullable(),
      clientConfirmedAt: z.string().nullable(),
      planningConfirmedAt: z.string().nullable(),
      filled: z.number(),
      firm: z.number(),
      total: z.number(),
      dossiersDone: z.number(),
      dossiersTotal: z.number(),
    }),
  ),
  urgent: z.object({ projectId: z.string(), name: z.string(), open: z.number(), firstDay: z.string(), names: z.number() }).nullable(),
});

export type StartFigures = z.infer<typeof figuresSchema>;

export function startFiguresFrom(raw: unknown): StartFigures | null {
  if (raw === null || raw === undefined) return null;
  return figuresSchema.parse(raw);
}

async function startFigures(orgId: string): Promise<StartFigures | null> {
  const { data, error } = await client().rpc("start_overview" as never, { p_org: orgId } as never);
  if (error) throw error;
  return startFiguresFrom(data);
}

export function useStartFigures(orgId: string, enabled = true) {
  return useQuery({ queryKey: ["start", orgId, "figures"], queryFn: () => startFigures(orgId), enabled });
}

/** The totals under the chart, over the weeks it shows. */
export function weekTotals(weeks: StartFigures["weeks"]) {
  const sum = (key: "needed" | "filled" | "firm") => weeks.reduce((total, w) => total + w[key], 0);
  const [needed, filled, firm] = [sum("needed"), sum("filled"), sum("firm")];
  return { places: needed, firm, tentative: filled - firm, open: needed - filled };
}

/** Goedemorgen until twelve, goedemiddag until six, then goedenavond. */
export function dayPart(hour: number): "morning" | "afternoon" | "evening" {
  return hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening";
}
