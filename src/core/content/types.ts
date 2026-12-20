// What a Markdown file in content/ becomes when it is built (ARCHITECTUUR 3.26).

export type ContentKind = "learn" | "post" | "legal";

/** The groups of Leren (A16 3). Their names come at V.13. */
export const learnGroups = ["rules", "dossier", "terms", "foreign", "chains", "certificates"] as const;
export type LearnGroup = (typeof learnGroups)[number];

/** The examples from the app that may stand in Zo werkt dit in Kordis (ARCHITECTUUR 3.27). */
export const contentExamples = ["project-people", "person-steps", "outcomes", "terms", "terms-headline", "foreign", "required", "passport", "question"] as const;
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
  group: LearnGroup;
  version: string;
  /** The day the article was last checked against its sources. */
  lastCheckedAt: string;
  sources: LearnSource[];
  related: string[];
  /** The example from the app in Zo werkt dit in Kordis. */
  example?: ContentExample;
  /** The article that stands large at the top of Leren. */
  featured: boolean;
}

export interface PostMeta {
  title: string;
  description: string;
  date: string;
  author: string;
  category: string;
  /** A post about rules gets the line about its age after half a year (A22-A23 3). */
  aboutRules: boolean;
  /** The slug of the article in Leren it points to. */
  learn?: string;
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

export type CompiledContent =
  | Compiled<"learn", LearnMeta>
  | Compiled<"post", PostMeta>
  | Compiled<"legal", LegalMeta>;
