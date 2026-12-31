// The form of a shift (J1 4): a name, a begin and an end. An end before the begin means
// the next day; an end equal to the begin is not a shift.
import { z } from "zod";

const time = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "days.shift.end.error");

export const shiftSchema = z
  .object({
    name: z.string().trim().min(1, "common.field.required").max(60),
    startsAt: time,
    endsAt: time,
  })
  .refine((v) => v.startsAt !== v.endsAt, {
    path: ["endsAt"],
    message: "days.shift.end.error",
  });

export type ShiftValues = z.infer<typeof shiftSchema>;

/** An end at or before the begin falls on the next day. */
export const endsNextDay = (startsAt: string, endsAt: string) =>
  endsAt < startsAt;
