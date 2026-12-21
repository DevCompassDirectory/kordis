// The same bounds as the database (step 1.1): status-cases.json is read here and by N72 in test.sql.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { addDays, today } from "~/core/i18n/format";
import { certificateStatus } from "./certificateStatus";
import { intakeStatus } from "./intakeStatus";

interface Case { validUntil: number | null; startsOn?: number | null; expected: string }
const cases = JSON.parse(readFileSync("supabase/tests/status-cases.json", "utf8")) as { certificate: Case[]; intake: Case[] };
const now = new Date("2026-12-21T10:00:00Z");
const day = (offset: number | null) => (offset === null ? null : addDays(today(now), offset));

describe("the statuses and status-cases.json", () => {
  it.each(cases.certificate)("certificate %j", (c) => {
    const startsOn = c.startsOn === undefined ? undefined : (day(c.startsOn) ?? undefined);
    expect(certificateStatus({ held: true, validUntil: day(c.validUntil) }, now, startsOn)).toBe(c.expected);
  });

  it.each(cases.intake)("intake %j", (c) => {
    expect(intakeStatus(day(c.validUntil), now)).toBe(c.expected);
  });

  it("covers every status", () => {
    expect(new Set(cases.certificate.map((c) => c.expected))).toEqual(new Set(["valid", "expiring", "expired", "no_expiry", "missing"]));
    expect(new Set(cases.intake.map((c) => c.expected))).toEqual(new Set(["filled", "renew", "expired", "missing"]));
  });
});
