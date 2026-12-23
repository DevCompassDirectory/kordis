// The rules of a country and the items of a job abroad (DOSSIER 9, ARCHITECTUUR 3.74), as plain types
// and the two rules on them that the patterns need. Reading and writing stand in core/data/abroad.
import type { ForeignItemState } from "~/core/status/enums";

export type Responsible = "worker" | "hiring_org" | "client";

export interface CountryRule {
  id: string;
  key: string;
  name: string;
  description: string;
  certainty: "confirmed" | "self_check";
  responsible: Responsible;
  daysBefore: number | null;
  portalUrl: string | null;
  sourceUrl: string;
  sourceNote: string;
  lastCheckedAt: string;
  version: string;
  questionKey: string | null;
  createsItem: boolean;
}

export interface CountryQuestion {
  key: string;
  question: string;
  help: string;
}

export interface CountryOverview {
  code: string;
  known: boolean;
  checkedAt: string | null;
  rules: CountryRule[];
  questions: CountryQuestion[];
  /** The names of rules that changed after the job was made. */
  changed: string[];
}

export interface CountryItem extends CountryRule {
  itemId: string;
  state: ForeignItemState;
  dueOn: string | null;
  submittedAt: string | null;
  filePath: string | null;
  reference: string | null;
  remindedToday: boolean;
}

export interface JobAbroad extends CountryOverview {
  items: CountryItem[];
  answers: Record<string, boolean>;
}

/** The rules that apply after the answers: a rule with a question only when the answer matches. */
export function rulesFor(overview: CountryOverview, answers: Record<string, boolean>): CountryRule[] {
  return overview.rules.filter((rule) => !rule.questionKey || answers[rule.questionKey] === true);
}

/** The host of a source, for "Ga het zelf na bij {authority}". */
export function authorityOf(url: string): string {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return url;
  }
}

