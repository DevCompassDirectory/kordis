// Persoon inhuren (E6, DATABASE 5.2 and 5.9, ARCHITECTUUR 3.67). Read through hire_context and
// booking_draft, a concept saved through save_booking_draft, sending through send-booking-invite
// (0043_bookings.sql). The browser writes no booking itself.
import { callWithSession } from "~/core/auth/session";
import type { FunctionResult } from "~/core/data/callFunction";
import { getSupabase } from "~/core/data/supabase";
import { addDays, today } from "~/core/i18n/format";
import {
  fromRow,
  toRow,
  type TermsRow,
} from "~/core/patterns/terms/termsSchema";
import type { TermsValues } from "~/core/patterns/types";
import type { RoleCertificate } from "~/core/roles/workRoles";

function client() {
  const c = getSupabase();
  if (!c) throw new Error("Supabase is not configured");
  return c;
}

export interface SharedCertificate {
  typeKey: string;
  customName: string | null;
  name: string;
  validUntil: string | null;
}

export interface CandidateAgreement {
  id: string;
  name: string;
  effectiveFrom: string;
  /** Null for a project lead: he reads the name, not the terms (E00 1). */
  terms: TermsValues | null;
  /** The roles of this project it holds for (ARCHITECTUUR 3.143). */
  covers: string[];
}

export interface Candidate {
  connectionId: string;
  state: "active" | "ended";
  personName: string;
  businessName: string | null;
  email: string | null;
  sharesPassport: boolean;
  intakeValidUntil: string | null;
  certificates: SharedCertificate[];
  onProject: Array<{ startsOn: string; endsOn: string }>;
  agreements: CandidateAgreement[];
}

export interface HireContext {
  project: {
    id: string;
    orgId: string;
    name: string;
    startsOn: string;
    endsOn: string;
    countryCode: string;
  };
  manager: boolean;
  deadlineDays: number;
  candidates: Candidate[];
}

interface CandidateRow {
  connection_id: string;
  state: "active" | "ended";
  person_name: string | null;
  business_name: string | null;
  email: string | null;
  shares_passport: boolean;
  intake_valid_until: string | null;
  certificates: Array<{
    type_key: string;
    custom_name: string | null;
    name: string;
    valid_until: string | null;
  }>;
  on_project: Array<{ starts_on: string; ends_on: string }>;
  agreements: Array<{
    id: string;
    name: string;
    effective_from: string;
    terms: TermsRow | null;
    covers?: string[] | null;
  }>;
}

export function hireContextFrom(raw: unknown): HireContext | null {
  if (!raw) return null;
  const r = raw as {
    project: {
      id: string;
      org_id: string;
      name: string;
      starts_on: string;
      ends_on: string;
      country_code: string;
    };
    manager: boolean;
    deadline_days: number;
    candidates: CandidateRow[];
  };
  return {
    project: {
      id: r.project.id,
      orgId: r.project.org_id,
      name: r.project.name,
      startsOn: r.project.starts_on,
      endsOn: r.project.ends_on,
      countryCode: r.project.country_code.trim(),
    },
    manager: r.manager,
    deadlineDays: r.deadline_days,
    candidates: (r.candidates ?? []).map((c) => ({
      connectionId: c.connection_id,
      state: c.state,
      personName: c.person_name ?? c.email ?? "",
      businessName: c.business_name,
      email: c.email,
      sharesPassport: c.shares_passport,
      intakeValidUntil: c.intake_valid_until,
      certificates: (c.certificates ?? []).map((x) => ({
        typeKey: x.type_key,
        customName: x.custom_name,
        name: x.name,
        validUntil: x.valid_until,
      })),
      onProject: (c.on_project ?? []).map((b) => ({
        startsOn: b.starts_on,
        endsOn: b.ends_on,
      })),
      agreements: (c.agreements ?? []).map((a) => ({
        id: a.id,
        name: a.name,
        effectiveFrom: a.effective_from,
        terms: a.terms ? fromRow(a.terms) : null,
        covers: a.covers ?? [],
      })),
    })),
  };
}

export async function fetchHireContext(
  projectId: string,
): Promise<HireContext | null> {
  const { data, error } = await client().rpc("hire_context", {
    p_project: projectId,
  });
  if (error) throw error;
  return hireContextFrom(data);
}

/** Who gets the invitation: a relation in the network, or an e-mail address. */
export type Who =
  | { kind: "connection"; connectionId: string }
  | { kind: "email"; email: string; name: string };

export interface HireForm {
  who: Who | null;
  roleIds: string[];
  startsOn: string | null;
  endsOn: string | null;
  agreementId: string | null;
  /** Other terms for this job than the standing agreement, or the terms when there is none. */
  deviate: boolean;
  terms: TermsValues;
  note: string;
  message: string;
  /** The last day to answer. */
  deadline: string | null;
}

export interface BookingDraft {
  /** Null for a copy of a cancelled job: saving makes a new concept. */
  id: string | null;
  form: HireForm;
  missing: number | null;
  fastRouteBlockers: string[] | null;
  /** In a chain: the job it hangs under and the answer on leiding en toezicht, as booking_draft gives them. */
  parentId: string | null;
  supervision: {
    supervision: "own" | "end_client" | "varies" | null;
    supervision_checks: {
      morning: "own" | "end_client";
      report: "own" | "end_client";
    } | null;
  };
}

interface DraftRow {
  id: string;
  connection_id: string | null;
  invite_email: string | null;
  invite_name: string | null;
  roles: string[];
  starts_on: string;
  ends_on: string;
  response_deadline: string | null;
  invite_message: string | null;
  standing_agreement_id: string | null;
  deviates: boolean;
  terms: TermsRow | null;
  terms_note: string | null;
  missing: number | null;
  fast_route_blockers: string[] | null;
  parent_booking_id?: string | null;
  supervision?: "own" | "end_client" | "varies" | null;
  supervision_checks?: {
    morning: "own" | "end_client";
    report: "own" | "end_client";
  } | null;
}

export function draftFrom(
  raw: unknown,
  empty: () => TermsValues,
): BookingDraft | null {
  if (!raw) return null;
  const r = raw as DraftRow;
  return {
    id: r.id,
    form: {
      who: r.connection_id
        ? { kind: "connection", connectionId: r.connection_id }
        : {
            kind: "email",
            email: r.invite_email ?? "",
            name: r.invite_name ?? "",
          },
      roleIds: r.roles ?? [],
      startsOn: r.starts_on,
      endsOn: r.ends_on,
      agreementId: r.standing_agreement_id,
      deviate: r.standing_agreement_id === null || r.deviates,
      terms: r.terms ? fromRow(r.terms) : empty(),
      note: r.terms_note ?? "",
      message: r.invite_message ?? "",
      deadline: r.response_deadline
        ? today(new Date(r.response_deadline))
        : null,
    },
    missing: r.missing,
    fastRouteBlockers: r.fast_route_blockers,
    parentId: r.parent_booking_id ?? null,
    supervision: {
      supervision: r.supervision ?? null,
      supervision_checks: r.supervision_checks ?? null,
    },
  };
}

export async function fetchBookingDraft(
  bookingId: string,
  empty: () => TermsValues,
): Promise<BookingDraft | null> {
  const { data, error } = await client().rpc("booking_draft", {
    p_booking: bookingId,
  });
  if (error) throw error;
  return draftFrom(data, empty);
}

/** A cancelled or declined job as the start of a new invitation (E4.1 8, ?opnieuw=). */
export async function fetchBookingCopy(
  bookingId: string,
  empty: () => TermsValues,
): Promise<BookingDraft | null> {
  const { data, error } = await client().rpc("booking_copy", {
    p_booking: bookingId,
  });
  if (error) throw error;
  const copy = draftFrom(data, empty);
  return copy ? { ...copy, id: null, fastRouteBlockers: null } : null;
}

/** The end of the last day to answer, in the time of whoever fills it in. */
export const deadlineMoment = (day: string) =>
  new Date(`${day}T23:59:00`).toISOString();

export type SaveOutcome =
  { code: "ok"; bookingId: string } | { code: string; field: string | null };

/**
 * withTerms false keeps the terms out of a concept, for instance while the price is not filled in yet. In a
 * chain `extra` carries the parent and the answer on leiding en toezicht (chainArgs in chain.ts).
 */
export async function saveBookingDraft(
  projectId: string,
  bookingId: string | null,
  form: HireForm,
  includeTerms = true,
  extra: Record<string, unknown> = {},
): Promise<SaveOutcome> {
  const who = form.who;
  const withTerms = includeTerms && (form.agreementId === null || form.deviate);
  const { data, error } = await client().rpc("save_booking_draft", {
    p_project: projectId,
    p_booking: bookingId as string,
    p_connection: (who?.kind === "connection"
      ? who.connectionId
      : null) as string,
    p_email: (who?.kind === "email" ? who.email.trim() : null) as string,
    p_name: (who?.kind === "email" ? who.name.trim() || null : null) as string,
    p_roles: form.roleIds,
    p_starts: form.startsOn as string,
    p_ends: form.endsOn as string,
    p_deadline: (form.deadline
      ? deadlineMoment(form.deadline)
      : null) as string,
    p_message: form.message.trim() || (null as unknown as string),
    p_agreement: form.agreementId as string,
    p_terms: (withTerms ? toRow(form.terms) : null) as never,
    p_terms_note: (form.agreementId !== null && form.deviate
      ? form.note.trim()
      : null) as string,
    ...extra,
  } as never);
  if (error) throw error;
  const row = (Array.isArray(data) ? data[0] : data) as {
    code: string;
    field: string | null;
    booking_id: string | null;
  } | null;
  if (!row) return { code: "unavailable", field: null };
  return row.code === "ok" && row.booking_id
    ? { code: "ok", bookingId: row.booking_id }
    : { code: row.code, field: row.field };
}

/** With slots from Inhuur (J2): the shifts go on the concept first, and the mail shows them (ARCHITECTUUR 3.100). */
export async function sendBookingInvite(
  bookingId: string,
  slots: Array<{ shiftId: string; roleId: string }> = [],
): Promise<FunctionResult<{ bookingId: string; mailed: boolean }>> {
  return callWithSession(
    "send-booking-invite",
    slots.length > 0 ? { bookingId, slots } : { bookingId },
  );
}

/** The default last day to answer: the days of the setting, and never on or after the first day. */
export function defaultDeadline(
  startsOn: string,
  days: number,
  now: Date = new Date(),
): string | null {
  const latest = addDays(startsOn, -1);
  const day = addDays(today(now), days);
  const chosen = day < latest ? day : latest;
  return chosen < today(now) ? null : chosen;
}

/** The requirements of the chosen roles together, each once. */
export function requirementsOf(
  roles: Array<{ id: string; certificates: RoleCertificate[] }>,
  roleIds: string[],
): RoleCertificate[] {
  const seen = new Set<string>();
  const out: RoleCertificate[] = [];
  for (const role of roles) {
    if (!roleIds.includes(role.id)) continue;
    for (const c of role.certificates) {
      const key =
        c.typeKey === "other"
          ? `other:${(c.customName ?? "").toLowerCase()}`
          : c.typeKey;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(c);
    }
  }
  return out;
}

/** Whether a shared certificate covers a requirement for a job that starts on this day (booking_missing_required). */
export function covers(
  requirement: RoleCertificate,
  certificates: SharedCertificate[],
  startsOn: string | null,
): boolean {
  if (requirement.typeKey === "other") return false;
  return certificates.some(
    (c) =>
      c.typeKey === requirement.typeKey &&
      (c.validUntil === null || startsOn === null || c.validUntil >= startsOn),
  );
}

/** He is already on this project in these days: a role more is the same job (E6 5). */
export const overlaps = (
  candidate: Pick<Candidate, "onProject">,
  startsOn: string | null,
  endsOn: string | null,
) =>
  startsOn !== null &&
  endsOn !== null &&
  candidate.onProject.some((b) => b.startsOn <= endsOn && b.endsOn >= startsOn);

/** The standing agreements that hold on the first day of the job, for every role of it (ARCHITECTUUR 3.143). */
export const agreementsFor = (
  candidate: Pick<Candidate, "agreements"> | null,
  startsOn: string | null,
  roleIds: string[] = [],
) =>
  (candidate?.agreements ?? []).filter(
    (a) => (startsOn === null || a.effectiveFrom <= startsOn) && roleIds.every((id) => a.covers.includes(id)),
  );

/** The months of the fast route, from the settings (DATABASE 3.7): the text never holds the number. */
export async function fetchGapMonths(): Promise<number> {
  const { data, error } = await client()
    .from("app_settings")
    .select("value")
    .eq("key", "fast_route_max_gap_months")
    .maybeSingle();
  if (error) throw error;
  return Number(data?.value ?? 6);
}

export const isEmail = (value: string) =>
  /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value.trim());
