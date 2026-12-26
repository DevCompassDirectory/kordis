// propose-crew-agreement: Afspraak invullen, Tegenvoorstel and Vervangen (J10 3, ARCHITECTUUR 3.107). With a
// session only. The company makes the first proposal (connectionId), then both sides counter on the open one
// (agreementId). supersedesId is the confirmed agreement a new one replaces from its first day. The fields start
// empty: Kordis suggests nothing. The database checks the side, the turn, the roles and the period. The other
// side gets mail.crew.agreementProposed or mail.crew.agreementCounter, never the rates.
import { z } from "zod";
import { type CrewResult, MAX_CREW_CALLS_PER_HOUR, crewHandler } from "../_shared/crew.ts";

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const unit = z.enum(["hour", "day"]);
const pct = z.number().int().min(100).max(32767).nullable().optional();
const cents = z.number().int().positive().max(10_000_000).nullable().optional();

/** A rate per work role of the company, in cents (crew_agreement_rates): per day with the hours of a day. */
const rate = z
  .object({
    workRoleId: z.string().uuid(),
    rateCents: z.number().int().min(0).max(10_000_000),
    rateUnit: unit,
    hoursPerDay: z.number().positive().max(24).optional(),
  })
  .refine((r) => (r.rateUnit === "day") === (r.hoursPerDay !== undefined), { path: ["hoursPerDay"] });

/** The four surcharges, evening included (ARCHITECTUUR 3.93): a percentage or an amount, never both. */
const surcharges = z
  .object({
    surcharge_evening_pct: pct,
    surcharge_evening_cents: cents,
    surcharge_evening_unit: unit.nullable().optional(),
    surcharge_night_pct: pct,
    surcharge_night_cents: cents,
    surcharge_night_unit: unit.nullable().optional(),
    surcharge_weekend_pct: pct,
    surcharge_weekend_cents: cents,
    surcharge_weekend_unit: unit.nullable().optional(),
    surcharge_holiday_pct: pct,
    surcharge_holiday_cents: cents,
    surcharge_holiday_unit: unit.nullable().optional(),
  })
  .strict();

export const schema = z
  .object({
    connectionId: z.string().uuid().optional(),
    agreementId: z.string().uuid().optional(),
    supersedesId: z.string().uuid().optional(),
    validFrom: day,
    validUntil: day,
    rates: z.array(rate).min(1).max(200),
    surcharges: surcharges.optional(),
    note: z.string().trim().max(2000).optional(),
  })
  .refine((v) => Boolean(v.connectionId) !== Boolean(v.agreementId), { path: ["connectionId"] })
  .refine((v) => v.validUntil > v.validFrom, { path: ["validUntil"] })
  .refine((v) => new Set(v.rates.map((r) => r.workRoleId)).size === v.rates.length, { path: ["rates"] });

export type ProposeCrewInput = z.infer<typeof schema>;
export type ProposeCrewAgreement = (actor: string, input: ProposeCrewInput) => Promise<CrewResult>;

export const makeHandle = (call: ProposeCrewAgreement) =>
  crewHandler({
    name: "propose-crew-agreement",
    perHour: MAX_CREW_CALLS_PER_HOUR,
    schema,
    call,
    answer: (r) => ({ agreementId: r.agreementId ?? null }),
  });
