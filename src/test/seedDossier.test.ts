// The check of step 2.1 (BOUWPLAN): the questions in the database are word for word those of KORDIS-DOSSIER.
// The migrations are made from the document by scripts/seed-dossier.mjs; this test reads the document on its
// own and finds every question, answer with its direction, example and example role in the migrations.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const dossier = readFileSync("docs/KORDIS-DOSSIER.md", "utf8");
const checklist = readFileSync("supabase/migrations/0036_checklist_2027_1.sql", "utf8").replace(/''/g, "'");
const roles = readFileSync("supabase/migrations/0037_example_roles.sql", "utf8").replace(/''/g, "'");
const json = (text: string | undefined) => JSON.stringify({ nl: text ?? "" });

function between(start: string, end: string): string {
  const from = dossier.indexOf(start);
  const to = dossier.indexOf(end, from + start.length);
  expect(from).toBeGreaterThan(-1);
  return dossier.slice(from, to);
}

describe("the reference data of the dossier (2.1)", () => {
  it("the migrations are what the document gives", () => {
    expect(() => execFileSync("node", ["scripts/seed-dossier.mjs", "check"], { stdio: "pipe" })).not.toThrow();
  });

  it("every question and every answer with its direction, word for word", () => {
    const part = between("### 3.3 De dertien vragen", "### 3.4");
    const questions = [...part.matchAll(/\*\*Vraag (\d+)\..*\*\*\n(.+)\n/g)];
    expect(questions).toHaveLength(13);
    for (const [, n, question] of questions) expect(checklist, `vraag ${n}`).toContain(`'${json(question?.trim())}'`);
    const answers = [...part.matchAll(/^\| (.+) \| (independent|neutral|employment) \|$/gm)];
    expect(answers).toHaveLength(39);
    for (const [, label, direction] of answers) expect(checklist).toContain(`"label":${json(label)},"direction":"${direction}"`);
  });

  it("the nine viewpoints, the help of question 6 and the seven examples", () => {
    const viewpoints = [...between("### 3.2", "### 3.3").matchAll(/^\| `([a-z_]+)` \| (.+) \| .+ \|$/gm)];
    expect(viewpoints).toHaveLength(9);
    for (const [, key, name] of viewpoints) expect(checklist).toContain(`'${key}', '${json(name)}'`);
    expect(checklist).toContain(json("Een vervanger mogen sturen sluit een dienstbetrekking niet uit. Het is één van de negen gezichtspunten."));
    const examples = [...between("### 3.8", "## 4.").matchAll(/^\| (\d+) \| "(.+)" \|$/gm)];
    expect(examples).toHaveLength(7);
    for (const [, , help] of examples) expect(checklist).toContain(json(help));
  });

  it("the twelve example roles", () => {
    const rows = [...between("### 6.3", "### 6.4").matchAll(/^\| ([A-Z][^|]+?) \| ([^|]+) \|$/gm)].filter(([, name]) => name !== "Voorbeeldrol");
    expect(rows).toHaveLength(12);
    for (const [, name] of rows) expect(roles).toContain(json(name));
    expect(roles.match(/^ {2}\('[a-z_]+', '[a-z0-9_]+'\)[,;]$/gm)).toHaveLength(10);
  });
});
