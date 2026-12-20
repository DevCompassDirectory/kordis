// What a Markdown file in content/ becomes when it is built (ARCHITECTUUR 3.26).

export type ContentKind = "learn" | "post" | "legal";

/** The examples from the app that may stand in Zo werkt dit in Kordis (ARCHITECTUUR 3.27). */
/** The categories of Backstage (A22-A23 2), in the order of the row. Leren is a way in, not a category. */
export const postCategories = ["tips", "government", "legislation", "practice", "new"] as const;
export type PostCategory = (typeof postCategories)[number];

export const contentExamples = [
  "project-people",
  "person-steps",
  "outcomes",
  "terms",
  "terms-headline",
  "foreign",
  "required",
  "passport",
  "question",
] as const;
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
