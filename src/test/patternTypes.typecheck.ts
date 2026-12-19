// The type checks of step V.2 (COMPONENTS 9.2). `tsc` fails when a line marked with
// the expect-error directive compiles, so this file proves the rules. It is never imported.
import type { AttributionProps, OutcomePillProps, SourceRef, TermsSummaryProps } from "~/core/patterns";
import { emptyTerms } from "~/core/patterns/fixtures.test-data";

export const attribution: AttributionProps = { verb: "locked", by: { name: "Pascal Vermeer" }, at: "2026-08-11T12:22:00Z" };
// @ts-expect-error an Attribution without a person does not compile
export const attributionWithoutPerson: AttributionProps = { verb: "locked", at: "2026-08-11T12:22:00Z" };
// @ts-expect-error and there is no system as a person
export const attributionBySystem: AttributionProps = { verb: "locked", by: "system", at: "2026-08-11T12:22:00Z" };

export const source: SourceRef = { note: "Kader", version: "1", lastCheckedAt: "2026-08-01", url: null };
// @ts-expect-error a SourceNote without a check date does not compile
export const sourceWithoutDate: SourceRef = { note: "Kader", version: "1", url: null };

// @ts-expect-error TermsSummary has no prop for who is looking
export const termsForViewer: TermsSummaryProps = { terms: emptyTerms, viewer: "worker" };

// @ts-expect-error an outcome outside the three does not exist
export const otherOutcome: OutcomePillProps = { outcome: "unknown" };

// A stage on the timeline never has a date (COMPONENTS 7.2).
import type { TimelineProps } from "~/site/blocks/Timeline";
// @ts-expect-error there is no field for a date
export const stageWithDate: TimelineProps["items"][number] = { key: "planning", title: "Planning", body: "", stage: "next", date: "2027-10-01" };
