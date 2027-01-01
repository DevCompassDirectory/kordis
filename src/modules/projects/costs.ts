// E4.7 Kosten (O.54, ARCHITECTUUR 3.203). What the people on the places cost, from the agreements with each of
// them, read through project_costs: null for anyone but owner and planner. A place counts as soon as someone
// stands on it, voorlopig too. Travel is not counted yet. Money is in cents; a person who has no price in the
// agreement shows, and counts in nothing.
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { getSupabase } from "~/core/data/supabase";

function client() {
  const c = getSupabase();
  if (!c) throw new Error("Supabase is not configured");
  return c;
}

export const surchargeKinds = ["evening", "night", "weekend", "holiday"] as const;
export type SurchargeKind = (typeof surchargeKinds)[number];

const costDay = z.object({
  day: z.string(),
  shifts: z.number(),
  minutes: z.number(),
  hoursCents: z.number(),
  surchargeCents: z.number(),
  kinds: z.array(z.string()).nullable().transform((k) => (k ?? []).filter((x): x is SurchargeKind => (surchargeKinds as readonly string[]).includes(x))),
});

const costPerson = z.object({
  key: z.string(),
  kind: z.enum(["booking", "crew", "employee"]),
  name: z.string().nullable(),
  groupKey: z.string().nullable(),
  groupName: z.string().nullable(),
  via: z.string().nullable(),
  priced: z.boolean(),
  rateCents: z.number().nullable(),
  rateHidden: z.boolean(),
  rateUnit: z.enum(["hour", "day", "fixed"]).nullable(),
  hoursPerDay: z.number().nullable(),
  surcharges: z.record(z.string(), z.union([z.number(), z.string()])).nullable(),
  days: z.array(costDay),
});

const projectCosts = z.object({
  budgetCents: z.number().nullable(),
  times: z.object({ eveningFrom: z.number(), nightFrom: z.number(), nightUntil: z.number() }),
  places: z.object({ total: z.number(), filled: z.number(), open: z.number() }),
  averageCents: z.number().nullable(),
  fullCents: z.number().nullable(),
  days: z.array(z.string()),
  people: z.array(costPerson),
});

export type CostDay = z.infer<typeof costDay>;
export type CostPerson = z.infer<typeof costPerson>;
export type ProjectCosts = z.infer<typeof projectCosts>;

export async function fetchProjectCosts(projectId: string): Promise<ProjectCosts | null> {
  const { data, error } = await client().rpc("project_costs", { p_project: projectId });
  if (error) throw error;
  return data === null ? null : projectCosts.parse(data);
}

export const costsKey = (projectId: string) => ["projectCosts", projectId] as const;

export function useProjectCosts(projectId: string | undefined, enabled = true) {
  return useQuery({
    queryKey: costsKey(projectId ?? ""),
    queryFn: () => fetchProjectCosts(projectId ?? ""),
    enabled: Boolean(projectId) && enabled,
  });
}

export interface CostSum {
  shifts: number;
  minutes: number;
  hoursCents: number;
  surchargeCents: number;
  totalCents: number;
  kinds: SurchargeKind[];
}

const emptySum = (): CostSum => ({ shifts: 0, minutes: 0, hoursCents: 0, surchargeCents: 0, totalCents: 0, kinds: [] });

/** The sum of some days, on one day (day) or all of them (null). */
export function sumDays(days: CostDay[], day: string | null = null): CostSum {
  const sum = emptySum();
  for (const d of days) {
    if (day && d.day !== day) continue;
    sum.shifts += d.shifts;
    sum.minutes += d.minutes;
    sum.hoursCents += d.hoursCents;
    sum.surchargeCents += d.surchargeCents;
    for (const k of d.kinds) if (!sum.kinds.includes(k)) sum.kinds.push(k);
  }
  sum.totalCents = sum.hoursCents + sum.surchargeCents;
  sum.kinds = surchargeKinds.filter((k) => sum.kinds.includes(k));
  return sum;
}

export function sumPeople(people: CostPerson[], day: string | null = null): CostSum {
  return sumDays(people.flatMap((p) => p.days), day);
}

/** A row of the table: one person, or a supplier or a zzp'er with people, with the people under it. */
export type CostLine =
  | { type: "person"; person: CostPerson }
  | { type: "group"; key: string; name: string; group: "crew" | "chain"; members: CostPerson[] };

/**
 * The people in the order of the table: on their own first, then each group with its people. In a chain the
 * zzp'er who hired the others is a member too, first, as zelf in the proef.
 */
export function costLines(people: CostPerson[], day: string | null = null): CostLine[] {
  const shown = people.filter((p) => p.days.some((d) => !day || d.day === day));
  const groups = new Map<string, CostPerson[]>();
  for (const p of people) {
    if (p.groupKey) groups.set(p.groupKey, [...(groups.get(p.groupKey) ?? []), p]);
  }
  const lines: CostLine[] = [];
  const done = new Set<string>();
  for (const p of shown) {
    const key = p.groupKey ?? (groups.has(p.key) ? p.key : null);
    if (!key) {
      lines.push({ type: "person", person: p });
      continue;
    }
    if (done.has(key)) continue;
    done.add(key);
    const head = people.find((x) => x.key === key);
    const members = [...(head ? [head] : []), ...(groups.get(key) ?? [])].filter((m) => shown.includes(m));
    const crew = key.startsWith("s:");
    lines.push({
      type: "group",
      key,
      name: (crew ? p.groupName : (head?.name ?? p.via)) ?? "",
      group: crew ? "crew" : "chain",
      members,
    });
  }
  return lines;
}

/** A surcharge of the agreement: the extra part of a percentage, or an amount per hour or per shift. */
export function surchargeOf(
  person: CostPerson,
  kind: SurchargeKind,
): { percent: number } | { cents: number; unit: "hour" | "day" } | null {
  const s = person.surcharges;
  if (!s) return null;
  const pct = s[`surcharge_${kind}_pct`];
  if (typeof pct === "number") return { percent: pct - 100 };
  const cents = s[`surcharge_${kind}_cents`];
  const unit = s[`surcharge_${kind}_unit`];
  if (typeof cents === "number" && (unit === "hour" || unit === "day")) return { cents, unit };
  return null;
}

/** The share of a part in a whole, as a whole percentage for a bar; 0 when the whole is 0. */
export function share(part: number, whole: number): number {
  return whole > 0 ? Math.round((part / whole) * 100) : 0;
}

/** An estimate rounded to whole euros, as ca. € 7.194 in the proef. */
export const wholeEuros = (cents: number) => Math.round(cents / 100) * 100;

/** Hours from minutes, as 25,5: at most two decimals, no trailing zeros. */
export function hoursOf(minutes: number): string {
  return new Intl.NumberFormat("nl-NL", { maximumFractionDigits: 2 }).format(minutes / 60);
}

/** A cell of a csv file: quoted when it holds a separator, a quote or a line break. */
function csvCell(value: string | number): string {
  const s = String(value);
  return /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** A csv file with a semicolon, as a Dutch spreadsheet opens it, with one row per person per day. */
export function costsCsv(head: string[], rows: (string | number)[][]): string {
  return [head, ...rows].map((r) => r.map(csvCell).join(";")).join("\r\n") + "\r\n";
}

/** An amount in cents as 1083,75 for a spreadsheet: no currency sign, no thousands. */
export const csvMoney = (cents: number) => (cents / 100).toFixed(2).replace(".", ",");

export function download(name: string, body: string) {
  const url = URL.createObjectURL(new Blob(["\ufeff", body], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}
