import { Marked } from "marked";
import { parse as parseYaml } from "yaml";
import { schemas } from "./schema";
import type { CompiledContent, ContentKind, ContentPart, TocEntry } from "./types";

// Turns a Markdown file into its head as data, its HTML and its reading time. Runs only while
// building, from the Vite plugin in scripts/contentPlugin.ts (ARCHITECTUUR 3.26).

/** The folder says the kind: content/uitleg, content/blog or content/juridisch. Uitleg and blog are both Backstage (ARCHITECTUUR 3.28). */
const folders: Record<string, ContentKind> = {
  uitleg: "learn",
  blog: "post",
  juridisch: "legal",
};

const WORDS_PER_MINUTE = 200;

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** The anchor of a subheading: lower case, without accents, words joined by a hyphen. */
export function anchorOf(text: string): string {
  return text
    .toLocaleLowerCase("nl")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/<[^>]*>/g, "")
    .replace(/&[a-z]+;/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** The anchors that the page itself uses for the two blocks and the sources. */
export const reservedAnchors = [
  "in-het-kort",
  "wat-niet-vaststaat",
  "zo-werkt-dit-in-kordis",
  "bronnen",
  "verwante-artikelen",
  // The anchor of the content, for the link Naar de inhoud (site/frame/SiteFrame.tsx).
  "inhoud",
];

const marked = new Marked({
  gfm: true,
  renderer: {
    // HTML written in the Markdown itself is shown as text, never run.
    html: ({ text }) => escapeHtml(text),
    heading({ tokens, depth }) {
      if (depth === 1) throw new Error("een kop van niveau 1 hoort in de kop van het bestand, als title");
      const inner = this.parser.parseInline(tokens);
      const id = anchorOf(inner);
      // An anchor the page itself uses may not be the anchor of a heading, at any level (V.18).
      if (depth > 2 && reservedAnchors.includes(id)) throw new Error(`de kop ${inner} heeft een anker dat de pagina zelf gebruikt`);
      return `<h${depth} id="${id}">${inner}</h${depth}>\n`;
    },
    link({ href, title, tokens }) {
      const inner = this.parser.parseInline(tokens);
      const external = /^https?:\/\//.test(href);
      const titleAttr = title ? ` title="${escapeHtml(title)}"` : "";
      return `<a href="${escapeHtml(href)}"${titleAttr}${external ? ' target="_blank" rel="noreferrer"' : ""}>${inner}</a>`;
    },
  },
});

function render(markdown: string): string {
  const html = marked.parse(markdown, { async: false });
  // A table scrolls sideways on a phone (A17 8).
  return html.replace(/<table>/g, '<div data-table-scroll=""><table>').replace(/<\/table>/g, "</table></div>");
}

/** Splits the body on the two separate blocks: `::: open` and `::: kordis`, closed by `:::`. */
function splitParts(body: string): ContentPart[] {
  const parts: ContentPart[] = [];
  let kind: ContentPart["kind"] = "text";
  let lines: string[] = [];
  const flush = () => {
    const markdown = lines.join("\n").trim();
    if (markdown) parts.push({ kind, html: render(markdown) });
    lines = [];
  };
  for (const line of body.split("\n")) {
    const fence = /^:::\s*(\w+)?\s*$/.exec(line);
    if (!fence) {
      lines.push(line);
      continue;
    }
    const name = fence[1];
    if (name) {
      if (kind !== "text") throw new Error(`een blok ::: ${name} staat in een ander blok`);
      if (name !== "open" && name !== "kordis") throw new Error(`onbekend blok ::: ${name}`);
      flush();
      kind = name;
    } else {
      if (kind === "text") throw new Error("een ::: sluit een blok dat niet open is");
      flush();
      kind = "text";
    }
  }
  if (kind !== "text") throw new Error(`het blok ::: ${kind} is niet gesloten`);
  flush();
  return parts;
}

/** Op deze pagina: the subheadings of level 2 in their order, and where the two blocks stand. */
function tableOfContents(parts: ContentPart[]): TocEntry[] {
  const entries: TocEntry[] = [];
  const seen = new Set<string>(reservedAnchors);
  for (const part of parts) {
    if (part.kind !== "text") {
      entries.push({ kind: part.kind });
      continue;
    }
    for (const match of part.html.matchAll(/<h2 id="([^"]*)">([\s\S]*?)<\/h2>/g)) {
      const id = match[1]!;
      if (!id || seen.has(id)) throw new Error(`de kop ${match[2]} heeft hetzelfde anker als een andere kop`);
      seen.add(id);
      entries.push({
        kind: "heading",
        id,
        text: match[2]!.replace(/<[^>]*>/g, ""),
      });
    }
  }
  return entries;
}

function readingMinutes(body: string): number {
  const words = body
    .replace(/[#>*_`|:-]/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}

/** The kind and slug from the path, such as content/uitleg/gezichtspunten.md. */
export function kindOf(file: string): { kind: ContentKind; slug: string } {
  const match = /([^/\\]+)[/\\]([^/\\]+)\.md$/.exec(file);
  const kind = match && folders[match[1]!];
  if (!match || !kind) throw new Error("staat niet in een map uitleg, blog of juridisch");
  return { kind, slug: match[2]! };
}

/** The details of the company from content/juridisch/gegevens.yaml (ARCHITECTUUR 3.30). */
export type CompanyDetails = Record<string, string>;

/** Reads gegevens.yaml, and adds {{adres}}: street, postcode and place, and country. */
export function parseDetails(yamlSource: string): CompanyDetails {
  const parsed = (parseYaml(yamlSource) ?? {}) as Record<string, unknown>;
  const details = Object.fromEntries(Object.entries(parsed).map(([key, value]) => [key, String(value)]));
  const { straat, postcode, plaats, land } = details;
  if (straat && postcode && plaats && land) details.adres = `${straat}, ${postcode} ${plaats}, ${land}`;
  return details;
}

/** Fills in {{naam}} and the other details. An unknown name stops the build. */
export function fillDetails(text: string, details: CompanyDetails): string {
  return text.replace(/\{\{\s*(\w+)\s*\}\}/g, (_all, name: string) => {
    const value = details[name];
    if (value === undefined) throw new Error(`{{${name}}} staat niet in content/juridisch/gegevens.yaml`);
    return value;
  });
}

/**
 * The text of a legal file as it is shown: the head and the body with the details filled in, with
 * the version and the date left out. Its fingerprint must change with every new version (B1 8).
 */
export function legalText(source: string, details: CompanyDetails): string {
  const filled = fillDetails(source, details);
  return filled
    .replace(/^(version|effectiveFrom):.*$/gm, "")
    .replace(/\r\n/g, "\n")
    .trim();
}

export function compileContent(source: string, file: string, details: CompanyDetails = {}): CompiledContent {
  try {
    const { kind, slug } = kindOf(file);
    if (kind === "legal") source = fillDetails(source, details);
    const head = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(source);
    if (!head) throw new Error("de kop tussen --- ontbreekt");
    const result = schemas[kind].safeParse(parseYaml(head[1]!) ?? {});
    if (!result.success) {
      const fields = result.error.issues.map((issue) => {
        const missing = issue.code === "invalid_type" && issue.input === undefined;
        return `${issue.path.join(".") || "kop"}: ${missing ? "ontbreekt" : issue.message}`;
      });
      throw new Error(`de kop klopt niet. ${fields.join("; ")}`);
    }
    const body = source.slice(head[0].length);
    const parts = splitParts(body);
    return {
      kind,
      slug,
      meta: result.data,
      parts,
      toc: tableOfContents(parts),
      readingMinutes: readingMinutes(body),
    } as CompiledContent;
  } catch (error) {
    throw new Error(`${file}: ${(error as Error).message}`, { cause: error });
  }
}

/**
 * A concept (draft: true in the head) is not built in advance and stands nowhere on the site, not even in
 * the bundle (ARCHITECTUUR 3.33). The head is read as YAML, as compileContent reads it, so both agree.
 */
export function isDraft(source: string): boolean {
  const head = /^---\r?\n([\s\S]*?)\r?\n---/.exec(source)?.[1];
  if (!head) return false;
  try {
    const data = parseYaml(head) as { draft?: unknown } | null;
    return data?.draft === true;
  } catch {
    return false;
  }
}
