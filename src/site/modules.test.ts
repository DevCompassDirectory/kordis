import { describe, expect, it } from "vitest";
import { i18next } from "~/core/i18n/i18n";
import { functionBodyKey, functionTitleKey, moduleBodyKey, moduleTitleKey, siteModules } from "./modules";

describe("the modules", () => {
  it("are in the order of A02, with one module the next step", () => {
    expect(siteModules.map((module) => module.key)).toEqual(["core", "planning", "hours", "materials", "event", "accreditation", "ticketing", "rental"]);
    expect(siteModules.filter((module) => module.stage === "next")).toHaveLength(1);
    expect(siteModules.find((module) => module.key === "planning")!.stage).toBe("next");
  });

  it("have a text for every name, sentence and function", () => {
    for (const module of siteModules) {
      for (const key of [moduleTitleKey(module.key), moduleBodyKey(module.key)]) expect(i18next.exists(key)).toBe(true);
      for (const name of module.functions) {
        expect(i18next.exists(functionTitleKey(module.key, name))).toBe(true);
        expect(i18next.exists(functionBodyKey(module.key, name))).toBe(module.describedFunctions);
      }
    }
  });

  it("give a page only to a module that is there or the next step", () => {
    for (const module of siteModules) expect(Boolean(module.page)).toBe(module.stage !== "later");
  });
});
