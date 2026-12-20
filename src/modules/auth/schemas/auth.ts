// The forms of logging in (C1, C5, C6). A message is the end of a key in common.field, so the page
// shows the text from the documents.
import { z } from "zod";
import { minPasswordLength } from "~/core/ui";

const email = z.string().trim().min(1, "required").email("email");

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "required"),
});
export type LoginValues = z.infer<typeof loginSchema>;

export const forgotSchema = z.object({ email });
export type ForgotValues = z.infer<typeof forgotSchema>;

export const resetSchema = z.object({
  password: z.string().min(minPasswordLength, "password.short"),
});
export type ResetValues = z.infer<typeof resetSchema>;

/** The text key for a message of these schemas. */
export function fieldErrorKey(message: string | undefined) {
  if (message === "required") return "common.field.required" as const;
  if (message === "email") return "common.field.email" as const;
  if (message === "password.short") return "common.field.password.short" as const;
  if (message === "password.weak") return "common.field.password.weak" as const;
  return undefined;
}
