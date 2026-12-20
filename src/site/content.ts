import type { CompiledContent } from "~/core/content/types";

// The Markdown files of Leren, the blog and the legal texts, built while building (ARCHITECTUUR 3.26).
// Leren uses them from V.13, the blog from V.14, the legal pages from V.16.

type Learn = Extract<CompiledContent, { kind: "learn" }>;
type Post = Extract<CompiledContent, { kind: "post" }>;
type Legal = Extract<CompiledContent, { kind: "legal" }>;

const learnFiles = import.meta.glob<Learn>("/content/leren/*.md", { eager: true, import: "default" });
const postFiles = import.meta.glob<Post>("/content/blog/*.md", { eager: true, import: "default" });
const legalFiles = import.meta.glob<Legal>("/content/juridisch/*.md", { eager: true, import: "default" });

export const learnArticles: Learn[] = Object.values(learnFiles);
export const posts: Post[] = Object.values(postFiles);
export const legalTexts: Legal[] = Object.values(legalFiles);
