// Reads and checks the head of a Markdown file in content/, for the build and for save-post alike
// (ARCHITECTUUR 3.26 and 3.49): what fails here never goes live and is never saved.
import { parse as parseYaml } from "yaml";
import { type SchemaKind, schemas } from "./contentSchema.ts";

/** What is wrong, for the page to show its own text (T5): the message is for the build. */
export type HeadIssueCode = "missing" | "invalid" | "rules_source" | "rules_learn" | "learn_unknown" | "no_head";

export interface HeadIssue {
  /** The field, such as title or sources.0.url, or kop for the head as a whole. */
  field: string;
  code: HeadIssueCode;
  message: string;
}

export type HeadCheck =
  | { ok: true; meta: Record<string, unknown>; body: string }
  | { ok: false; issues: HeadIssue[] };

const HEAD = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/;

/** The head as it stands, unchecked; null when there is none or it is no YAML. For a list that also
 * shows a file that fails the check. */
export function readHead(source: string): Record<string, unknown> | null {
  const head = HEAD.exec(source);
  if (!head) return null;
  try {
    const parsed: unknown = parseYaml(head[1]!);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

export function checkHead(source: string, kind: SchemaKind): HeadCheck {
  const head = HEAD.exec(source);
  if (!head) return { ok: false, issues: [{ field: "kop", code: "no_head", message: "de kop tussen --- ontbreekt" }] };
  let parsed: unknown;
  try {
    parsed = parseYaml(head[1]!) ?? {};
  } catch {
    return { ok: false, issues: [{ field: "kop", code: "no_head", message: "de kop is geen geldige YAML" }] };
  }
  const result = schemas[kind].safeParse(parsed);
  if (!result.success)
    return {
      ok: false,
      issues: result.error.issues.map((issue) => {
        const missing = issue.code === "invalid_type" && issue.input === undefined;
        const field = issue.path.join(".") || "kop";
        const code: HeadIssueCode =
          issue.code === "custom" ? (field === "sources" ? "rules_source" : "rules_learn") : missing ? "missing" : "invalid";
        return { field, code, message: missing ? "ontbreekt" : issue.message };
      }),
    };
  return { ok: true, meta: result.data as Record<string, unknown>, body: source.slice(head[0].length) };
}
