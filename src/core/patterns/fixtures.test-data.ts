// Shared values for the pattern tests. Names are made up.
import type {
  SourceRef,
  TermsValues,
  ViewpointDirection,
} from "~/core/patterns/types";

export const source: SourceRef = {
  note: "Afwegingskader Beoordeling arbeidsrelaties",
  version: "2026.1",
  lastCheckedAt: "2026-08-01",
  url: null,
};

export const viewpointNames = [
  "Werktijden",
  "Materiaal",
  "Inbedding",
  "Vervanging",
  "Ondernemersrisico",
  "Duur",
  "Meer opdrachtgevers",
  "Gezag",
  "Beloning",
] as const;

export function viewpoints(
  employment: number,
  neutral = 0,
): ViewpointDirection[] {
  return viewpointNames.map((name, index) => ({
    key: `v${index}`,
    name,
    direction:
      index < employment
        ? "employment"
        : index < employment + neutral
          ? "neutral"
          : "independent",
  }));
}

export const emptyTerms: TermsValues = {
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
