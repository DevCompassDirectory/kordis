// The TEKSTEN documents are the source of every visible text (ARCHITECTUUR 3.2).
//
//   node scripts/texts.mjs check            every key in the locale files exists in a TEKSTEN document,
//                                           with the same text, and every locale file is in resources.ts
//   node scripts/texts.mjs pull <prefix>... copies the keys that start with a prefix from the documents
//                                           into the locale files, for example: pull status common site.stage
//
// A key that starts with `mail.` comes from KORDIS-TEKSTEN-MAILS, where a row has a subject, a text and
// a button. Those go to supabase/functions/_shared/mail/nl.json, for the functions (ARCHITECTUUR 3.23).
// That file also carries the site texts a mail uses, such as site.contact.term, under `shared`.
//
// A key is `namespace.rest`: the first part names the file, the rest is the key inside it (ARCHITECTUUR 3.12).
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The cells of a row in a Markdown table. A | inside a text is written as \| (TEKSTEN-SITE 15).
function tableCells(line) {
  return line
    .trim()
    .replace(/^\||\|$/g, "")
    .split(/(?<!\\)\|/)
    .map((cell) => cell.trim().replace(/\\\|/g, "|"));
}

const root = process.cwd();
const docsDir = join(root, "docs", "claude");
const localesDir = join(root, "src", "core", "i18n", "locales", "nl");
const resourcesFile = join(root, "src", "core", "i18n", "resources.ts");
const mailFile = join(root, "supabase", "functions", "_shared", "mail", "nl.json");
const mailDocument = "KORDIS-TEKSTEN-MAILS.md";
/** The site texts a mail uses: copied into the mail file, so a text stays in one place. */
const mailShared = ["site.contact.term", "common.role.planner", "common.role.project_lead", "common.role.employee",
  "common.country.be", "common.country.de", "common.country.fr", "common.country.at", "common.country.ch", "common.country.gb"];

const KEY = /^`([a-zA-Z][\w]*(?:\.[\w]+)+)`$/;

/** Reads every key and its text from the TEKSTEN documents, in document order. */
function readDocuments() {
  const texts = new Map();
  const errors = [];
  const files = readdirSync(docsDir)
    .filter((f) => /^KORDIS-TEKSTEN-.*\.md$/.test(f))
    .sort();
  for (const file of files) {
    const lines = readFileSync(join(docsDir, file), "utf8").split("\n");
    lines.forEach((line, index) => {
      if (!line.startsWith("|")) return;
      const cells = tableCells(line);
      // The key is in the first or the second column, the text in the column after it.
      for (const at of [0, 1]) {
        const match = KEY.exec(cells[at] ?? "");
        if (!match) continue;
        const key = match[1];
        const text = cells[at + 1] ?? "";
        const where = `${file}:${index + 1}`;
        if (texts.has(key) && texts.get(key).text !== text) {
          errors.push(`${key} has two texts: ${texts.get(key).where} and ${where}`);
        }
        if (!texts.has(key)) texts.set(key, { text, where });
        break;
      }
    });
  }
  return { texts, errors };
}

/** The rows of the mail document: subject, text and button. `geen` or empty is no button. */
function readMails() {
  const mails = new Map();
  const lines = readFileSync(join(docsDir, mailDocument), "utf8").split("\n");
  lines.forEach((line, index) => {
    if (!line.startsWith("|")) return;
    const cells = tableCells(line);
    const match = KEY.exec(cells[0] ?? "");
    if (!match || !match[1].startsWith("mail.")) return;
    // A table with two columns, such as the footer, has only a text.
    const [subject = "", body = "", button = ""] = cells.length === 2 ? ["", cells[1], ""] : cells.slice(1);
    const entry = { subject, body, button: button === "geen" ? "" : button };
    mails.set(match[1], { ...entry, where: `${mailDocument}:${index + 1}` });
  });
  return mails;
}

function readMailFile() {
  return existsSync(mailFile) ? JSON.parse(readFileSync(mailFile, "utf8")) : null;
}

function checkMails(texts, errors) {
  const file = readMailFile();
  if (!file) return 0;
  const mails = readMails();
  for (const [key, entry] of Object.entries(file.mails ?? {})) {
    const doc = mails.get(`mail.${key}`);
    if (!doc) errors.push(`mail.${key} is in _shared/mail/nl.json but not in ${mailDocument}`);
    else if (doc.subject !== entry.subject || doc.body !== entry.body || doc.button !== entry.button) {
      errors.push(`mail.${key} differs from ${doc.where}`);
    }
  }
  for (const [key, text] of Object.entries(file.shared ?? {})) {
    const doc = texts.get(key);
    if (!doc) errors.push(`${key} is shared in _shared/mail/nl.json but in no TEKSTEN document`);
    else if (doc.text !== text) errors.push(`${key} in _shared/mail/nl.json differs from ${doc.where}`);
  }
  return Object.keys(file.mails ?? {}).length;
}

function pullMails(prefixes) {
  const mails = readMails();
  const { texts } = readDocuments();
  const file = readMailFile() ?? { mails: {}, shared: {} };
  let added = 0;
  for (const [full, { subject, body, button }] of mails) {
    if (!prefixes.some((p) => full === p || full.startsWith(`${p}.`))) continue;
    const key = full.slice("mail.".length);
    const entry = { subject, body, button };
    if (JSON.stringify(file.mails[key]) !== JSON.stringify(entry)) added += 1;
    file.mails[key] = entry;
  }
  for (const key of mailShared) file.shared[key] = texts.get(key)?.text ?? "";
  writeFileSync(mailFile, `${JSON.stringify(file, null, 2)}\n`);
  return added;
}

function readLocales() {
  if (!existsSync(localesDir)) return new Map();
  const locales = new Map();
  for (const file of readdirSync(localesDir)
    .filter((f) => f.endsWith(".json"))
    .sort()) {
    locales.set(file.replace(/\.json$/, ""), JSON.parse(readFileSync(join(localesDir, file), "utf8")));
  }
  return locales;
}

function check() {
  const { texts, errors } = readDocuments();
  const locales = readLocales();
  const resources = existsSync(resourcesFile) ? readFileSync(resourcesFile, "utf8") : "";

  for (const [ns, entries] of locales) {
    if (!resources.includes(`./locales/nl/${ns}.json`)) {
      errors.push(`locales/nl/${ns}.json is not imported in resources.ts`);
    }
    for (const [key, text] of Object.entries(entries)) {
      const full = `${ns}.${key}`;
      const doc = texts.get(full);
      if (!doc) errors.push(`${full} is in locales/nl/${ns}.json but in no TEKSTEN document`);
      else if (doc.text !== text) errors.push(`${full} differs from ${doc.where}`);
    }
  }

  const mailCount = checkMails(texts, errors);

  if (errors.length > 0) {
    console.error(errors.join("\n"));
    console.error(`\n${errors.length} problem(s) with the texts.`);
    process.exit(1);
  }
  const count = [...locales.values()].reduce((n, entries) => n + Object.keys(entries).length, 0);
  console.log(`Texts: ${count} keys in ${locales.size} namespaces and ${mailCount} mail texts match the TEKSTEN documents.`);
}

function pull(prefixes) {
  if (prefixes.length === 0) {
    console.error("Give one or more prefixes, for example: pull status common site.stage");
    process.exit(1);
  }
  const mailPrefixes = prefixes.filter((p) => p === "mail" || p.startsWith("mail."));
  const sitePrefixes = prefixes.filter((p) => !mailPrefixes.includes(p));
  if (mailPrefixes.length > 0) {
    const added = pullMails(mailPrefixes);
    console.log(`Pulled ${added} mail text(s) for ${mailPrefixes.join(", ")}.`);
  }
  if (sitePrefixes.length === 0) return;
  prefixes = sitePrefixes;
  const { texts } = readDocuments();
  const locales = readLocales();
  let added = 0;
  for (const [full, { text }] of texts) {
    if (!prefixes.some((p) => full === p || full.startsWith(`${p}.`))) continue;
    const dot = full.indexOf(".");
    const ns = full.slice(0, dot);
    const key = full.slice(dot + 1);
    const entries = locales.get(ns) ?? {};
    if (entries[key] !== text) added += 1;
    entries[key] = text;
    locales.set(ns, entries);
  }
  for (const [ns, entries] of locales) {
    writeFileSync(join(localesDir, `${ns}.json`), `${JSON.stringify(entries, null, 2)}\n`);
  }
  console.log(`Pulled ${added} key(s) for ${prefixes.join(", ")}.`);
}

const [command, ...args] = process.argv.slice(2);
if (command === "check") check();
else if (command === "pull") pull(args);
else {
  console.error("Use: node scripts/texts.mjs check | pull <prefix>...");
  process.exit(1);
}
