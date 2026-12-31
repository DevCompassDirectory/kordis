// What you ask in Mensen of plekken vragen (J16, O.49b, ARCHITECTUUR 3.182): per zzp'er the places, per supplier how
// many people per place and the names you like to see. Who is chosen follows from that, so nobody stands in the
// inquiry for nothing. Everything here is counting; the page and the calls stand elsewhere.
import { getSupabase } from "~/core/data/supabase";
import { today } from "~/core/i18n/format";
import { ASK_MAX, type AskAnswer, defaultFeedbackBy, LINE_MAX, type NetWorker, type Party, type Place, placeKey, type ProjectAsk } from "~/modules/asks/asks";

export interface CrewChoice {
  /** Per place how many people. */
  counts: Record<string, number>;
  /** The names you like to see, with the places each of them does. */
  preferred: Array<{ id: string; keys: string[] }>;
  /** Ask a supplier who shares no names to share them, with this inquiry (0133). */
  askNames?: boolean;
}

export interface AskForm {
  /** Per connection the places he is asked for. */
  workers: Record<string, string[]>;
  crews: Record<string, CrewChoice>;
  message: string;
  /** Undefined: not touched, so it follows the first chosen day. */
  feedbackBy: string | null | undefined;
}

/** What was asked already in the running inquiry: a zzp'er per place with his answer, a supplier per place how many. */
export interface Asked {
  workers: Map<string, Map<string, AskAnswer | undefined>>;
  crews: Map<string, Map<string, number>>;
}

export function askedOf(ask: ProjectAsk | null): Asked {
  const asked: Asked = { workers: new Map(), crews: new Map() };
  if (!ask) return asked;
  for (const r of ask.recipients) {
    const answers = new Map(r.answers.map((a) => [a.index, a]));
    asked.workers.set(
      r.connectionId,
      new Map(ask.items.flatMap((it) => (it.shiftId && !r.skip.includes(it.index) ? [[placeKey(it.shiftId, it.roleId), answers.get(it.index)]] : []))),
    );
  }
  for (const s of ask.suppliers) {
    const lines = (s.counts ?? []).flatMap((c) => (c.total > 0 ? [[placeKey(c.shiftId, c.roleId), c.total] as const] : []));
    if (lines.length > 0) asked.crews.set(s.supplierConnectionId, new Map(lines));
  }
  return asked;
}

export const emptyForm = (): AskForm => ({ workers: {}, crews: {}, message: "", feedbackBy: undefined });

/** A concept again as a form, as you left it. */
export function formFromAsk(ask: ProjectAsk): AskForm {
  const keys = new Map(ask.items.flatMap((it) => (it.shiftId ? [[it.index, placeKey(it.shiftId, it.roleId)] as const] : [])));
  return {
    workers: Object.fromEntries(ask.recipients.map((r) => [r.connectionId, [...keys].filter(([i]) => !r.skip.includes(i)).map(([, k]) => k)])),
    crews: Object.fromEntries(
      ask.suppliers.map((s) => {
        const lines = (s.lines ?? []).flatMap((l) => (keys.has(l.index) ? [{ ...l, key: keys.get(l.index) as string }] : []));
        const ids = [...new Set(lines.flatMap((l) => l.preferred))];
        return [
          s.supplierConnectionId,
          {
            counts: Object.fromEntries(lines.map((l) => [l.key, l.count])),
            preferred: ids.map((id) => ({ id, keys: lines.filter((l) => l.preferred.includes(id)).map((l) => l.key) })),
            askNames: s.askNames === true,
          },
        ];
      }),
    ),
    message: ask.message ?? "",
    feedbackBy: ask.feedbackBy ?? undefined,
  };
}

/** The places of the roles someone does. No role known, as with someone new: all of them. */
export const placesFor = (roleIds: string[], places: Place[]) => (roleIds.length === 0 ? places : places.filter((p) => roleIds.includes(p.roleId)));

/** The places a zzp'er can still be asked for: not asked yet, and he does not stand on this project. */
export function freshPlaces(worker: NetWorker, places: Place[], asked: Asked): Place[] {
  if (worker.booked) return [];
  const had = asked.workers.get(worker.connectionId);
  const on = new Set(worker.shifts.filter((s) => s.onProject).map((s) => s.shiftId));
  return places.filter((p) => !had?.has(p.key) && !on.has(p.shiftId));
}

/** The tick of a row: a zzp'er for the shifts he can, a supplier for one person per shift. With an open place only that. */
export function pick(party: Party, places: Place[], asked: Asked, focus: string[] | null, form: AskForm): AskForm {
  const near = (list: Place[]) => (focus ? list.filter((p) => focus.includes(p.key)) : list);
  if (party.worker) {
    const w = party.worker;
    const fresh = near(placesFor(w.roleIds, freshPlaces(w, places, asked)));
    const taken = new Set(w.shifts.filter((s) => s.answer === "busy" || s.answer === "held").map((s) => s.shiftId));
    const free = fresh.filter((p) => !taken.has(p.shiftId));
    // Busy on all of them: you ticked him yourself, so you ask him anyway.
    if (fresh.length > 0) return { ...form, workers: { ...form.workers, [w.connectionId]: (free.length > 0 ? free : fresh).map((p) => p.key) } };
  }
  if (party.supplier) {
    const s = party.supplier;
    const counts = Object.fromEntries(near(placesFor(s.roleIds, places)).map((p) => [p.key, 1]));
    return { ...form, crews: { ...form.crews, [s.supplierConnectionId]: { ...form.crews[s.supplierConnectionId], counts, preferred: form.crews[s.supplierConnectionId]?.preferred ?? [] } } };
  }
  return form;
}

export function unpick(party: Party, form: AskForm): AskForm {
  const workers = { ...form.workers };
  const crews = { ...form.crews };
  if (party.worker) delete workers[party.worker.connectionId];
  if (party.supplier) delete crews[party.supplier.supplierConnectionId];
  return { ...form, workers, crews };
}

/** The form with only what can go: a place filled meanwhile, someone who left the network or a hidden crew falls out. */
export function liveForm(form: AskForm, list: Party[], places: Place[], asked: Asked): AskForm {
  const open = new Map(places.map((p) => [p.key, p.open]));
  const workers: AskForm["workers"] = {};
  const crews: AskForm["crews"] = {};
  for (const { worker: w, supplier: s } of list) {
    if (w) {
      const fresh = new Set(freshPlaces(w, places, asked).map((p) => p.key));
      const on = (form.workers[w.connectionId] ?? []).filter((k) => fresh.has(k));
      if (on.length > 0) workers[w.connectionId] = on;
    }
    const choice = s && form.crews[s.supplierConnectionId];
    if (choice) {
      const counts = Object.fromEntries(
        Object.entries(choice.counts).flatMap(([k, n]) => {
          const count = Math.min(LINE_MAX, open.get(k) ?? 0, n);
          return count > 0 ? [[k, count]] : [];
        }),
      );
      if (Object.keys(counts).length > 0)
        crews[s.supplierConnectionId] = s.visible ? { counts, preferred: choice.preferred } : { counts, preferred: [], askNames: choice.askNames === true };
    }
  }
  return { ...form, workers, crews };
}

export const isChosen = (party: Party, live: AskForm) =>
  Boolean((party.worker && live.workers[party.worker.connectionId]) || (party.supplier && live.crews[party.supplier.supplierConnectionId]));

/** The names per place, never more than you ask people there, and who falls outside. */
export function preferredFor(choice: CrewChoice): { byPlace: Record<string, string[]>; over: string[] } {
  const byPlace = Object.fromEntries(
    Object.entries(choice.counts).map(([key, count]) => [
      key,
      choice.preferred
        .filter((p) => p.keys.includes(key))
        .slice(0, count)
        .map((p) => p.id),
    ]),
  );
  const placed = new Set(Object.values(byPlace).flat());
  return { byPlace, over: choice.preferred.filter((p) => !placed.has(p.id)).map((p) => p.id) };
}

/** The arguments of save_project_inquiry: the lines, who is asked for which, and the suppliers per line. */
export function askPayload(live: AskForm, places: Place[]) {
  const used = new Set([...Object.values(live.workers).flat(), ...Object.values(live.crews).flatMap((c) => Object.keys(c.counts))]);
  const lines = places.filter((p) => used.has(p.key));
  return {
    lines,
    items: lines.map((p) => ({ shiftId: p.shiftId, roleId: p.roleId, slotCount: p.open })),
    people: Object.entries(live.workers).map(([connectionId, on]) => ({
      connectionId,
      skip: lines.flatMap((p, index) => (on.includes(p.key) ? [] : [index])),
    })),
    suppliers: Object.entries(live.crews).map(([supplierConnectionId, choice]) => {
      const { byPlace } = preferredFor(choice);
      return {
        supplierConnectionId,
        askNames: choice.askNames === true,
        lines: lines.flatMap((p, index) => {
          const count = choice.counts[p.key];
          return count ? [{ index, count, preferred: byPlace[p.key] ?? [] }] : [];
        }),
      };
    }),
  };
}

/** The day you ask an answer for: what you chose, else that of the running inquiry, else three days from now. */
export function feedbackDay(form: AskForm, running: ProjectAsk | null, lines: Place[], now: Date = new Date()): string | null {
  if (form.feedbackBy !== undefined) return form.feedbackBy;
  if (running) return running.feedbackBy;
  return defaultFeedbackBy(lines.map((p) => p.day).sort()[0] ?? null, now);
}

export interface AskErrors {
  message?: true;
  feedbackBy?: true;
  /** After the first chosen day. */
  late?: string;
  tooMany?: number;
}

export function checkAsk(message: string, day: string | null, lines: Place[], now: Date = new Date()): AskErrors {
  const errors: AskErrors = {};
  const first = lines.map((p) => p.day).sort()[0];
  const total = lines.reduce((n, p) => n + p.open, 0);
  if (message.length > 2000) errors.message = true;
  if (!day || day < today(now)) errors.feedbackBy = true;
  else if (first && day > first) errors.late = first;
  if (total > ASK_MAX) errors.tooMany = total;
  return errors;
}

export type SaveAsk = { ok: true; inquiryId: string } | { ok: false; code: string; field?: string };

export async function saveAsk(
  projectId: string,
  inquiryId: string | null,
  payload: ReturnType<typeof askPayload>,
  message: string,
  feedbackBy: string | null,
): Promise<SaveAsk> {
  const client = getSupabase();
  if (!client) throw new Error("Supabase is not configured");
  const { data, error } = await client.rpc(
    "save_project_inquiry" as never,
    {
      p_project: projectId,
      p_inquiry: inquiryId,
      p_message: message.trim() || null,
      p_feedback_by: feedbackBy,
      p_items: payload.items,
      p_people: payload.people,
      p_suppliers: payload.suppliers,
    } as never,
  );
  if (error) throw error;
  const result = data as { code: string; inquiryId?: string; field?: string };
  return result.code === "ok" && result.inquiryId ? { ok: true, inquiryId: result.inquiryId } : { ok: false, code: result.code, field: result.field };
}
