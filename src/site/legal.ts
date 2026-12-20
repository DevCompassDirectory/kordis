import { legalDocuments, type LegalDocument } from "~shared/legal.ts";
import type { CompiledContent } from "~/core/content/types";
import { legalTexts } from "./content";

export { legalPages } from "./legalPages";

export type LegalText = Extract<CompiledContent, { kind: "legal" }>;

/** The built text of a document. A document in legal.ts without its file stops the build. */
export function legalText(document: LegalDocument): LegalText {
  const file = legalDocuments[document].file;
  const found = legalTexts.find((entry) => entry.slug === file);
  if (!found) throw new Error(`content/juridisch/${file}.md ontbreekt`);
  return found;
}
