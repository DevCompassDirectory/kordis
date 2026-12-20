// An error in the app, as the browser reports it and report-error stores it (ARCHITECTUUR 3.37).
// Shared by both, so the browser cleans the report before it leaves, and the function cleans it again.
// Nothing that points to a person: an e-mail address, a long number or a token in the text is replaced.
import { z } from "zod";
import { cleanStack, referencePattern, scrub } from "./clientErrorClean.ts";

export { cleanStack, referencePattern, scrub };

export const errorSchema = z.object({
  reference: z.string().regex(referencePattern),
  message: z.string().min(1).max(2_000),
  stack: z.string().max(20_000).nullable().default(null),
  route: z
    .string()
    .max(200)
    .regex(/^\/[A-Za-z0-9/:_.*-]*$/)
    .nullable()
    .default(null),
  release: z
    .string()
    .max(40)
    .regex(/^[a-z0-9.-]+$/)
    .nullable()
    .default(null),
  browser: z.enum(["chrome", "safari", "firefox", "edge", "other"]).nullable().default(null),
  device: z.enum(["mobile", "desktop"]).nullable().default(null),
});

export type ClientError = z.infer<typeof errorSchema>;

/** The row as it is stored: the message shortened and cleaned, the stack cleaned. */
export function toRow(error: ClientError) {
  return {
    reference: error.reference,
    message: scrub(error.message).slice(0, 300),
    stack: cleanStack(error.stack),
    route: error.route,
    release: error.release,
    browser: error.browser,
    device: error.device,
  };
}
