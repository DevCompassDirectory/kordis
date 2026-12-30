// E4.4 Historie (step 2.17, FLOWS KE-15, DATABASE 7.3). What happened on a project, by whom and when, the
// newest first and fifty at a time. Read through project_history, for owner and planner only: anyone else
// gets null. A row says that something happened, never what an answer was, never an outcome, never a price
// (E4.4 8). Only project.edited carries the old and the new value, and only of four fields.
import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";
import { z } from "zod";
import { getSupabase } from "~/core/data/supabase";

function client() {
  const c = getSupabase();
  if (!c) throw new Error("Supabase is not configured");
  return c;
}

/** The kinds, exactly the keys of history.event.* (history.json). */
export const historyKinds = [
  "project.created",
  "project.edited",
  "project.client_confirmed",
  "project.client_option",
  "project.archived",
  "project.unarchived",
  "role.added",
  "role.requirement",
  "booking.sent",
  "booking.accepted",
  "booking.declined",
  "booking.cancelled",
  "booking.withdrew",
  "terms.proposed",
  "terms.accepted",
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

/** The groups of the filter Soort gebeurtenis, in the order of history.kind.*. */
export const historyGroups = [
  "project",
  "role",
  "booking",
  "terms",
  "dossier",
  "document",
] as const;
export type HistoryGroup = (typeof historyGroups)[number];
export const isHistoryGroup = (value: string | null): value is HistoryGroup =>
  value !== null && (historyGroups as readonly string[]).includes(value);

/** The fields of a project whose change is a row (project.edited). */
export const historyFields = ["name", "period", "location", "country"] as const;
export type HistoryField = (typeof historyFields)[number];

const period = z.object({ from: z.string(), to: z.string() });

const change = z.discriminatedUnion("field", [
  z.object({
    field: z.literal("name"),
    was: z.string().nullable(),
    becomes: z.string().nullable(),
  }),
  z.object({
    field: z.literal("period"),
    was: period.nullable(),
    becomes: period.nullable(),
  }),
  z.object({
    field: z.literal("location"),
    was: z.string().nullable(),
    becomes: z.string().nullable(),
  }),
  z.object({
    field: z.literal("country"),
    was: z.string().nullable(),
    becomes: z.string().nullable(),
  }),
]);
export type HistoryChange = z.infer<typeof change>;

const rowSchema = z.object({
  id: z.string(),
  at: z.string(),
  kind: z.enum(historyKinds),
  group: z.enum(historyGroups),
  actor: z.string().nullable(),
  name: z.string().nullable(),
  role: z.string().nullable().optional().default(null),
  certificate: z.string().nullable().optional().default(null),
  document: z.string().nullable().optional().default(null),
  reason: z.string().nullable().optional().default(null),
  fields: z
    .array(z.enum(historyFields))
    .nullable()
    .optional()
    .transform((v) => v ?? []),
  changes: z
    .array(change)
    .nullable()
    .optional()
    .transform((v) => v ?? []),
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

export const noHistoryFilters: HistoryFilters = {
  person: null,
  group: null,
  from: null,
  to: null,
};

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
