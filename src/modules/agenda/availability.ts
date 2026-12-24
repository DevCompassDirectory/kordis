// The data of Beschikbaarheid (F5, step 3.1, ARCHITECTUUR 3.82). The month comes from my_availability
// (0062): per day his jobs, his blocks, what he holds and his rules, only for himself. Blocks, rules and the
// two settings have no status: they are saved straight to his own rows, which the row security guards
// (0003). A period in which he cannot is a block, a fixed rule is a day of the week (DATABASE 9.1).
import { getSupabase } from "~/core/data/supabase";

function client() {
  const c = getSupabase();
  if (!c) throw new Error("Supabase is not configured");
  return c;
}

export interface DayState {
  day: string;
  /** The companies he has an accepted job for on that day. */
  jobs: string[];
  blocked: boolean;
  /** The companies he holds the day for, because he said yes to an inquiry, and until when. */
  held: Array<{ orgName: string; until: string }>;
  /** A fixed rule says he cannot on this day of the week. */
  rule: boolean;
  /** What a company in his network sees. */
  isAvailable: boolean;
}

export async function fetchDays(from: string, to: string): Promise<DayState[]> {
  const { data, error } = await client().rpc("my_availability", { from_day: from, to_day: to });
  if (error) throw error;
  return (data ?? []).map((row) => ({
    day: row.day,
    jobs: row.jobs ?? [],
    blocked: row.blocked,
    held: (row.held as DayState["held"] | null) ?? [],
    rule: row.rule,
    isAvailable: row.is_available,
  }));
}

export interface Block {
  id: string;
  startsOn: string;
  endsOn: string;
  /** Null is the whole day. */
  hours: number | null;
  /** Only for himself. */
  note: string | null;
}

/** His blocks that are not over yet, the first first. */
export async function fetchBlocks(today: string): Promise<Block[]> {
  const { data, error } = await client()
    .from("availability_blocks")
    .select("id, starts_on, ends_on, hours, reason")
    .gte("ends_on", today)
    .order("starts_on", { ascending: true });
  if (error) throw error;
  return (data ?? []).map((row) => ({
    id: row.id,
    startsOn: row.starts_on,
    endsOn: row.ends_on,
    hours: row.hours === null ? null : Number(row.hours),
    note: row.reason,
  }));
}

export interface NewBlock {
  startsOn: string;
  endsOn: string;
  hours: number | null;
  note: string;
}

export async function addBlock(profileId: string, block: NewBlock): Promise<void> {
  const { error } = await client()
    .from("availability_blocks")
    .insert({
      profile_id: profileId,
      starts_on: block.startsOn,
      ends_on: block.endsOn,
      hours: block.hours,
      reason: block.note.trim() || null,
    });
  if (error) throw error;
}

export async function removeBlock(id: string): Promise<void> {
  const { error } = await client().from("availability_blocks").delete().eq("id", id);
  if (error) throw error;
}

/** A fixed rule as he sees it: the days of the week he added at once, until a day or for good. */
export interface Rule {
  ids: string[];
  weekdays: number[];
  validFrom: string;
  validUntil: string | null;
}

interface RuleRow {
  id: string;
  weekday: number;
  valid_from: string;
  valid_until: string | null;
}

/**
 * One rule per day of the week in the database; the days with the same period are one line, so "every
 * Monday and Tuesday" stays one rule (ARCHITECTUUR 3.82). Monday first.
 */
export function groupRules(rows: RuleRow[]): Rule[] {
  const groups = new Map<string, Rule>();
  for (const row of rows) {
    const key = `${row.valid_from}|${row.valid_until ?? ""}`;
    const rule = groups.get(key) ?? { ids: [], weekdays: [], validFrom: row.valid_from, validUntil: row.valid_until };
    rule.ids.push(row.id);
    if (!rule.weekdays.includes(row.weekday)) rule.weekdays.push(row.weekday);
    groups.set(key, rule);
  }
  const mondayFirst = (d: number) => (d + 6) % 7;
  return [...groups.values()]
    .map((rule) => ({ ...rule, weekdays: rule.weekdays.sort((a, b) => mondayFirst(a) - mondayFirst(b)) }))
    .sort((a, b) => a.validFrom.localeCompare(b.validFrom));
}

/** His rules that still apply: only days on which he cannot count (DATABASE 9.1). */
export async function fetchRules(today: string): Promise<Rule[]> {
  const { data, error } = await client()
    .from("availability_rules")
    .select("id, weekday, valid_from, valid_until")
    .eq("is_available", false)
    .or(`valid_until.is.null,valid_until.gte.${today}`)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return groupRules(data ?? []);
}

export async function addRule(profileId: string, weekdays: number[], from: string, until: string | null): Promise<void> {
  const { error } = await client()
    .from("availability_rules")
    .insert(weekdays.map((weekday) => ({ profile_id: profileId, weekday, is_available: false, valid_from: from, valid_until: until })));
  if (error) throw error;
}

export async function removeRule(ids: string[]): Promise<void> {
  const { error } = await client().from("availability_rules").delete().in("id", ids);
  if (error) throw error;
}

export interface AvailabilitySettings {
  /** From how many busy hours on a day he takes nothing more. Zero: every job makes the day busy. */
  busyFromHours: number;
  /** How long a yes on an inquiry holds at most. */
  holdDays: number;
}

export const settingBounds = {
  busyFromHours: { min: 0, max: 24 },
  holdDays: { min: 1, max: 60 },
} as const;

export async function fetchSettings(profileId: string): Promise<AvailabilitySettings> {
  const { data, error } = await client().from("profiles").select("busy_from_hours, hold_days").eq("id", profileId).single();
  if (error) throw error;
  return { busyFromHours: Number(data.busy_from_hours), holdDays: data.hold_days };
}

export async function saveSetting(profileId: string, field: keyof AvailabilitySettings, value: number): Promise<void> {
  const update = field === "busyFromHours" ? { busy_from_hours: value } : { hold_days: value };
  const { error } = await client().from("profiles").update(update).eq("id", profileId);
  if (error) throw error;
}
