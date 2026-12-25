// The reference data of the dossier comes from KORDIS-DOSSIER, word for word (BOUWPLAN 2.1, ARCHITECTUUR 3.61).
//
//   node scripts/seed-dossier.mjs write   writes the four migrations from the document and docs/sjablonen
//   node scripts/seed-dossier.mjs check   fails when a migration differs from what the document gives
//
// From DOSSIER: the nine viewpoints (3.2), the thirteen questions with their three answers and directions
// (3.3), the examples for the events sector (3.8) and the twelve example roles (6.3). The names of the kinds
// of certificate come from migration 0029. Nothing here is typed over: a change goes into DOSSIER first.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const dossierFile = join(root, "docs", "KORDIS-DOSSIER.md");
const certificatesFile = join(root, "supabase", "migrations", "0029_certificate_types.sql");
export const checklistFile = join(root, "supabase", "migrations", "0036_checklist_2027_1.sql");
export const rolesFile = join(root, "supabase", "migrations", "0037_example_roles.sql");
export const templatesFile = join(root, "supabase", "migrations", "0049_agreement_templates.sql");
export const confirmation2File = join(root, "supabase", "migrations", "0082_confirmation_terms.sql");
const templatesDir = join(root, "docs", "sjablonen");

// The two documents (DOSSIER 10.1) and the viewpoint of each clause (DOSSIER 10.7). The keys are code.
// A version is never changed: 2027.1 of the opdrachtbevestiging is kept in docs/sjablonen/2027.1, and the
// file in docs/sjablonen is the newest version (ARCHITECTUUR 3.106).
const templates = [
  { key: "standing_agreement", file: "vaste-afspraak.md", name: "Vaste afspraak" },
  { key: "assignment_confirmation", file: "2027.1/opdrachtbevestiging.md", name: "Opdrachtbevestiging" },
];
const confirmation2 = { key: "assignment_confirmation", file: "opdrachtbevestiging.md", name: "Opdrachtbevestiging", version: "2027.1.1" };
const clauseViewpoints = {
  result: "nature_duration",
  instructions: "work_and_hours",
  distinct_work: "embedding",
  replacement: "personal_performance",
  negotiated: "agreement_formation",
  own_invoice: "pay_method",
  rate_build_up: "pay_level",
  risk: "commercial_risk",
  entrepreneur: "entrepreneurship",
};

// The version and its source (DOSSIER 2): the main source of the checklist, last checked on 10-12-2026.
const version = {
  version: "2027.1",
  name: "Checklist arbeidsrelatie 2027.1",
  sourceNote: "Belastingdienst, Toelichting Beoordeling arbeidsrelaties, beslis- en afwegingskader, uitgave april 2026",
  sourceUrl: "https://download.belastingdienst.nl/belastingdienst/docs/afwegingskader_dienstbetrekking_lh6301z2pl.pdf",
  lastCheckedAt: "2026-12-10",
};

// Which fact Kordis shows next to a question (DOSSIER 3.5, DATABASE 6.2).
const facts = { 7: "terms_origin", 8: "rate_unit", 9: "rate", 12: "intake", 13: "intake_and_inquiries" };
// The three questions about the agreement are always open when completing (DOSSIER 3.4).
const reviewAtCompletion = new Set([7, 8, 9]);
// The values of the answers: a, b and c in the order of DOSSIER. A value never shows the direction.
const values = ["a", "b", "c"];
const directions = new Set(["independent", "neutral", "employment"]);

// The keys of the example roles. Keys are code; the names come from DOSSIER.
const roleKeys = {
  "Site crew": "site_crew",
  Stagehand: "stagehand",
  Tentenbouwer: "tent_builder",
  Podiumbouwer: "stage_builder",
  Rigger: "rigger",
  Heftruckchauffeur: "forklift_driver",
  Verreikerchauffeur: "telehandler_driver",
  Hoogwerkerbediener: "aerial_platform_operator",
  Lichttechnicus: "lighting_technician",
  Geluidstechnicus: "sound_technician",
  Stroomtechnicus: "power_technician",
  Ploegleider: "crew_lead",
};

function fail(message) {
  throw new Error(`seed-dossier: ${message}`);
}

function cells(line) {
  return line.trim().replace(/^\||\|$/g, "").split("|").map((cell) => cell.trim());
}

/** The lines of one section, from its heading up to the next heading of the same or a higher level. */
function section(lines, heading) {
  const start = lines.findIndex((line) => line.startsWith(heading));
  if (start < 0) fail(`no section ${heading}`);
  const level = heading.match(/^#+/)[0].length;
  const end = lines.findIndex((line, index) => index > start && /^#+ /.test(line) && line.match(/^#+/)[0].length <= level);
  return lines.slice(start + 1, end < 0 ? undefined : end);
}

/** The rows of the first table in some lines, without the head and the line under it. */
function rows(lines) {
  const table = [];
  let inTable = false;
  for (const line of lines) {
    if (line.startsWith("|")) {
      inTable = true;
      table.push(cells(line));
    } else if (inTable) break;
  }
  return table.slice(2);
}

const unquote = (text) => text.replace(/^"|"$/g, "");

export function readDossier(text = readFileSync(dossierFile, "utf8")) {
  const lines = text.split("\n");

  const viewpoints = rows(section(lines, "### 3.2 ")).map(([key, name, questions]) => ({
    key: key.replace(/`/g, ""),
    name,
    questions: questions.split(/ en |, /).map(Number),
  }));
  if (viewpoints.length !== 9) fail(`${viewpoints.length} viewpoints, not nine`);
  const viewpointOf = (n) => viewpoints.find((v) => v.questions.includes(n)) ?? fail(`question ${n} has no viewpoint`);

  const block = section(lines, "### 3.3 ");
  const questions = [];
  for (let i = 0; i < block.length; i++) {
    const head = block[i].match(/^\*\*Vraag (\d+)\. .*\*\*$/);
    if (!head) continue;
    const n = Number(head[1]);
    const rest = block.slice(i + 1);
    const next = rest.findIndex((line) => /^\*\*Vraag \d+\./.test(line));
    const own = next < 0 ? rest : rest.slice(0, next);
    const question = own[0].trim();
    const options = rows(own).map(([label, direction], index) => {
      if (!directions.has(direction)) fail(`question ${n}: direction ${direction}`);
      return { value: values[index], label, direction };
    });
    if (options.length !== 3) fail(`question ${n} has ${options.length} answers`);
    if (new Set(options.map((o) => o.direction)).size !== 3) fail(`question ${n} does not have all three directions`);
    const help = own.map((line) => line.match(/^Hulptekst bij deze vraag: "(.*)"$/)?.[1]).find(Boolean) ?? null;
    const viewpoint = viewpointOf(n);
    questions.push({
      n,
      viewpointKey: viewpoint.key,
      viewpointName: viewpoint.name,
      question,
      help,
      options,
      scope: n <= 11 ? "role" : "person",
      reviewAtCompletion: reviewAtCompletion.has(n),
      showsFact: facts[n] ?? null,
    });
  }
  if (questions.length !== 13 || questions.some((q, index) => q.n !== index + 1)) fail("not the thirteen questions in order");

  const hints = rows(section(lines, "### 3.8 ")).map(([n, help]) => ({ n: Number(n), help: unquote(help) }));
  if (hints.length !== 7) fail(`${hints.length} examples, not seven`);

  const certificateNames = [...readFileSync(certificatesFile, "utf8").matchAll(/\('([a-z0-9_]+)',\s*'\{"nl": "([^"]+)"\}'/g)].map(([, key, name]) => ({ key, name }));
  const certificateKey = (name) =>
    (certificateNames.find((c) => c.name === name) ?? certificateNames.find((c) => c.name.startsWith(`${name} `)))?.key ?? fail(`no kind of certificate ${name}`);
  const roles = rows(section(lines, "### 6.3 ")).map(([name, required], index) => ({
    key: roleKeys[name] ?? fail(`no key for the example role ${name}`),
    name,
    sortOrder: (index + 1) * 10,
    certificates: required === "geen" ? [] : required.split(", ").map(certificateKey),
  }));
  if (roles.length !== 12) fail(`${roles.length} example roles, not twelve`);

  return { viewpoints, questions, hints, roles };
}

const sql = (text) => (text === null ? "null" : `'${text.replace(/'/g, "''")}'`);
const nl = (text) => sql(JSON.stringify({ nl: text }));

export function checklistSql({ questions, hints }) {
  const out = [
    "-- 2.1 Checklist 2027.1 (DOSSIER 3, ARCHITECTUUR 3.61). Made by scripts/seed-dossier.mjs from KORDIS-DOSSIER:",
    "-- change the document and run `node scripts/seed-dossier.mjs write`, never this file. A version is never changed",
    "-- afterwards: a new version is a new row (DOSSIER 11.2). It holds, but is not published yet: the questions still go",
    "-- beside the pdf of the Belastingdienst (DOSSIER 11.4).",
    "",
    "insert into checklist_versions (version, name, is_current, source_url, source_note, last_checked_at)",
    `values (${sql(version.version)}, ${nl(version.name)}, true, ${sql(version.sourceUrl)}, ${sql(version.sourceNote)}, ${sql(version.lastCheckedAt)});`,
    "",
    "insert into checklist_questions (checklist_version_id, sort_order, viewpoint_key, viewpoint_name, question, help, options, scope,",
    "                                 review_at_completion, shows_fact, allows_note)",
    `select v.id, q.sort_order, q.viewpoint_key, q.viewpoint_name::jsonb, q.question::jsonb, q.help::jsonb, q.options::jsonb, q.scope,`,
    "       q.review_at_completion, q.shows_fact, true",
    `  from checklist_versions v, (values`,
  ];
  questions.forEach((q, index) => {
    const options = JSON.stringify(q.options.map((o) => ({ value: o.value, label: { nl: o.label }, direction: o.direction })));
    out.push(
      `    (${q.n}, ${sql(q.viewpointKey)}, ${nl(q.viewpointName)}, ${nl(q.question)}, ${q.help === null ? "null" : nl(q.help)},`,
      `     ${sql(options)},`,
      `     ${sql(q.scope)}, ${q.reviewAtCompletion}, ${sql(q.showsFact)})${index === questions.length - 1 ? "" : ","}`,
    );
  });
  out.push(
    "  ) as q (sort_order, viewpoint_key, viewpoint_name, question, help, options, scope, review_at_completion, shows_fact)",
    ` where v.version = ${sql(version.version)};`,
    "",
    "-- The examples in the help text for the events sector (DOSSIER 3.8).",
    "insert into checklist_question_hints (question_id, sector_key, sort_order, help)",
    "select q.id, 'events', h.sort_order, h.help::jsonb",
    "  from checklist_questions q join checklist_versions v on v.id = q.checklist_version_id, (values",
  );
  const perQuestion = {};
  hints.forEach((h, index) => {
    perQuestion[h.n] = (perQuestion[h.n] ?? 0) + 1;
    out.push(`    (${h.n}, ${perQuestion[h.n]}, ${nl(h.help)})${index === hints.length - 1 ? "" : ","}`);
  });
  out.push("  ) as h (question, sort_order, help)", ` where v.version = ${sql(version.version)} and q.sort_order = h.question;`, "");
  return out.join("\n");
}

export function rolesSql({ roles }) {
  const out = [
    "-- 2.1 The example roles for the events sector (DOSSIER 6.3, ARCHITECTUUR 3.61). Made by scripts/seed-dossier.mjs",
    "-- from KORDIS-DOSSIER: change the document and run `node scripts/seed-dossier.mjs write`, never this file. They are",
    "-- examples, not rules: a company takes one over and makes it its own role.",
    "",
    "insert into example_roles (key, sector_key, name, sort_order) values",
    ...roles.map((r, index) => `  (${sql(r.key)}, 'events', ${nl(r.name)}, ${r.sortOrder})${index === roles.length - 1 ? ";" : ","}`),
    "",
    "insert into example_role_certificates (example_key, type_key) values",
  ];
  const pairs = roles.flatMap((r) => r.certificates.map((c) => [r.key, c]));
  out.push(...pairs.map(([role, type], index) => `  (${sql(role)}, ${sql(type)})${index === pairs.length - 1 ? ";" : ","}`), "");
  return out.join("\n");
}

/** The nine clauses of DOSSIER 10.7, word for word, each with its viewpoint. */
export function readClauses(text = readFileSync(dossierFile, "utf8")) {
  const lines = section(text.split("\n"), "### 10.7 De voorwaardelijke clausules");
  const found = rows(lines).map(([key, , quoted]) => {
    const clean = key.replace(/`/g, "");
    if (!clauseViewpoints[clean]) fail(`clause ${clean} in 10.7 has no viewpoint`);
    return { key: clean, viewpoint_key: clauseViewpoints[clean], text: { nl: unquote(quoted) } };
  });
  if (found.length !== 9) fail(`10.7 holds ${found.length} clauses, not 9`);
  return found;
}

export function templatesSql(clauses) {
  const out = [
    `-- 2.10 The two templates of version ${version.version} (DOSSIER 10, ARCHITECTUUR 3.71). Made by scripts/seed-dossier.mjs`,
    "-- from docs/sjablonen and the clauses of KORDIS-DOSSIER 10.7: change those and run",
    "-- `node scripts/seed-dossier.mjs write`, never this file. The texts are a concept: the jurist reads them first.",
    "-- A version is never changed afterwards: a new version is a new row.",
    "",
  ];
  for (const template of templates) {
    const body = readFileSync(join(templatesDir, template.file), "utf8").replace(/^<!--[\s\S]*?-->\n+/, "");
    const own = template.key === "assignment_confirmation" ? clauses : [];
    out.push(
      "insert into agreement_templates (key, version, name, body_md, clauses, is_current, source_note)",
      `values (${sql(template.key)}, ${sql(version.version)}, ${nl(template.name)}, ${sql(body)},`,
      `        ${sql(JSON.stringify(own))}, true, ${sql("Concept, KORDIS-DOSSIER 10")});`,
      "",
    );
  }
  return out.join("\n");
}

/** 2027.1.1 of the opdrachtbevestiging: section 4 also says what the standing agreement holds. */
export function confirmation2Sql(clauses) {
  const t = confirmation2;
  const body = readFileSync(join(templatesDir, t.file), "utf8").replace(/^<!--[\s\S]*?-->\n+/, "");
  return [
    `-- Version ${t.version} of the opdrachtbevestiging (ARCHITECTUUR 3.106). Made by scripts/seed-dossier.mjs from`,
    "-- docs/sjablonen/opdrachtbevestiging.md: change that and run `node scripts/seed-dossier.mjs write`, never this file.",
    "-- Version 2027.1 stays as it is: a document made with it keeps its own text.",
    "",
    `update agreement_templates set is_current = false where key = ${sql(t.key)} and is_current;`,
    "",
    "insert into agreement_templates (key, version, name, body_md, clauses, is_current, source_note)",
    `values (${sql(t.key)}, ${sql(t.version)}, ${nl(t.name)}, ${sql(body)},`,
    `        ${sql(JSON.stringify(clauses))}, true, ${sql("Concept, KORDIS-DOSSIER 10")});`,
    "",
  ].join("\n");
}

const isMain = process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href;
if (isMain) {
  const mode = process.argv[2];
  const data = readDossier();
  const wanted = [
    [checklistFile, checklistSql(data)],
    [rolesFile, rolesSql(data)],
    [templatesFile, templatesSql(readClauses())],
    [confirmation2File, confirmation2Sql(readClauses())],
  ];
  if (mode === "write") {
    for (const [file, content] of wanted) writeFileSync(file, content);
    console.log(`seed-dossier: ${data.questions.length} questions, ${data.hints.length} examples and ${data.roles.length} example roles written, and the two templates with nine clauses.`);
  } else if (mode === "check") {
    const differ = wanted.filter(([file, content]) => {
      try {
        return readFileSync(file, "utf8") !== content;
      } catch {
        return true;
      }
    });
    if (differ.length) {
      console.error(`seed-dossier: differs from KORDIS-DOSSIER: ${differ.map(([file]) => file.replace(`${root}/`, "")).join(", ")}`);
      process.exit(1);
    }
    console.log(`seed-dossier: ${data.questions.length} questions, ${data.hints.length} examples and ${data.roles.length} example roles and the templates match KORDIS-DOSSIER.`);
  } else {
    console.error("Use: node scripts/seed-dossier.mjs write | check");
    process.exit(2);
  }
}
