// What a Markdown file in content/ becomes when it is built (ARCHITECTUUR 3.26).

export type ContentKind = "learn" | "post" | "legal";

/** The groups of Leren (A16 3). Their names come at V.13. */
export const learnGroups = ["rules", "dossier", "terms", "foreign", "chains", "certificates"] as const;
export type LearnGroup = (typeof learnGroups)[number];

export interface LearnSource {
  name: string;
  url: string;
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

interface Compiled<K extends ContentKind, M> {
  kind: K;
  slug: string;
  meta: M;
  parts: ContentPart[];
  readingMinutes: number;
}

export type CompiledContent =
  | Compiled<"learn", LearnMeta>
  | Compiled<"post", PostMeta>
  | Compiled<"legal", LegalMeta>;
