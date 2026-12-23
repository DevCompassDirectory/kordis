// Ketens (step 2.15, E4.5, E6 in een keten, FLOWS KE-5, DATABASE 5.4 and 10.4, ARCHITECTUUR 3.77). The tab
// Keten reads project_chain, which reads chain_for_booking: of every link the name, the roles, the days, the
// price, a number of missing certificates and yes or no for a locked dossier. Never an outcome. Taking
// someone along reads crew_hire_context and sends through create-sub-booking.
import { callWithSession } from "~/core/auth/session";
import type { FunctionResult } from "~/core/data/callFunction";
import { getSupabase } from "~/core/data/supabase";
import { type HireContext, hireContextFrom } from "~/modules/projects/hire";

function client() {
  const c = getSupabase();
  if (!c) throw new Error("Supabase is not configured");
  return c;
}

export type RateUnit = "hour" | "day" | "fixed";

export interface Rate {
  cents: number | null;
  unit: RateUnit | null;
  hoursPerDay: number | null;
}

export interface ChainLink {
  bookingId: string;
  parentId: string;
  depth: number;
  name: string;
  orgName: string | null;
  startsOn: string;
  endsOn: string;
  rate: Rate;
  roleNames: string[];
  missing: number;
  hasLockedDossier: boolean;
}

export interface ChainRoot {
  bookingId: string;
  name: string;
  orgName: string | null;
  startsOn: string;
  endsOn: string;
  rate: Rate;
  roleNames: string[];
  links: ChainLink[];
}

export interface Referral {
  bookingId: string;
  name: string;
  referrerName: string | null;
  feeCents: number | null;
  feeUnit: "hour" | "day" | "fixed" | "percent" | null;
  feePayer: "hiring_org" | "worker" | null;
}

export interface ProjectChain {
  roots: ChainRoot[];
  referrals: Referral[];
}

interface RateRow {
  rate_cents: number | null;
  rate_unit: RateUnit | null;
  hours_per_day: number | string | null;
}

const rateFrom = (r: RateRow): Rate => ({
  cents: r.rate_cents,
  unit: r.rate_unit,
  hoursPerDay: r.hours_per_day === null ? null : Number(r.hours_per_day),
});

interface LinkRow extends RateRow {
  booking_id: string;
  parent_booking_id: string;
  depth: number;
  worker_name: string | null;
  worker_org_name: string | null;
  starts_on: string;
  ends_on: string;
  role_names: string[] | null;
  missing_required_certificates: number | string;
  has_locked_dossier: boolean;
}

interface RootRow extends RateRow {
  booking_id: string;
  worker_name: string | null;
  worker_org_name: string | null;
  starts_on: string;
  ends_on: string;
  role_names: string[] | null;
  links: LinkRow[];
}

interface ReferralRow {
  booking_id: string;
  worker_name: string | null;
  referrer_name: string | null;
  fee_cents: number | null;
  fee_unit: Referral["feeUnit"];
  fee_payer: Referral["feePayer"];
}

export function projectChainFrom(raw: unknown): ProjectChain | null {
  if (!raw) return null;
  const r = raw as { roots: RootRow[] | null; referrals: ReferralRow[] | null };
  return {
    roots: (r.roots ?? []).map((root) => ({
      bookingId: root.booking_id,
      name: root.worker_name ?? "",
      orgName: root.worker_org_name,
      startsOn: root.starts_on,
      endsOn: root.ends_on,
      rate: rateFrom(root),
      roleNames: root.role_names ?? [],
      links: (root.links ?? []).map((l) => ({
        bookingId: l.booking_id,
        parentId: l.parent_booking_id,
        depth: l.depth,
        name: l.worker_name ?? "",
        orgName: l.worker_org_name,
        startsOn: l.starts_on,
        endsOn: l.ends_on,
        rate: rateFrom(l),
        roleNames: l.role_names ?? [],
        missing: Number(l.missing_required_certificates),
        hasLockedDossier: l.has_locked_dossier,
      })),
    })),
    referrals: (r.referrals ?? []).map((x) => ({
      bookingId: x.booking_id,
      name: x.worker_name ?? "",
      referrerName: x.referrer_name,
      feeCents: x.fee_cents,
      feeUnit: x.fee_unit,
      feePayer: x.fee_payer,
    })),
  };
}

export async function fetchProjectChain(projectId: string): Promise<ProjectChain | null> {
  const { data, error } = await client().rpc("project_chain" as never, { p_project: projectId } as never);
  if (error) throw error;
  return projectChainFrom(data);
}

/** The tab is there only when someone on the project brings people along, or someone was brought in (E4.5 5). */
export const hasChain = (chain: ProjectChain | null | undefined) =>
  Boolean(chain && (chain.roots.length > 0 || chain.referrals.length > 0));

/**
 * The difference between what is paid above and below (E4.5 open point 2): only with the same unit, and with
 * a day price only when the hours are the same too. Otherwise null: the two prices stand next to each other.
 */
export function difference(above: Rate, below: Rate): { cents: number; unit: RateUnit } | null {
  if (above.cents === null || below.cents === null || above.unit === null || above.unit !== below.unit) return null;
  if (above.unit === "day" && above.hoursPerDay !== below.hoursPerDay) return null;
  return { cents: above.cents - below.cents, unit: above.unit };
}

/** The links straight under one booking, in the order of the chain. */
export const linksUnder = (links: ChainLink[], parentId: string) => links.filter((l) => l.parentId === parentId);

// ------------------------------------------------------------------ taking someone along

export type Supervision = "own" | "end_client" | "varies";
export type CheckAnswer = "own" | "end_client";
export type LendingStatus = "none" | "registered" | "applied" | "admitted" | "exempt";

export interface ChainAnswers {
  /** Wie sluit de overeenkomst (DOSSIER 7.2): self is onderaanneming, direct is bemiddeling. */
  contract: "self" | "direct" | null;
  supervision: Supervision | null;
  checks: { morning: CheckAnswer | null; report: CheckAnswer | null };
}

export const emptyChainAnswers = (): ChainAnswers => ({ contract: null, supervision: null, checks: { morning: null, report: null } });

/** The notice of DOSSIER 7.4 appears when an answer points at the company above. It blocks nothing. */
export function pointsAtClient(a: ChainAnswers): boolean {
  return a.supervision === "end_client" || (a.supervision === "varies" && (a.checks.morning === "end_client" || a.checks.report === "end_client"));
}

/** Whether a sub-booking can go out: onderaanneming, with leiding en toezicht answered. */
export function chainAnswered(a: ChainAnswers): boolean {
  if (a.contract !== "self" || a.supervision === null) return false;
  return a.supervision !== "varies" || (a.checks.morning !== null && a.checks.report !== null);
}

export interface CrewHireContext extends HireContext {
  parent: { id: string; orgName: string; startsOn: string; endsOn: string };
  lendingStatus: LendingStatus;
}

export function crewHireContextFrom(raw: unknown): CrewHireContext | null {
  const base = hireContextFrom(raw);
  if (!base) return null;
  const r = raw as { parent: { id: string; org_name: string | null; starts_on: string; ends_on: string }; lending_status: LendingStatus | null };
  return {
    ...base,
    parent: { id: r.parent.id, orgName: r.parent.org_name ?? "", startsOn: r.parent.starts_on, endsOn: r.parent.ends_on },
    lendingStatus: r.lending_status ?? "none",
  };
}

export async function fetchCrewHireContext(parentId: string): Promise<CrewHireContext | null> {
  const { data, error } = await client().rpc("crew_hire_context" as never, { p_parent: parentId } as never);
  if (error) throw error;
  return crewHireContextFrom(data);
}

export async function createSubBooking(bookingId: string): Promise<FunctionResult<{ bookingId: string; mailed: boolean }>> {
  return callWithSession("create-sub-booking", { bookingId });
}

/** What a sub-booking adds to a concept: the parent and the answer on leiding en toezicht. */
export interface ChainDraft {
  parentId: string;
  answers: ChainAnswers;
}

export function chainArgs(chain: ChainDraft | null) {
  if (!chain) return {};
  const a = chain.answers;
  return {
    p_parent: chain.parentId,
    p_supervision: a.supervision,
    p_supervision_checks: a.supervision === "varies" && a.checks.morning && a.checks.report ? { morning: a.checks.morning, report: a.checks.report } : null,
  };
}

/** A saved concept in a chain gives its answers back (booking_draft). */
export function chainAnswersFrom(raw: { supervision?: Supervision | null; supervision_checks?: { morning: CheckAnswer; report: CheckAnswer } | null } | null): ChainAnswers | null {
  if (!raw?.supervision) return null;
  return {
    contract: "self",
    supervision: raw.supervision,
    checks: { morning: raw.supervision_checks?.morning ?? null, report: raw.supervision_checks?.report ?? null },
  };
}
