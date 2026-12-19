import { describe, expect, it } from "vitest";
import { i18next } from "./i18n";

const t = (key: string, values?: Record<string, unknown>) => i18next.t(key as never, values as never) as unknown as string;

describe("i18n", () => {
  it("reads a key as the documents write it", () => {
    expect(t("common.save")).toBe("Opslaan");
  });

  it("reads a key that is also the start of another key", () => {
    expect(t("status.step.draft")).toBe("Concept");
    expect(t("status.step.action.draft")).toBe("Verder");
  });

  it("fills in values between single braces", () => {
    expect(t("common.since", { date: "1 mei" })).toBe("sinds 1 mei");
  });

  it("chooses the plural form from count", () => {
    expect(t("status.step.missing", { count: 1 })).toBe("1 vereist certificaat ontbreekt");
    expect(t("status.step.missing", { count: 3 })).toBe("3 vereiste certificaten ontbreken");
  });
});
