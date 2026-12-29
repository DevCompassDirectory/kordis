// The head of a Markdown file in content/ (ARCHITECTUUR 3.26), shared by the build and by save-post
// (ARCHITECTUUR 3.49), so both check exactly the same. Without anything of the browser or of Deno.
import { z } from "zod";

/** The categories of Backstage (A22-A23 2), in the order of the row. Leren is a way in, not a category. */
export const postCategories = ["tips", "government", "legislation", "practice", "new"] as const;

/** The examples from the app that may stand in Zo werkt dit in Kordis (ARCHITECTUUR 3.27). */
export const contentExamples = [
  "project-dossiers",
  "person-steps",
  "outcomes",
  "terms",
  "terms-headline",
  "foreign",
  "required",
  "passport",
  "question",
] as const;

export type SchemaKind = "learn" | "post" | "legal";

// The head of a Markdown file per kind (ARCHITECTUUR 3.26). A file that does not match stops the build,
// so an article in Leren without a source or without the day it was checked never goes live (A16 8).

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "een dag als 2026-12-19");
const text = z.string().trim().min(1, "ontbreekt");
/** The writer of every article in Backstage, unless the head names another (ARCHITECTUUR 3.28). */
export const KORDIS = "Kordis";
const sitePath = z.string().regex(/^\/[a-z0-9/-]*$/, "een link of een pad op de site");
const source = z.object({
  name: text,
  url: z.union([z.url({ protocol: /^https$/ }), sitePath]),
  consultedAt: day,
});

export const learnSchema = z.object({
  title: text,
  description: text,
  version: text,
  lastCheckedAt: day,
  author: text.default(KORDIS),
  sources: z.array(source).min(1, "minstens een bron"),
  related: z.array(text).max(3).default([]),
  example: z.enum(contentExamples).optional(),
  /** A concept is not built and stands nowhere: not on Backstage, not in the list or the feed (ARCHITECTUUR 3.33). */
  draft: z.boolean().default(false),
});

export const postSchema = z
  .object({
    title: text,
    description: text,
    date: day,
    author: text.default(KORDIS),
    category: z.enum(postCategories),
    aboutRules: z.boolean().default(false),
    sources: z.array(source).default([]),
    learn: text.optional(),
    learnPage: sitePath.optional(),
    draft: z.boolean().default(false),
  })
  .superRefine((post, context) => {
    // A post about rules has a source for its claims and points to the explanation in Leren (A22-A23 3).
    if (post.aboutRules && post.sources.length === 0)
      context.addIssue({
        code: "custom",
        path: ["sources"],
        message: "minstens een bron bij een bericht over regels",
      });
    if (post.aboutRules && !post.learn)
      context.addIssue({
        code: "custom",
        path: ["learn"],
        message: "een artikel in Leren bij een bericht over regels",
      });
  });

export const legalSchema = z.object({
  title: text,
  version: text,
  effectiveFrom: day,
});

export const schemas = {
  learn: learnSchema,
  post: postSchema,
  legal: legalSchema,
} satisfies Record<SchemaKind, z.ZodType>;
