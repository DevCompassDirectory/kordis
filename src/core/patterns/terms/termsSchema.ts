// The rules of a set of terms (COMPONENTS 4.5, ARCHITECTUUR 3.60), and the way to and from the columns
// of terms_sets. The database checks the same rules; this is so the form can say what is wrong.
import { z } from "zod";
import type { RateUnit, TermsValues } from "~/core/patterns/types";

/** Where the form stands. Own terms and a standing agreement are a price per hour or per day. */
export type TermsContext =
  "own_terms" | "standing_agreement" | "job" | "counter_proposal";

export function unitsFor(context: TermsContext): RateUnit[] {
  return context === "own_terms" || context === "standing_agreement"
    ? ["hour", "day"]
    : ["hour", "day", "fixed"];
}

/** A new form is empty: no amount anywhere (F6 8). Only the unit has a first choice. */
export function emptyTerms(): TermsValues {
  return {
    rateCents: null,
    rateUnit: "hour",
    hoursPerDay: null,
    surcharges: {
      night: { kind: "none" },
      weekend: { kind: "none" },
      holiday: { kind: "none" },
    },
    travelTimeOwnMinutes: null,
    travelTimePaidPct: null,
    travelCost: { kind: "none" },
    lodging: "none",
    meals: { breakfast: false, lunch: false, dinner: false },
    cancellation: "",
    paymentTermDays: null,
    note: "",
  };
}

/** The texts a field can get, by its place in the form. */
export type TermsErrorKey =
  | "terms.amount.error"
  | "terms.rate.hoursPerDay.error"
  | "terms.surcharge.percent.error"
  | "terms.travelTime.error";
export type TermsErrors = Partial<Record<string, TermsErrorKey>>;

const cents = z.number().int().positive({ message: "terms.amount.error" });
const surcharge = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("none") }),
  z.strictObject({
    kind: z.literal("percent"),
    pct: z
      .number()
      .int()
      .min(100, { message: "terms.surcharge.percent.error" })
      .max(1000),
  }),
  z.strictObject({
    kind: z.literal("amount"),
    cents,
    unit: z.enum(["hour", "day"]),
  }),
]);

export const termsSchema = z
  .strictObject({
    rateCents: z.number().int().min(0).nullable(),
    rateUnit: z.enum(["hour", "day", "fixed"]),
    hoursPerDay: z.number().gt(0).max(24).nullable(),
    surcharges: z.strictObject({
      night: surcharge,
      weekend: surcharge,
      holiday: surcharge,
    }),
    travelTimeOwnMinutes: z.number().int().min(0).nullable(),
    travelTimePaidPct: z.number().int().min(0).max(100).nullable(),
    travelCost: z.discriminatedUnion("kind", [
      z.strictObject({ kind: z.literal("none") }),
      z.strictObject({ kind: z.literal("per_km"), centsPerKm: cents }),
      z.strictObject({ kind: z.literal("actual") }),
    ]),
    lodging: z.enum(["none", "hotel", "holiday_home", "other"]),
    meals: z.strictObject({
      breakfast: z.boolean(),
      lunch: z.boolean(),
      dinner: z.boolean(),
    }),
    cancellation: z.string().max(2000),
    paymentTermDays: z.number().int().positive().max(365).nullable(),
    note: z.string().max(2000),
  })
  .superRefine((value, ctx) => {
    if (value.rateCents === null)
      ctx.addIssue({
        code: "custom",
        path: ["rateCents"],
        message: "terms.amount.error",
      });
    // Without hours a day price cannot be compared, and the other side does not know what a day is.
    if (value.rateUnit === "day" && value.hoursPerDay === null) {
      ctx.addIssue({
        code: "custom",
        path: ["hoursPerDay"],
        message: "terms.rate.hoursPerDay.error",
      });
    }
    if (
      (value.travelTimeOwnMinutes === null) !==
      (value.travelTimePaidPct === null)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["travelTimeOwnMinutes"],
        message: "terms.travelTime.error",
      });
    }
  });

const kinds = ["night", "weekend", "holiday"] as const;

const errorKeys: readonly string[] = [
  "terms.amount.error",
  "terms.rate.hoursPerDay.error",
  "terms.surcharge.percent.error",
  "terms.travelTime.error",
];

/** What is wrong, by place: rateCents, hoursPerDay, surcharges.night, travelTimeOwnMinutes and so on. */
export function checkTerms(
  value: TermsValues,
  context: TermsContext,
): TermsErrors {
  const errors: TermsErrors = {};
  // A surcharge or a price per kilometre that is chosen but not filled in gets its own text first.
  for (const kind of kinds) {
    const s = value.surcharges[kind];
    if (s.kind === "percent" && !(typeof s.pct === "number" && s.pct >= 100))
      errors[`surcharges.${kind}`] = "terms.surcharge.percent.error";
    if (s.kind === "amount" && !(typeof s.cents === "number" && s.cents > 0))
      errors[`surcharges.${kind}`] = "terms.amount.error";
  }
  if (
    value.travelCost.kind === "per_km" &&
    !(
      typeof value.travelCost.centsPerKm === "number" &&
      value.travelCost.centsPerKm > 0
    )
  ) {
    errors.travelCost = "terms.amount.error";
  }
  const result = termsSchema.safeParse(value);
  if (!result.success) {
    for (const issue of result.error.issues) {
      const place = issue.path
        .slice(0, issue.path[0] === "surcharges" ? 2 : 1)
        .join(".");
      const key = errorKeys.includes(issue.message)
        ? (issue.message as TermsErrorKey)
        : "terms.amount.error";
      errors[place] ??= key;
    }
  }
  if (!unitsFor(context).includes(value.rateUnit))
    errors.rateUnit ??= "terms.amount.error";
  return errors;
}

/**
 * The terms as far as they are filled in: a surcharge or a price per kilometre that is chosen but has no
 * number yet counts as none. For the preview while typing.
 */
export function completeTerms(value: TermsValues): TermsValues {
  const surcharges = { ...value.surcharges };
  for (const kind of kinds) {
    const s = surcharges[kind];
    if (
      (s.kind === "percent" && typeof s.pct !== "number") ||
      (s.kind === "amount" && typeof s.cents !== "number")
    )
      surcharges[kind] = { kind: "none" };
  }
  const travelCost =
    value.travelCost.kind === "per_km" &&
    typeof value.travelCost.centsPerKm !== "number"
      ? { kind: "none" as const }
      : value.travelCost;
  return { ...value, surcharges, travelCost };
}

/** The columns of terms_sets, as save_own_terms takes them. */
export type TermsRow = {
  rate_cents: number;
  rate_unit: RateUnit;
  hours_per_day: number | null;
  surcharge_night_pct: number | null;
  surcharge_night_cents: number | null;
  surcharge_night_unit: "hour" | "day" | null;
  surcharge_weekend_pct: number | null;
  surcharge_weekend_cents: number | null;
  surcharge_weekend_unit: "hour" | "day" | null;
  surcharge_holiday_pct: number | null;
  surcharge_holiday_cents: number | null;
  surcharge_holiday_unit: "hour" | "day" | null;
  travel_time_own_minutes: number | null;
  travel_time_paid_pct: number | null;
  travel_cost_kind: "none" | "per_km" | "actual";
  travel_cost_cents_per_km: number | null;
  lodging: TermsValues["lodging"];
  meal_breakfast: boolean;
  meal_lunch: boolean;
  meal_dinner: boolean;
  cancellation: string | null;
  payment_term_days: number | null;
  note: string | null;
};

export function toRow(value: TermsValues): TermsRow {
  const row = {
    rate_cents: value.rateCents ?? 0,
    rate_unit: value.rateUnit,
    hours_per_day: value.rateUnit === "day" ? value.hoursPerDay : null,
    travel_time_own_minutes: value.travelTimeOwnMinutes,
    travel_time_paid_pct: value.travelTimePaidPct,
    travel_cost_kind: value.travelCost.kind,
    travel_cost_cents_per_km:
      value.travelCost.kind === "per_km" ? value.travelCost.centsPerKm : null,
    lodging: value.lodging,
    meal_breakfast: value.meals.breakfast,
    meal_lunch: value.meals.lunch,
    meal_dinner: value.meals.dinner,
    cancellation: value.cancellation.trim() || null,
    payment_term_days: value.paymentTermDays,
    note: value.note.trim() || null,
  } as TermsRow;
  for (const kind of kinds) {
    const s = value.surcharges[kind];
    row[`surcharge_${kind}_pct`] = s.kind === "percent" ? s.pct : null;
    row[`surcharge_${kind}_cents`] = s.kind === "amount" ? s.cents : null;
    row[`surcharge_${kind}_unit`] = s.kind === "amount" ? s.unit : null;
  }
  return row;
}

export function fromRow(row: TermsRow): TermsValues {
  const surcharges = {} as TermsValues["surcharges"];
  for (const kind of kinds) {
    const pct = row[`surcharge_${kind}_pct`];
    const amount = row[`surcharge_${kind}_cents`];
    surcharges[kind] =
      pct !== null
        ? { kind: "percent", pct }
        : amount !== null
          ? {
              kind: "amount",
              cents: amount,
              unit: row[`surcharge_${kind}_unit`] ?? "hour",
            }
          : { kind: "none" };
  }
  return {
    rateCents: row.rate_cents,
    rateUnit: row.rate_unit,
    hoursPerDay: row.hours_per_day === null ? null : Number(row.hours_per_day),
    surcharges,
    travelTimeOwnMinutes: row.travel_time_own_minutes,
    travelTimePaidPct: row.travel_time_paid_pct,
    travelCost:
      row.travel_cost_kind === "per_km" && row.travel_cost_cents_per_km !== null
        ? { kind: "per_km", centsPerKm: row.travel_cost_cents_per_km }
        : row.travel_cost_kind === "actual"
          ? { kind: "actual" }
          : { kind: "none" },
    lodging: row.lodging,
    meals: {
      breakfast: row.meal_breakfast,
      lunch: row.meal_lunch,
      dinner: row.meal_dinner,
    },
    cancellation: row.cancellation ?? "",
    paymentTermDays: row.payment_term_days,
    note: row.note ?? "",
  };
}
