// What a Markdown file in content/ becomes when it is built (ARCHITECTUUR 3.26).

// The build plugin loads this file before the aliases of Vite exist, so this one path is relative.
// eslint-disable-next-line no-restricted-imports
import { contentExamples, postCategories } from "../../../supabase/functions/_shared/contentSchema.ts";

export { contentExamples, postCategories };
export type ContentKind = "learn" | "post" | "legal";
export type PostCategory = (typeof postCategories)[number];
export type ContentExample = (typeof contentExamples)[number];

export interface LearnSource {
  name: string;
  url: string;
  /** A full link, or a path on this site such as /functies/mensen-en-dossiers. */
  /** The day Kordis consulted it, such as 2026-12-19. */
  consultedAt: string;
}

export interface LearnMeta {
  title: string;
  description: string;
  /** A concept stands nowhere on the site (ARCHITECTUUR 3.33). */
  draft: boolean;
  version: string;
  /** The day the article was last checked against its sources. */
  lastCheckedAt: string;
  /** Kordis, unless the head names another. */
  author: string;
  sources: LearnSource[];
  related: string[];
  /** The example from the app in Zo werkt dit in Kordis. */
  example?: ContentExample;
}

export interface PostMeta {
  title: string;
  description: string;
  /** A concept stands nowhere on the site (ARCHITECTUUR 3.33). */
  draft: boolean;
  date: string;
  author: string;
  category: PostCategory;
  /** A post about rules gets the line about its age after half a year, and needs sources and Leren (A22-A23 3). */
  aboutRules: boolean;
  sources: LearnSource[];
  /** The slug of the article in Leren it points to. */
  learn?: string;
  /** A page of the site it points to instead, such as /functies/mensen-en-dossiers. */
  learnPage?: string;
}

export interface LegalMeta {
  title: string;
  version: string;
  effectiveFrom: string;
}

/** A piece of the body: the explanation, or one of the two separate blocks of A17 3. */
export interface ContentPart {
  kind: "text" | "open" | "kordis";
  html: string;
}

/** An entry of Op deze pagina: a subheading of level 2 with its anchor, or one of the two blocks. */
export type TocEntry = { kind: "heading"; id: string; text: string } | { kind: "open" | "kordis" };

interface Compiled<K extends ContentKind, M> {
  kind: K;
  slug: string;
  meta: M;
  parts: ContentPart[];
  toc: TocEntry[];
  readingMinutes: number;
}

export type CompiledContent = Compiled<"learn", LearnMeta> | Compiled<"post", PostMeta> | Compiled<"legal", LegalMeta>;
