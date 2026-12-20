import type { CompiledContent } from "~/core/content/types";

// The Markdown files of Backstage (the explanations and the posts) and the legal texts, built while
// building (ARCHITECTUUR 3.26 and 3.28). The legal pages use them from V.16.

type Learn = Extract<CompiledContent, { kind: "learn" }>;
type Post = Extract<CompiledContent, { kind: "post" }>;
type Legal = Extract<CompiledContent, { kind: "legal" }>;

const learnFiles = import.meta.glob<Learn>("/content/uitleg/*.md", { eager: true, import: "default" });
const postFiles = import.meta.glob<Post>("/content/blog/*.md", { eager: true, import: "default" });
const legalFiles = import.meta.glob<Legal>("/content/juridisch/*.md", { eager: true, import: "default" });

// A concept arrives here as null: its text is not in the bundle (scripts/contentPlugin.ts).
export const learnArticles: Learn[] = Object.values(learnFiles).filter((entry): entry is Learn => Boolean(entry) && !entry.meta.draft);
export const posts: Post[] = Object.values(postFiles).filter((entry): entry is Post => Boolean(entry) && !entry.meta.draft);
export const legalTexts: Legal[] = Object.values(legalFiles);
