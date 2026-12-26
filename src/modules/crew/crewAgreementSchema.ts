// The rules of the crew agreement form (J10 5, ARCHITECTUUR 3.107): its own form next to TermsForm, with four
// surcharges, evening included. Kordis fills in nothing: a new draft is empty, also after an old agreement.
// The database checks the same rules (propose_crew_agreement); this is so the form can say what is wrong.
import { z } from "zod";
import type { TextKey } from "~/core/i18n/resources";
import type { Surcharge } from "~/core/patterns/types";
import { type CrewRate, type CrewSurcharges, noSurcharges, type ProposalInput, type ProposalTerms, surchargeKinds, surchargesToColumns } from "./crewAgreements";

export interface RateDraft {
  rateCents: number | null;
  rateUnit: "hour" | "day";
  hoursPerDay: number | null;
}

export interface CrewDraft {
  validFrom: string | null;
  validUntil: string | null;
  /** By work role. A role without an amount has no price. */
  rates: Record<string, RateDraft>;
  surcharges: CrewSurcharges;
  note: string;
}

export const emptyRate = (): RateDraft => ({ rateCents: null, rateUnit: "hour", hoursPerDay: null });

/** A new agreement: no day, no amount, no surcharge (J10 7). */
export const emptyCrewDraft = (): CrewDraft => ({ validFrom: null, validUntil: null, rates: {}, surcharges: noSurcharges(), note: "" });

/** A counter starts from what lies on the table. */
export function draftFromProposal(terms: ProposalTerms): CrewDraft {
  return {
    validFrom: terms.validFrom,
    validUntil: terms.validUntil,
    rates: Object.fromEntries(terms.rates.map((r) => [r.workRoleId, { rateCents: r.rateCents, rateUnit: r.rateUnit, hoursPerDay: r.hoursPerDay }])),
    surcharges: { ...terms.surcharges },
    note: terms.note ?? "",
  };
}

const surcharge = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("none") }),
  z.strictObject({ kind: z.literal("percent"), pct: z.number().int().min(100).max(1000) }),
  z.strictObject({ kind: z.literal("amount"), cents: z.number().int().positive(), unit: z.enum(["hour", "day"]) }),
]);

const rate = z.strictObject({
  rateCents: z.number().int().min(0).max(10_000_000).nullable(),
  rateUnit: z.enum(["hour", "day"]),
  hoursPerDay: z.number().gt(0).max(24).nullable(),
});

export const crewDraftSchema = z.strictObject({
  validFrom: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  validUntil: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  rates: z.record(z.string(), rate),
  surcharges: z.strictObject({ evening: surcharge, night: surcharge, weekend: surcharge, holiday: surcharge }),
  note: z.string().max(2000),
});

export type CrewErrorKey =
  | "crewAgreements.form.from.error"
  | "crewAgreements.form.until.error"
  | "crewAgreements.form.rates.error"
  | "terms.amount.error"
  | "terms.rate.hoursPerDay.error"
  | "terms.surcharge.percent.error";
export type CrewErrors = Partial<Record<string, CrewErrorKey & TextKey>>;

function surchargeError(s: Surcharge): CrewErrorKey | null {
  if (s.kind === "percent") return typeof s.pct !== "number" || !Number.isInteger(s.pct) || s.pct < 100 || s.pct > 1000 ? "terms.surcharge.percent.error" : null;
  if (s.kind === "amount") return typeof s.cents !== "number" || !Number.isInteger(s.cents) || s.cents <= 0 ? "terms.amount.error" : null;
  return null;
}

/**
 * What is wrong, by place: validFrom, validUntil, rates, rate.<role>, hours.<role>, surcharges.<kind>. `minFrom` is
 * the first day allowed: today, or for a replacement the day after the current agreement starts.
 */
export function checkCrewDraft(draft: CrewDraft, minFrom: string): CrewErrors {
  const errors: CrewErrors = {};
  if (draft.validFrom === null || draft.validFrom < minFrom) errors.validFrom = "crewAgreements.form.from.error";
  if (draft.validUntil === null || (draft.validFrom !== null && draft.validUntil <= draft.validFrom)) errors.validUntil = "crewAgreements.form.until.error";
  let priced = 0;
  for (const [id, r] of Object.entries(draft.rates)) {
    if (r.rateCents !== null) priced += 1;
    if (r.rateCents === null && r.rateUnit === "day" && r.hoursPerDay !== null) errors[`rate.${id}`] = "terms.amount.error";
    if (r.rateCents !== null && r.rateUnit === "day" && r.hoursPerDay === null) errors[`hours.${id}`] = "terms.rate.hoursPerDay.error";
  }
  if (priced === 0) errors.rates = "crewAgreements.form.rates.error";
  for (const kind of surchargeKinds) {
    const problem = surchargeError(draft.surcharges[kind]);
    if (problem) errors[`surcharges.${kind}`] = problem;
  }
  if (Object.keys(errors).length === 0 && !crewDraftSchema.safeParse(draft).success) errors.rates = "crewAgreements.form.rates.error";
  return errors;
}

/** The rates with an amount, in the shape of propose_crew_agreement. */
export function draftRates(draft: CrewDraft): CrewRate[] {
  return Object.entries(draft.rates)
    .filter(([, r]) => r.rateCents !== null)
    .map(([workRoleId, r]) => ({ workRoleId, rateCents: r.rateCents!, rateUnit: r.rateUnit, hoursPerDay: r.rateUnit === "day" ? r.hoursPerDay : null }));
}

/** A checked draft as the input of propose-crew-agreement, without the relation or the agreement. */
export function draftToInput(draft: CrewDraft): Omit<ProposalInput, "connectionId" | "agreementId" | "supersedesId"> {
  return {
    validFrom: draft.validFrom!,
    validUntil: draft.validUntil!,
    rates: draftRates(draft),
    surcharges: surchargesToColumns(draft.surcharges),
    note: draft.note.trim() === "" ? null : draft.note.trim(),
  };
}
