import { z } from "zod";
import { contentExamples, learnGroups, type ContentKind } from "./types";

// The head of a Markdown file per kind (ARCHITECTUUR 3.26). A file that does not match stops the build,
// so an article in Leren without a source or without the day it was checked never goes live (A16 8).

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "een dag als 2026-12-19");
const text = z.string().trim().min(1, "ontbreekt");

export const learnSchema = z.object({
  title: text,
  description: text,
  group: z.enum(learnGroups),
  version: text,
  lastCheckedAt: day,
  sources: z
    .array(z.object({ name: text, url: z.union([z.url({ protocol: /^https$/ }), z.string().regex(/^\/[a-z0-9/-]*$/, "een link of een pad op de site")]), consultedAt: day }))
    .min(1, "minstens een bron"),
  related: z.array(text).max(3).default([]),
  example: z.enum(contentExamples).optional(),
  featured: z.boolean().default(false),
});

export const postSchema = z.object({
  title: text,
  description: text,
  date: day,
  author: text,
  category: text,
  aboutRules: z.boolean().default(false),
  learn: text.optional(),
});

export const legalSchema = z.object({
  title: text,
  version: text,
  effectiveFrom: day,
});

export const schemas = { learn: learnSchema, post: postSchema, legal: legalSchema } satisfies Record<ContentKind, z.ZodType>;
