// The source of an article as fields and back (T5, ARCHITECTUUR 3.49). Fields the form does not show
// (author, example, related) stay as they were.
import { stringify } from "yaml";
import { readHead } from "~shared/contentHead.ts";
import type { PostFolder } from "~/core/auth/admin";

export interface PostSourceInput {
  name: string;
  url: string;
  consultedAt: string;
}

export interface PostFields {
  title: string;
  description: string;
  category: string;
  date: string;
  aboutRules: boolean;
  learn: string;
  version: string;
  lastCheckedAt: string;
  draft: boolean;
  sources: PostSourceInput[];
  body: string;
  /** The head as it was, for the fields the form leaves alone. */
  rest: Record<string, unknown>;
}

const shown = ["title", "description", "category", "date", "aboutRules", "learn", "version", "lastCheckedAt", "draft", "sources"];
const HEAD = /^---\r?\n[\s\S]*?\r?\n---\r?\n?/;
const str = (value: unknown) => (typeof value === "string" ? value : value instanceof Date ? value.toISOString().slice(0, 10) : value == null ? "" : String(value));

export function emptyFields(today: string): PostFields {
  return { title: "", description: "", category: "tips", date: today, aboutRules: false, learn: "", version: "1.0", lastCheckedAt: today, draft: true, sources: [], body: "", rest: {} };
}

export function toFields(source: string): PostFields {
  const head = readHead(source) ?? {};
  const rest = Object.fromEntries(Object.entries(head).filter(([key]) => !shown.includes(key)));
  const sources = Array.isArray(head.sources)
    ? head.sources.map((s: Record<string, unknown>) => ({ name: str(s?.name), url: str(s?.url), consultedAt: str(s?.consultedAt) }))
    : [];
  return {
    title: str(head.title),
    description: str(head.description),
    category: str(head.category) || "tips",
    date: str(head.date),
    aboutRules: head.aboutRules === true,
    learn: str(head.learn),
    version: str(head.version),
    lastCheckedAt: str(head.lastCheckedAt),
    draft: head.draft === true,
    sources,
    body: source.replace(HEAD, "").replace(/^\n/, ""),
    rest,
  };
}

export function toSource(folder: PostFolder, fields: PostFields): string {
  const head: Record<string, unknown> = { title: fields.title, description: fields.description };
  if (folder === "blog") {
    head.date = fields.date;
    head.category = fields.category;
    if (fields.aboutRules) head.aboutRules = true;
    if (fields.learn) head.learn = fields.learn;
  } else {
    head.version = fields.version;
    head.lastCheckedAt = fields.lastCheckedAt;
  }
  Object.assign(head, fields.rest);
  if (fields.sources.length > 0) head.sources = fields.sources;
  if (fields.draft) head.draft = true;
  return `---\n${stringify(head, { lineWidth: 0 })}---\n\n${fields.body.trim()}\n`;
}

/** The address follows from the title: small letters, digits and dashes (T05 3). */
export function slugFrom(title: string): string {
  return title
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/, "");
}
