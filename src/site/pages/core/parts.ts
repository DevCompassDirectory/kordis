import type { TextKey } from "~/core/i18n/resources";
import { type FeatureAnchor, featureAnchors } from "~/site/anchors";

// The twelve parts of Mensen en dossiers in the order the work runs (A03 3), in four chapters (O.19). The
// anchors stay those of site/anchors.ts: Home, Functies and the articles link to them.
export type CoreChapterKey = "before" | "find" | "dossier" | "more";

export interface CoreChapter {
  key: CoreChapterKey;
  parts: FeatureAnchor[];
}

export const coreChapters: CoreChapter[] = [
  { key: "before", parts: ["passport", "terms", "project"] },
  { key: "find", parts: ["inquiry", "hire"] },
  { key: "dossier", parts: ["dossier", "outcome", "signing"] },
  { key: "more", parts: ["abroad", "chain", "documents", "bundle"] },
];

export const anchorOf = (part: FeatureAnchor) => featureAnchors[part];
export const partTitleKey = (part: FeatureAnchor) => `site.core.${part}.title` as TextKey;
export const partBodyKey = (part: FeatureAnchor) => `site.core.${part}.body` as TextKey;
export const chapterTitleKey = (chapter: CoreChapterKey) => `site.core.chapter.${chapter}.title` as TextKey;
export const chapterLeadKey = (chapter: CoreChapterKey) => `site.core.chapter.${chapter}.lead` as TextKey;
