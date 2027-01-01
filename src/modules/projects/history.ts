// E4.4 Historie (step 2.17, FLOWS KE-15, DATABASE 7.3). What happened on a project, by whom and when, the
// newest first and fifty at a time. Read through project_history, for owner and planner only: anyone else
// gets null. A row says that something happened, never what an answer was, never an outcome, never a price of a job
// (E4.4 8). A change of the project and of a shift carries the old and the new value (0144). What one person did to
// more people or shifts within a few minutes is one row, with the names and the count.
import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";
import { z } from "zod";
import { getSupabase } from "~/core/data/supabase";

function client() {
  const c = getSupabase();
  if (!c) throw new Error("Supabase is not configured");
  return c;
}

/** The kinds, exactly the keys of history.event.* (history.json); a kind with a count has _one and _other. */
export const historyKinds = [
  "project.created",
  "project.edited",
  "project.client_confirmed",
  "project.client_option",
  "project.archived",
  "project.unarchived",
  "role.added",
  "role.requirement",
  "shift.added",
  "shift.changed",
  "shift.removed",
  "ask.sent",
  "ask.closed",
  "ask.added",
  "ask.removed",
  "ask.reminded",
  "ask.answered",
  "ask.terms",
  "crew.names",
  "crew.declined",
  "crew.cancelled",
  "booking.sent",
  "booking.accepted",
  "booking.declined",
  "booking.cancelled",
  "booking.withdrew",
  "terms.proposed",
  "terms.accepted",
  "place.set",
  "place.firm",
  "place.removed",
  "answer.changed",
  "dossier.completed",
  "dossier.decided",
  "dossier.locked",
  "dossier.withdrawn",
  "document.added",
  "document.signed",
  "document.withdrawn",
] as const;
export type HistoryKind = (typeof historyKinds)[number];
/** The kinds whose sentence counts, with history.event.<kind>_one and _other. */
export const countedKinds: readonly HistoryKind[] = [
  "shift.added",
  "shift.changed",
  "shift.removed",
  "ask.sent",
  "ask.answered",
];

/** The groups of the filter Soort gebeurtenis, as the proef orders them (history.kind.*). Alles is no group. */
export const historyGroups = [
  "asks",
  "planning",
  "dossier",
  "project",
  "cancelled",
] as const;
export type HistoryGroup = (typeof historyGroups)[number];
export const isHistoryGroup = (value: string | null): value is HistoryGroup =>
  value !== null && (historyGroups as readonly string[]).includes(value);

/** The periods of the filter: the last seven or thirty days; none is Sinds het begin. */
export const historyPeriods = ["week", "month"] as const;
export type HistoryPeriod = (typeof historyPeriods)[number];
export const isHistoryPeriod = (value: string | null): value is HistoryPeriod =>
  value !== null && (historyPeriods as readonly string[]).includes(value);
/** The first day of a period: today is the last of its seven or thirty days. */
export const periodFrom = (period: HistoryPeriod, today: string, addDays: (day: string, n: number) => string) =>
  addDays(today, period === "week" ? -6 : -29);

/** The fields of a change that folds open: of the project, and of a shift in Opzet. */
export const historyFields = ["name", "period", "location", "country", "budget", "lead", "shift"] as const;
export type HistoryField = (typeof historyFields)[number];

/** Where a row leads: the step it is about. */
export const historyWays = ["opzet", "uitvragen", "inplannen", "dossier"] as const;
export type HistoryWay = (typeof historyWays)[number];

function isHistoryField(value: unknown): value is (typeof historyFields)[number] {
  return typeof value === "string" && (historyFields as readonly string[]).includes(value);
}

const period = z.object({ from: z.string(), to: z.string() });
const text = z.string().nullable();
const shift = z
  .object({ name: text, day: text, from: text, to: text })
  .nullable();

const change = z.discriminatedUnion("field", [
  z.object({ field: z.literal("name"), was: text, becomes: text }),
  z.object({
    field: z.literal("period"),
    was: period.nullable(),
    becomes: period.nullable(),
  }),
  z.object({ field: z.literal("location"), was: text, becomes: text }),
  z.object({ field: z.literal("country"), was: text, becomes: text }),
  z.object({
    field: z.literal("budget"),
    was: z.number().int().nullable(),
    becomes: z.number().int().nullable(),
  }),
  // All the projectleiders before and after it.
  z.object({ field: z.literal("lead"), was: z.array(z.string()).nullable(), becomes: z.array(z.string()).nullable() }),
  z.object({ field: z.literal("shift"), was: shift, becomes: shift }),
]);
export type HistoryChange = z.infer<typeof change>;

const item = z.object({ name: text, day: text });

const rowSchema = z.object({
  id: z.string(),
  at: z.string(),
  kind: z.enum(historyKinds),
  // The group the filter uses; the line itself does not need it, so a group this version does not know is fine.
  group: z.string().nullable().optional().default(null),
  actor: z.string().nullable(),
  name: z.string().nullable(),
  role: z.string().nullable().optional().default(null),
  certificate: z.string().nullable().optional().default(null),
  document: z.string().nullable().optional().default(null),
  reason: z.string().nullable().optional().default(null),
  // A field or a change this version does not know is left out, and the rest of the line stays.
  fields: z
    .array(z.unknown())
    .nullable()
    .optional()
    .transform((v) => (v ?? []).flatMap((f) => (isHistoryField(f) ? [f] : []))),
  changes: z
    .array(z.unknown())
    .nullable()
    .optional()
    .transform((v) =>
      (v ?? []).flatMap((c) => {
        const parsed = change.safeParse(c);
        return parsed.success ? [parsed.data] : [];
      }),
    ),
  /** What one person did to more people in a few minutes, as one row: their names. */
  names: z
    .array(z.string())
    .nullable()
    .optional()
    .transform((v) => v ?? []),
  /** The shifts of the row, or the shifts of an answer: how many. */
  count: z.number().int().nullable().optional().default(null),
  /** Of an answer: on how many of the shifts he said yes. */
  yes: z.number().int().nullable().optional().default(null),
  items: z
    .array(item)
    .nullable()
    .optional()
    .transform((v) => v ?? []),
  // A way this version does not know gives no link, and the line stays.
  way: z
    .string()
    .nullable()
    .optional()
    .transform((v): HistoryWay | null => (historyWays as readonly string[]).includes(v ?? "") ? (v as HistoryWay) : null),
  bookingId: z.string().nullable().optional().default(null),
  dossierId: z.string().nullable().optional().default(null),
});
export type HistoryRow = z.infer<typeof rowSchema>;

const cursor = z.object({ at: z.string(), id: z.string() });
export type HistoryCursor = z.infer<typeof cursor>;

const envelope = z.object({
  rows: z.array(z.unknown()),
  next: cursor.nullable().optional().default(null),
  people: z
    .array(z.object({ id: z.string(), name: z.string() }))
    .nullable()
    .optional()
    .transform((v) => v ?? []),
});

export interface HistoryPage {
  rows: HistoryRow[];
  next: HistoryCursor | null;
  people: Array<{ id: string; name: string }>;
}

export interface HistoryFilters {
  /** A profile: the one who acted or the one the row is about. */
  person: string | null;
  group: HistoryGroup | null;
  from: string | null;
  to: string | null;
}

/**
 * One page of the history. Null is not allowed (not owner or planner of the company of the project). A row
 * of a kind this version does not know is left out, so a kind the database adds later does not break the
 * page.
 */
export function historyPageFrom(raw: unknown): HistoryPage | null {
  if (raw === null || raw === undefined) return null;
  const page = envelope.parse(raw);
  return {
    rows: page.rows.flatMap((row) => {
      const parsed = rowSchema.safeParse(row);
      return parsed.success ? [parsed.data] : [];
    }),
    next: page.next,
    people: page.people,
  };
}

/** Only the filters that are set go to the database. */
export function historyFilterArgs(
  filters: HistoryFilters,
): Record<string, string> {
  return Object.fromEntries(
    Object.entries(filters).filter(
      (entry): entry is [string, string] => entry[1] !== null,
    ),
  );
}

export async function projectHistory(
  projectId: string,
  before: HistoryCursor | null,
  filters: HistoryFilters,
): Promise<HistoryPage | null> {
  const { data, error } = await client().rpc(
    "project_history" as never,
    {
      p_project: projectId,
      p_before: before,
      p_filters: historyFilterArgs(filters),
    } as never,
  );
  if (error) throw error;
  return historyPageFrom(data);
}

export const historyKey = (projectId: string, filters: HistoryFilters) =>
  ["projectHistory", projectId, filters] as const;

/** The pages, fifty rows each; the next page starts after the last row of the one before. */
export function useProjectHistory(
  projectId: string,
  filters: HistoryFilters,
  enabled = true,
) {
  return useInfiniteQuery({
    queryKey: historyKey(projectId, filters),
    queryFn: ({ pageParam }) => projectHistory(projectId, pageParam, filters),
    initialPageParam: null as HistoryCursor | null,
    getNextPageParam: (last) => last?.next ?? undefined,
    // The filter options stay while a new filter loads.
    placeholderData: keepPreviousData,
    enabled,
  });
}
