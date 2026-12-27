// Afspraken met crew-leveranciers (J10, ARCHITECTUUR 3.103 and 3.107). Reading goes through supplier_overview and
// crew_agreement_detail, which give nothing to a project lead; every write goes through an edge function, because
// the writes of 0071 take a p_actor and are for the service role only. A price is shown only here, in the panel of
// an agreement, never in a row, a notification or a mail.
import type { FunctionError, FunctionResult } from "~/core/data/callFunction";
import { callWithSession } from "~/core/auth/session";
import { getSupabase } from "~/core/data/supabase";
import { formatDay, formatMoney } from "~/core/i18n/format";
import type { TextKey } from "~/core/i18n/resources";
import type { TextFunction } from "~/core/i18n/useText";
import type { Surcharge } from "~/core/patterns/types";
import type { RoleCertificate } from "~/core/roles/workRoles";

function client() {
  const c = getSupabase();
  if (!c) throw new Error("Supabase is not configured");
  return c;
}

export type CrewSide = "hiring_org" | "supplier";
export type RelationState = "invited" | "active" | "ended";

/** The word of the agreement of a relation, seen from one side (crew_agreement_word, 0071 and 0083). */
export type AgreementWord =
  | { word: "none" }
  | { id: string; word: "proposed"; ball: "you" | "other"; proposedAt: string; /** Of the agreement that holds today (0083). */ roles?: number }
  | { id: string; word: "confirmed" | "ending"; lastDay: string; roles: number }
  | { id: string; word: "upcoming"; validFrom: string; roles: number }
  | { id: string; word: "ended"; endedFrom: string; lastDay: string }
  | { id: string; word: "expired"; lastDay: string };

export interface SupplierRow {
  id: string;
  side: CrewSide;
  state: RelationState;
  otherOrgId: string | null;
  name: string;
  city: string | null;
  /** Only for the company, while the invitation is open. */
  inviteEmail: string | null;
  createdAt: string;
  acceptedAt: string | null;
  endedAt: string | null;
  endedByName: string | null;
  agreement: AgreementWord;
  lastRequestAt: string | null;
  /** Herinner already went today (status.step.remindLimit). */
  remindedToday: boolean;
  /** Only on the side of the supplier (Mijn opdrachtgevers): Mijn crew zichtbaar for this client (J10, U.6). */
  crewVisible: boolean | null;
  /** Only on the side of the supplier: his crew, its zzp'ers and how many of them consented to sharing. */
  crew: { size: number; workers: number; shared: number } | null;
}

export async function fetchSupplierOverview(orgId: string): Promise<SupplierRow[]> {
  const { data, error } = await client().rpc("supplier_overview", { p_org: orgId });
  if (error) throw error;
  return ((data as unknown as Array<Partial<SupplierRow>> | null) ?? []).map((row) => ({
    id: row.id!,
    side: row.side ?? "hiring_org",
    state: row.state ?? "invited",
    otherOrgId: row.otherOrgId ?? null,
    name: row.name ?? row.inviteEmail ?? "",
    city: row.city ?? null,
    inviteEmail: row.inviteEmail ?? null,
    createdAt: row.createdAt ?? "",
    acceptedAt: row.acceptedAt ?? null,
    endedAt: row.endedAt ?? null,
    endedByName: row.endedByName ?? null,
    agreement: row.agreement ?? { word: "none" },
    lastRequestAt: row.lastRequestAt ?? null,
    remindedToday: row.remindedToday === true,
    crewVisible: typeof row.crewVisible === "boolean" ? row.crewVisible : null,
    crew: row.crew ? { size: Number(row.crew.size ?? 0), workers: Number(row.crew.workers ?? 0), shared: Number(row.crew.shared ?? 0) } : null,
  }));
}

/** Mijn crew zichtbaar for one client (J10, U.6): set-crew-visible. */
export function setCrewVisible(connectionId: string, on: boolean): Promise<FunctionResult<unknown>> {
  return callWithSession("set-crew-visible", { supplierConnectionId: connectionId, visible: on });
}

// ------------------------------------------------------------------ the agreement

export const surchargeKinds = ["evening", "night", "weekend", "holiday"] as const;
export type SurchargeKind = (typeof surchargeKinds)[number];
export type CrewSurcharges = Record<SurchargeKind, Surcharge>;
/** The columns surcharge_evening_pct and so on, as crew_agreement_surcharges gives them. */
export type SurchargeColumns = Partial<Record<string, number | string>>;

export const noSurcharges = (): CrewSurcharges => ({ evening: { kind: "none" }, night: { kind: "none" }, weekend: { kind: "none" }, holiday: { kind: "none" } });

export function surchargesFromColumns(columns: SurchargeColumns | null | undefined): CrewSurcharges {
  const result = noSurcharges();
  for (const kind of surchargeKinds) {
    const pct = columns?.[`surcharge_${kind}_pct`];
    const cents = columns?.[`surcharge_${kind}_cents`];
    const unit = columns?.[`surcharge_${kind}_unit`];
    if (typeof pct === "number") result[kind] = { kind: "percent", pct };
    else if (typeof cents === "number") result[kind] = { kind: "amount", cents, unit: unit === "day" ? "day" : "hour" };
  }
  return result;
}

export function surchargesToColumns(surcharges: CrewSurcharges): Record<string, number | string> {
  const columns: Record<string, number | string> = {};
  for (const kind of surchargeKinds) {
    const s = surcharges[kind];
    if (s.kind === "percent") columns[`surcharge_${kind}_pct`] = s.pct;
    if (s.kind === "amount") {
      columns[`surcharge_${kind}_cents`] = s.cents;
      columns[`surcharge_${kind}_unit`] = s.unit;
    }
  }
  return columns;
}

export interface CrewRate {
  workRoleId: string;
  rateCents: number;
  rateUnit: "hour" | "day";
  hoursPerDay: number | null;
}

export interface AgreementRate extends CrewRate {
  name: string;
  archived: boolean;
  certificates: RoleCertificate[];
}

export interface ProposalTerms {
  validFrom: string;
  validUntil: string;
  note: string | null;
  surcharges: CrewSurcharges;
  rates: CrewRate[];
}

export interface Proposal {
  id: string;
  side: CrewSide;
  byName: string;
  at: string;
  terms: ProposalTerms;
}

export interface AgreementDetail {
  id: string;
  connectionId: string;
  state: "proposed" | "confirmed" | "declined" | "withdrawn";
  validFrom: string;
  validUntil: string;
  lastDay: string;
  supersedesId: string | null;
  note: string | null;
  surcharges: CrewSurcharges;
  /** The side of the newest proposal: the other side answers. */
  turn: CrewSide | null;
  confirmedAt: string | null;
  confirmedByName: string | null;
  answeredAt: string | null;
  answeredByName: string | null;
  endedFrom: string | null;
  endedAt: string | null;
  endedByName: string | null;
  rates: AgreementRate[];
  proposals: Proposal[];
  earlier: Array<{ id: string; validFrom: string; lastDay: string }>;
  /** From which side the reader looks. */
  side: CrewSide;
  connectionState: RelationState;
  otherName: string;
}

interface RawRate {
  workRoleId: string;
  rateCents: number;
  rateUnit: "hour" | "day";
  hoursPerDay: number | string | null;
}

const toRate = (r: RawRate): CrewRate => ({
  workRoleId: r.workRoleId,
  rateCents: r.rateCents,
  rateUnit: r.rateUnit === "day" ? "day" : "hour",
  hoursPerDay: r.hoursPerDay === null || r.hoursPerDay === undefined ? null : Number(r.hoursPerDay),
});

export async function fetchAgreementDetail(agreementId: string): Promise<AgreementDetail | null> {
  const { data, error } = await client().rpc("crew_agreement_detail", { p_agreement: agreementId });
  if (error) throw error;
  const d = data as unknown as Record<string, unknown> | null;
  if (!d) return null;
  type RawProposal = { id: string; side: CrewSide; byName: string | null; at: string; proposal: { validFrom: string; validUntil: string; note: string | null; surcharges: SurchargeColumns | null; rates: RawRate[] | null } };
  const rates = (d.rates as Array<RawRate & { name: string; archived: boolean; certificates: RoleCertificate[] | null }> | null) ?? [];
  return {
    id: d.id as string,
    connectionId: d.connectionId as string,
    state: d.state as AgreementDetail["state"],
    validFrom: d.validFrom as string,
    validUntil: d.validUntil as string,
    lastDay: d.lastDay as string,
    supersedesId: (d.supersedesId as string | null) ?? null,
    note: (d.note as string | null) ?? null,
    surcharges: surchargesFromColumns(d.surcharges as SurchargeColumns | null),
    turn: (d.turn as CrewSide | null) ?? null,
    confirmedAt: (d.confirmedAt as string | null) ?? null,
    confirmedByName: (d.confirmedByName as string | null) ?? null,
    answeredAt: (d.answeredAt as string | null) ?? null,
    answeredByName: (d.answeredByName as string | null) ?? null,
    endedFrom: (d.endedFrom as string | null) ?? null,
    endedAt: (d.endedAt as string | null) ?? null,
    endedByName: (d.endedByName as string | null) ?? null,
    rates: rates.map((r) => ({ ...toRate(r), name: r.name, archived: r.archived === true, certificates: r.certificates ?? [] })),
    proposals: ((d.proposals as RawProposal[] | null) ?? []).map((p) => ({
      id: p.id,
      side: p.side,
      byName: p.byName ?? "",
      at: p.at,
      terms: {
        validFrom: p.proposal.validFrom,
        validUntil: p.proposal.validUntil,
        note: p.proposal.note ?? null,
        surcharges: surchargesFromColumns(p.proposal.surcharges),
        rates: (p.proposal.rates ?? []).map(toRate),
      },
    })),
    earlier: ((d.earlier as Array<{ id: string; validFrom: string; lastDay: string }> | null) ?? []).map((e) => ({ id: e.id, validFrom: e.validFrom, lastDay: e.lastDay })),
    side: (d.side as CrewSide | null) ?? "hiring_org",
    connectionState: (d.connectionState as RelationState | null) ?? "active",
    otherName: (d.otherName as string | null) ?? "",
  };
}

/** The reader answers the open proposal: it is proposed and the newest proposal came from the other side. */
export const mayAnswer = (a: Pick<AgreementDetail, "state" | "side" | "turn" | "connectionState">) =>
  a.state === "proposed" && a.connectionState === "active" && a.turn !== null && a.turn !== a.side;

// ------------------------------------------------------------------ the writes (edge functions)

export function addSupplier(orgId: string, name: string, email: string): Promise<FunctionResult<{ connectionId: string | null }>> {
  return callWithSession("invite-crew-supplier", { orgId, name, email });
}

export function remindSupplier(connectionId: string): Promise<FunctionResult<unknown>> {
  return callWithSession("remind-crew-supplier", { connectionId });
}

export function acceptSupplier(connectionId: string): Promise<FunctionResult<unknown>> {
  return callWithSession("accept-crew-supplier", { connectionId });
}

/** Intrekken, Dit is niet voor ons and De relatie beeindigen: one write (end_supplier_connection). */
export function endSupplier(connectionId: string): Promise<FunctionResult<unknown>> {
  return callWithSession("end-crew-supplier", { connectionId });
}

export interface ProposalInput {
  /** A first proposal or a replacement: the relation. A counter: the agreement. */
  connectionId?: string;
  agreementId?: string;
  /** The confirmed agreement it replaces from its first day. */
  supersedesId?: string;
  validFrom: string;
  validUntil: string;
  rates: CrewRate[];
  surcharges: Record<string, number | string>;
  note: string | null;
}

/** The body of propose-crew-agreement: an hour rate has no hours, and a note or a relation that is not there is left out. */
export function proposalBody(input: ProposalInput): Record<string, unknown> {
  return {
    ...(input.connectionId ? { connectionId: input.connectionId } : {}),
    ...(input.agreementId ? { agreementId: input.agreementId } : {}),
    ...(input.supersedesId ? { supersedesId: input.supersedesId } : {}),
    validFrom: input.validFrom,
    validUntil: input.validUntil,
    rates: input.rates.map((r) => ({
      workRoleId: r.workRoleId,
      rateCents: r.rateCents,
      rateUnit: r.rateUnit,
      ...(r.rateUnit === "day" && r.hoursPerDay !== null ? { hoursPerDay: r.hoursPerDay } : {}),
    })),
    surcharges: input.surcharges,
    ...(input.note ? { note: input.note } : {}),
  };
}

export function proposeCrewAgreement(input: ProposalInput): Promise<FunctionResult<{ agreementId: string | null }>> {
  return callWithSession("propose-crew-agreement", proposalBody(input));
}

export function respondToCrewAgreement(agreementId: string, accept: boolean): Promise<FunctionResult<unknown>> {
  return callWithSession("respond-to-crew-agreement", { agreementId, accept });
}

export function endCrewAgreement(agreementId: string, from: string): Promise<FunctionResult<unknown>> {
  return callWithSession("end-crew-agreement", { agreementId, from });
}

/**
 * What a failed write says. The code of the database comes through as the reason (or as the code itself);
 * whatever is not known gets the generic text.
 */
export function crewFailure(error: FunctionError): TextKey {
  const reason = error.reason ?? error.code;
  switch (reason) {
    case "no_supplier":
      return "crewAgreements.add.noSupplier";
    case "exists":
      return "crewAgreements.add.exists";
    case "self":
      return "crewAgreements.add.self";
    // Herinner once a day (remind_supplier_invite): the edge function says rate_limited with the reason today.
    case "today":
      return "status.step.remindLimit";
    case "rate_limited":
      return typeof error.minutes === "number" && error.minutes > 0 ? "common.error.generic" : "status.step.remindLimit";
    case "not_your_turn":
    case "open_proposal":
    case "wrong_state":
      return "crewAgreements.turn";
    case "closed":
    case "locked":
      return "crewAgreements.closed";
    case "invalid":
    case "invalid_input":
      return "common.state.failed.body";
    default:
      return "common.error.generic";
  }
}

// ------------------------------------------------------------------ words

/** The word of the agreement in a row (J10 4). Never a price. */
export function agreementWordText(agreement: AgreementWord, otherName: string, text: TextFunction): string {
  switch (agreement.word) {
    case "proposed":
      return agreement.ball === "you" ? text("crewAgreements.state.proposed.you") : text("crewAgreements.state.proposed.other", { name: otherName });
    case "upcoming":
      return text("crewAgreements.state.upcoming", { date: formatDay(agreement.validFrom) });
    case "confirmed":
      return text("crewAgreements.state.confirmed", { date: formatDay(agreement.lastDay) });
    case "ending":
      return text("crewAgreements.state.ending", { date: formatDay(agreement.lastDay) });
    case "ended":
      return text("crewAgreements.state.ended", { date: formatDay(agreement.endedFrom) });
    case "expired":
      return text("crewAgreements.state.expired");
    default:
      return text("crewAgreements.state.none");
  }
}

/** How many roles have a price: only a count, never the price. */
export function rolesText(agreement: AgreementWord, text: TextFunction): string {
  const count = "roles" in agreement ? (agreement.roles ?? 0) : 0;
  return count > 0 ? text("crewAgreements.row.roles", { count }) : text("crewAgreements.row.roles.none");
}

/** The price of a role as terms.summary.rate.*: only in the panel. */
export function rateText(rate: Pick<CrewRate, "rateCents" | "rateUnit" | "hoursPerDay">, text: TextFunction): string {
  const amount = formatMoney(rate.rateCents);
  return rate.rateUnit === "day" && rate.hoursPerDay !== null
    ? text("terms.summary.rate.day", { amount, hours: String(rate.hoursPerDay).replace(".", ",") })
    : text("terms.summary.rate.hour", { amount });
}

export function surchargeText(s: Surcharge, text: TextFunction): string | null {
  if (s.kind === "percent") return text("terms.summary.surcharge.value.percent", { pct: s.pct });
  if (s.kind === "amount") return text(`terms.summary.surcharge.value.amount.${s.unit}`, { amount: formatMoney(s.cents) });
  return null;
}

/** Every point of a proposal as one line, by place, for the changes against the one before (terms.changes.*). */
export function proposalLines(terms: ProposalTerms, roleName: (id: string) => string, text: TextFunction): Map<string, { label: string; value: string }> {
  const lines = new Map<string, { label: string; value: string }>();
  lines.set("period", { label: text("crewAgreements.period"), value: text("common.period", { from: formatDay(terms.validFrom), to: formatDay(terms.validUntil) }) });
  for (const rate of terms.rates) lines.set(`rate.${rate.workRoleId}`, { label: roleName(rate.workRoleId), value: rateText(rate, text) });
  for (const kind of surchargeKinds) {
    const value = surchargeText(terms.surcharges[kind], text);
    if (value) lines.set(`surcharge.${kind}`, { label: text(`terms.surcharge.${kind}`), value });
  }
  if (terms.note && terms.note.trim() !== "") lines.set("note", { label: text("crewAgreements.note.title"), value: terms.note.trim() });
  return lines;
}

/** The query keys of J10. */
export const crewKeys = {
  overview: (orgId: string | null) => ["crewSuppliers", orgId] as const,
  detail: (agreementId: string | null) => ["crewAgreement", agreementId] as const,
};
