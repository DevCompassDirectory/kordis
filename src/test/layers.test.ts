import { ESLint } from "eslint";
import { describe, expect, it } from "vitest";

// Proves that eslint.config.js enforces the layers from KORDIS-COMPONENTS 1.3.
const eslint = new ESLint();

async function restrictedImports(filePath: string, from: string): Promise<number> {
  const code = `import x from "${from}";\nexport default x;\n`;
  const [result] = await eslint.lintText(code, { filePath });
  return (result?.messages ?? []).filter((m) => m.ruleId === "no-restricted-imports").length;
}

const refused: Array<[string, string, string]> = [
  ["a parent import", "src/modules/start/pages/X.tsx", "../hooks/useX"],
  ["ui to patterns", "src/core/ui/Button.tsx", "~/core/patterns/OutcomePill"],
  ["ui to data", "src/core/ui/Button.tsx", "~/core/data/client"],
  ["patterns to data", "src/core/patterns/OutcomePill.tsx", "~/core/data/client"],
  ["patterns to a module", "src/core/patterns/OutcomePill.tsx", "~/modules/start"],
  ["core to the site", "src/core/layout/PageShell.tsx", "~/site/pages/HomePage"],
  ["the site to a module", "src/site/pages/HomePage.tsx", "~/modules/start"],
  ["a module deep into another", "src/modules/start/pages/StartPage.tsx", "~/modules/jobs/hooks/useJobs"],
  ["the app deep into a module", "src/app/guards/RequireSession.tsx", "~/modules/start/pages/StartPage"],
];

const allowed: Array<[string, string, string]> = [
  ["a sibling import", "src/core/ui/Button.tsx", "./Spinner"],
  ["ui to the shared texts", "src/core/ui/Button.tsx", "~/core/i18n/useCommon"],
  ["patterns to ui", "src/core/patterns/OutcomePill.tsx", "~/core/ui/Button"],
  ["patterns to status", "src/core/patterns/OutcomePill.tsx", "~/core/status/labels"],
  ["the site to core", "src/site/pages/HomePage.tsx", "~/core/layout/SiteFrame"],
  ["a module to core", "src/modules/start/pages/StartPage.tsx", "~/core/ui/Button"],
  ["a module to itself", "src/modules/start/pages/StartPage.tsx", "~/modules/start/hooks/useStart"],
  ["a module to the index of another", "src/modules/start/pages/StartPage.tsx", "~/modules/jobs"],
  ["the app to the index of a module", "src/app/guards/RequireSession.tsx", "~/modules/start"],
];

describe("import layers", () => {
  it.each(refused)("refuses %s", async (_, filePath, from) => {
    expect(await restrictedImports(filePath, from)).toBe(1);
  });

  it.each(allowed)("allows %s", async (_, filePath, from) => {
    expect(await restrictedImports(filePath, from)).toBe(0);
  });
});
