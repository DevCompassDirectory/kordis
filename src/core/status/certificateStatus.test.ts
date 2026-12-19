import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { EXPIRING_WITHIN_DAYS, certificateStatus, daysUntil } from "./certificateStatus";

const now = new Date("2026-12-19T10:00:00Z");
const held = (validUntil: string | null) => ({ held: true, validUntil });

describe("certificateStatus", () => {
  it("has the same limits as certificate_status() in the database", () => {
    const sql = readFileSync("supabase/migrations/0002_functions.sql", "utf8");
    const body = sql.slice(sql.indexOf("function certificate_status"), sql.indexOf("$$;", sql.indexOf("function certificate_status")));
    expect(body).toContain("when valid_until is null then 'no_expiry'");
    expect(body).toContain("when valid_until < current_date then 'expired'");
    expect(body).toContain(`when valid_until < current_date + interval '${EXPIRING_WITHIN_DAYS} days' then 'expiring'`);
    expect(body).toContain("else 'valid'");
  });

  it("follows the limits day by day", () => {
    expect(certificateStatus(held(null), now)).toBe("no_expiry");
    expect(certificateStatus(held("2026-12-18"), now)).toBe("expired");
    expect(certificateStatus(held("2026-12-19"), now)).toBe("expiring");
    expect(certificateStatus(held("2027-01-17"), now)).toBe("expiring");
    expect(certificateStatus(held("2027-01-18"), now)).toBe("valid");
    expect(certificateStatus({ held: false, validUntil: null }, now)).toBe("missing");
  });

  it("counts one that expires before the first day of the job as missing", () => {
    expect(certificateStatus(held("2027-03-01"), now, "2027-03-02")).toBe("missing");
    expect(certificateStatus(held("2027-03-02"), now, "2027-03-02")).toBe("valid");
  });

  it("counts the days until it expires", () => {
    expect(daysUntil("2027-01-12", now)).toBe(24);
    expect(daysUntil("2026-12-19", now)).toBe(0);
  });
});
