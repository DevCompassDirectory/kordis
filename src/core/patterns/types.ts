// The shapes the patterns share (KORDIS-COMPONENTS 4). They come from the cards and the functions,
// never from the tables themselves.

/** A person or a company, as profile_cards and org_cards give it (COMPONENTS 4.3). */
export interface PartyRef {
  name: string;
  avatarUrl?: string | null;
  orgName?: string;
  city?: string;
}

/** Where a rule or a question comes from. Note, version and check date are required (COMPONENTS 4.2). */
export interface SourceRef {
  note: string;
  version: string;
  /** A day, such as 2026-08-01. */
  lastCheckedAt: string;
  url: string | null;
}

/** Which way one viewpoint points, by name (COMPONENTS 4.1). */
export interface ViewpointDirection {
  key: string;
  name: string;
  direction: "independent" | "employment" | "neutral";
}

/** A draft has no name yet. A locked dossier always names who locked it. */
export type Assessment =
  { state: "draft" } | { state: "locked"; by: PartyRef; at: string };

export type RateUnit = "hour" | "day" | "fixed";

export type Surcharge =
  | { kind: "none" }
  | { kind: "percent"; pct: number }
  | { kind: "amount"; cents: number; unit: "hour" | "day" };

/** The values of one set of terms (COMPONENTS 4.5). Amounts in cents, without VAT. */
export interface TermsValues {
  rateCents: number | null;
  rateUnit: RateUnit;
  hoursPerDay: number | null;
  surcharges: Record<"night" | "weekend" | "holiday", Surcharge>;
  travelTimeOwnMinutes: number | null;
  travelTimePaidPct: number | null;
  travelCost:
    | { kind: "none" }
    | { kind: "per_km"; centsPerKm: number }
    | { kind: "actual" };
  lodging: "none" | "hotel" | "holiday_home" | "other";
  meals: { breakfast: boolean; lunch: boolean; dinner: boolean };
  cancellation: string;
  paymentTermDays: number | null;
  note: string;
}

/** The legal limit for the presumption of employment on the first day (COMPONENTS 4.7). Without an amount in the database, threshold is null. */
export interface PresumptionInput {
  threshold: { cents: number; source: SourceRef } | null;
  /** A day, such as 2026-08-01. */
  startsOn: string;
}
