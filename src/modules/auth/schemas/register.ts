// The form of C3. A message is a short code; registerErrorKey gives the text from the documents. The
// numbers are checked by checkRegistration, the same code register-account uses (ARCHITECTUUR 3.39).
import { z } from "zod";
import { checkRegistration, countries } from "~shared/registration.ts";
import { minPasswordLength } from "~/core/ui";

const required = z.string().trim().min(1, "required").max(160, "required");

export const registerSchema = z
  .object({
    firstName: required,
    lastName: required,
    email: z.string().trim().min(1, "required").email("email"),
    password: z.string().min(minPasswordLength, "password.short"),
    orgName: required,
    country: z.enum(countries),
    registrationNumber: z.string(),
    tradeRegisterNumber: z.string(),
    vatNumber: z.string(),
    sector: z.string(),
    acceptTerms: z.boolean(),
    acceptDpa: z.boolean(),
    acceptPilot: z.boolean(),
    // Not fields of their own: which acceptances this form asks for.
    needsDpa: z.boolean(),
    needsPilot: z.boolean(),
  })
  .superRefine((values, context) => {
    const numbers = checkRegistration(values.country, values);
    if (!numbers.ok) context.addIssue({ code: "custom", path: [numbers.field], message: numbers.problem });
    if (!values.acceptTerms) context.addIssue({ code: "custom", path: ["acceptTerms"], message: "accept" });
    if (values.needsDpa && !values.acceptDpa) context.addIssue({ code: "custom", path: ["acceptDpa"], message: "accept" });
    if (values.needsPilot && !values.acceptPilot) context.addIssue({ code: "custom", path: ["acceptPilot"], message: "accept" });
  });

export type RegisterValues = z.infer<typeof registerSchema>;

/** The text key for a message of this form, or of register-account (its `reason`). */
export function registerErrorKey(message: string | undefined) {
  switch (message) {
    case "required":
    case "tooLong":
      return "common.field.required" as const;
    case "email":
      return "common.field.email" as const;
    case "password.short":
      return "common.field.password.short" as const;
    case "weak":
    case "password.weak":
      return "common.field.password.weak" as const;
    case "kvk":
      return "auth.register.number.kvk.error" as const;
    case "kbo":
      return "auth.register.number.kbo.error" as const;
    case "accept":
      return "auth.register.accept.error" as const;
    default:
      return undefined;
  }
}
