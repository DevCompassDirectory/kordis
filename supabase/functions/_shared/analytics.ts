// The own count of visits (ARCHITECTUUR 3.31), shared by track-visit and the browser. A count holds
// the page, whether it is the first of a visit, the domain someone came from, phone or computer,
// and for a click the place of the button. Nothing that points to a person.
import { z } from "zod";

/**
 * The pages that count: the routes of kind site and legal in src/core/routing/paths.ts. A test keeps
 * this list equal to the register. Link pages, the app and the admin never count: a link page has a
 * token in its address.
 */
export const countedPaths = [
  "/",
  "/functies",
  "/functies/mensen-en-dossiers",
  "/functies/planning",
  "/prijzen",
  "/veelgestelde-vragen",
  "/contact",
  "/pilot",
  "/voor-bedrijven",
  "/voor-zzp",
  "/eigen-ploeg",
  "/blog",
  "/blog/:slug",
  "/voorwaarden",
  "/privacy",
  "/impressum",
  "/verwerkersovereenkomst",
  "/cookies",
] as const;

const patterns = countedPaths.map(
  (path) => new RegExp(`^${path.replace(/:[a-z]+/g, "[a-z0-9-]{1,120}")}$`),
);

/** The path without a trailing slash, when it is one that counts; otherwise null. */
export function countedPath(path: string): string | null {
  const clean = path.length > 1 ? path.replace(/\/+$/, "") : path;
  return patterns.some((pattern) => pattern.test(clean)) ? clean : null;
}

export const visitSchema = z.object({
  path: z.string().max(200),
  entry: z.boolean().default(false),
  referrer: z
    .string()
    .max(253)
    .regex(/^[a-z0-9.-]+$/)
    .nullable()
    .default(null),
  device: z.enum(["mobile", "desktop"]),
  cta: z
    .string()
    .max(60)
    .regex(/^[a-z0-9-]+$/)
    .nullable()
    .default(null),
});

export type Visit = z.infer<typeof visitSchema>;

/** Programs that read pages but are no visitors. The user agent is only read for this, never kept. */
export const botPattern =
  /bot|crawl|spider|slurp|preview|headless|lighthouse|pingdom|uptime|monitor|curl|wget|python-requests|httpclient|facebookexternalhit|embedly|whatsapp|telegram|discord/i;
