// The two forms of the site, the same rules in the browser and in submit-contact (ARCHITECTUUR 3.23):
// a question through Contact (A10) and the sign-up for the pilot (A10a). The message of an issue is
// the end of the text key the browser shows, such as `email` for site.contact.error.email.
import { z } from "zod";

export const pilotKinds = ["company", "worker", "both"] as const;
export const pilotVolumes = ["1-5", "6-20", "20+"] as const;
export const MESSAGE_MAX = 4000;

const person = {
  name: z.string().trim().min(1, "name").max(200, "name"),
  email: z.string().trim().max(320, "email").pipe(z.email("email")),
  company: z.string().trim().max(200, "company").optional().default(""),
  /** The field a person does not see. Filled in means a program filled the form. */
  website: z.string().max(500).optional().default(""),
};

export const questionSchema = z.object({
  topic: z.literal("question"),
  ...person,
  message: z.string().trim().min(1, "message").max(MESSAGE_MAX, "messageLength"),
});

export const pilotSchema = z
  .object({
    topic: z.literal("pilot"),
    ...person,
    kind: z.enum(pilotKinds, "kind"),
    volume: z.enum(pilotVolumes, "volume").optional(),
    message: z.string().trim().max(MESSAGE_MAX, "messageLength").optional().default(""),
  })
  .transform((value) => ({
    ...value,
    // The number of zzp'ers belongs to a company that hires (A10a 3).
    volume: value.kind === "worker" ? undefined : value.volume,
  }));

export const submitSchema = z.discriminatedUnion("topic", [questionSchema, pilotSchema], "topic");

export type QuestionInput = z.input<typeof questionSchema>;
export type Question = z.output<typeof questionSchema>;
export type PilotInput = z.input<typeof pilotSchema>;
export type Pilot = z.output<typeof pilotSchema>;
export type Submission = z.output<typeof submitSchema>;

/** The kind of party as the database names it (pilot_applications.party_kind). */
export const partyKind: Record<Pilot["kind"], "company" | "sole_trader" | "both"> = {
  company: "company",
  worker: "sole_trader",
  both: "both",
};
