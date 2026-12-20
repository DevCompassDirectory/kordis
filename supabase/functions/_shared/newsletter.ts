// The newsletter (A22 9.2, ARCHITECTUUR 3.29): the same rules in the browser and in the three
// functions. Only an e-mail address; a token is what a link in a mail carries.
import { z } from "zod";

export const newsletterSources = ["blog", "post"] as const;
export type NewsletterSource = (typeof newsletterSources)[number];

export const newsletterSchema = z.object({
  email: z.string().trim().max(320, "email").pipe(z.email("email")),
  source: z.enum(newsletterSources, "source").optional().default("blog"),
  /** The field a person does not see. Filled in means a program filled the form. */
  website: z.string().max(500).optional().default(""),
});

export type NewsletterInput = z.input<typeof newsletterSchema>;
export type Newsletter = z.output<typeof newsletterSchema>;

/** A token as newToken() makes it: 43 characters of base64url. */
export const tokenSchema = z.object({ token: z.string().regex(/^[A-Za-z0-9_-]{32,128}$/, "token") });

/**
 * The two link pages a mail points to. The register in src/core/routing/paths.ts has the same paths,
 * and a test holds them together: these never change once a mail has been sent.
 */
export const newsletterPaths = {
  confirm: "/nieuwsbrief/bevestigen/",
  unsubscribe: "/nieuwsbrief/afmelden/",
} as const;
