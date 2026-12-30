// E1 Startpunt (step 2.17, E1, E00): what asks for attention today, in five groups. Each group is its own
// call of start_items, so a slow or failing group does not hold the page up (E1 6). The database decides
// who sees what: a project lead only his own projects, an employee only what he signs. Never an outcome:
// the rows say that a dossier is to be completed or locked, not what came out of it (E1 8).
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { getSupabase } from "~/core/data/supabase";

function client() {
  const c = getSupabase();
  if (!c) throw new Error("Supabase is not configured");
  return c;
}

/** The groups, in the order of the page (E1 3). */
export const startGroups = [
  "you",
  "sign",
  "expiring",
  "others",
  "week",
] as const;
export type StartGroup = (typeof startGroups)[number];

const job = {
  bookingId: z.string(),
  projectId: z.string(),
  projectName: z.string(),
  name: z.string(),
  startsOn: z.string(),
};

const rowSchema = z.discriminatedUnion("kind", [
  // Wacht op jou. A job with no dossier yet is to be completed as well: then there is no dossier id.
  z.object({
    kind: z.literal("complete"),
    ...job,
    dossierId: z.string().nullable(),
  }),
  z.object({ kind: z.literal("lock"), ...job, dossierId: z.string() }),
  z.object({ kind: z.literal("lock_lead"), ...job, dossierId: z.string() }),
  z.object({ kind: z.literal("proposal"), ...job }),
  z.object({
    kind: z.literal("agreement"),
    connectionId: z.string(),
    name: z.string(),
  }),
  z.object({
    kind: z.literal("assign"),
    inquiryId: z.string(),
    inquiryName: z.string(),
    count: z.number(),
  }),
  // Te tekenen.
  z.object({
    kind: z.literal("sign"),
    requestId: z.string(),
    documentId: z.string(),
    document: z.string(),
    projectName: z.string().nullable(),
    askedAt: z.string(),
  }),
  // Loopt af.
  z.object({
    kind: z.literal("certificate"),
    ...job,
    certificate: z.string(),
    date: z.string(),
  }),
  z.object({ kind: z.literal("intake"), ...job, date: z.string() }),
  z.object({
    kind: z.literal("abroad"),
    bookingId: z.string(),
    projectId: z.string(),
    projectName: z.string(),
    name: z.string(),
    item: z.string(),
    date: z.string(),
  }),
  z.object({
    kind: z.literal("inquiryDue"),
    inquiryId: z.string(),
    inquiryName: z.string(),
    date: z.string(),
  }),
  // Wacht op een ander.
  z.object({
    kind: z.literal("noAnswer"),
    ...job,
    since: z.string(),
    remindedToday: z.boolean(),
    canRemind: z.boolean(),
  }),
  z.object({
    kind: z.literal("noSignature"),
    requestId: z.string(),
    documentId: z.string(),
    document: z.string(),
    // A standing agreement has no project.
    projectId: z.string().nullable().optional(),
    projectName: z.string().nullable(),
    name: z.string(),
    since: z.string(),
    canRemind: z.boolean(),
  }),
  // Deze week.
  z.object({
    kind: z.literal("project"),
    projectId: z.string(),
    projectName: z.string(),
    startsOn: z.string(),
    complete: z.number(),
    total: z.number(),
  }),
]);

export type StartRow = z.infer<typeof rowSchema>;
export type StartKind = StartRow["kind"];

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

export async function startItems(
  orgId: string,
  group: StartGroup,
): Promise<StartRow[]> {
  const { data, error } = await client().rpc(
    "start_items" as never,
    { p_org: orgId, p_group: group } as never,
  );
  if (error) throw error;
  return startRowsFrom(data);
}

export const startGroupKey = (orgId: string, group: StartGroup) =>
  ["start", orgId, group] as const;

export function useStartGroup(
  orgId: string,
  group: StartGroup,
  enabled = true,
) {
  return useQuery({
    queryKey: startGroupKey(orgId, group),
    queryFn: () => startItems(orgId, group),
    enabled,
  });
}

/** How many days from today to a day, both without time. */
export function daysFrom(today: string, day: string): number {
  return Math.round(
    (Date.parse(`${day}T12:00:00Z`) - Date.parse(`${today}T12:00:00Z`)) /
      86_400_000,
  );
}

// ---------------------------------------------------------------- the figures (D.7c, start_figures, 0087)
// The four numbers, the occupancy per week, the upcoming projects and the place that asks for attention first.
// The same count as Inhuur. Null for an employee: he gets no figures. Never a price, never an outcome.

const figuresSchema = z.object({
  running: z.number(),
  thisWeek: z.number(),
  openPlaces: z.number(),
  openProjects: z.number(),
  dossiersOpen: z.number(),
  dossiersTotal: z.number(),
  weeks: z.array(
    z.object({
      startsOn: z.string(),
      week: z.number(),
      shifts: z.number(),
      needed: z.number(),
      filled: z.number(),
      firm: z.number(),
      crew: z.number(),
      open: z.number(),
    }),
  ),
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
    }),
  ),
  urgent: z
    .object({ projectId: z.string(), name: z.string(), open: z.number() })
    .nullable(),
});

export type StartFigures = z.infer<typeof figuresSchema>;

export function startFiguresFrom(raw: unknown): StartFigures | null {
  if (raw === null || raw === undefined) return null;
  return figuresSchema.parse(raw);
}

export async function startFigures(
  orgId: string,
): Promise<StartFigures | null> {
  const { data, error } = await client().rpc(
    "start_figures" as never,
    { p_org: orgId } as never,
  );
  if (error) throw error;
  return startFiguresFrom(data);
}

export function useStartFigures(orgId: string, enabled = true) {
  return useQuery({
    queryKey: ["start", orgId, "figures"],
    queryFn: () => startFigures(orgId),
    enabled,
  });
}

/** The totals under the chart: over the six weeks. */
export function weekTotals(figures: StartFigures) {
  return figures.weeks.reduce(
    (sum, w) => ({
      shifts: sum.shifts + w.shifts,
      filled: sum.filled + w.filled,
      open: sum.open + w.open,
      crew: sum.crew + w.crew,
    }),
    { shifts: 0, filled: 0, open: 0, crew: 0 },
  );
}

/** Goedemorgen until twelve, goedemiddag until six, then goedenavond. */
export function dayPart(hour: number): "morning" | "afternoon" | "evening" {
  return hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening";
}
