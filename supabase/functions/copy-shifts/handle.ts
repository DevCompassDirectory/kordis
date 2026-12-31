// copy-shifts: a day to other days, or one shift to more days (J1 4, DATABASE 15.2). What is there stays;
// the copy comes on top, without names, and a shift that stands there already is passed over (copy_shifts, 0123). Nobody stands on a new shift, so no mail.
import { z } from "zod";
import { type PlanningResult, planningHandler } from "../_shared/planning.ts";

export const MAX_COPIES_PER_HOUR = 200;

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
export const schema = z.object({
  shiftIds: z.array(z.string().uuid()).min(1).max(50),
  days: z.array(day).min(1).max(400),
});

export type CopyShifts = (actor: string, input: z.infer<typeof schema>) => Promise<PlanningResult>;

export const makeHandle = (copy: CopyShifts) =>
  planningHandler({
    name: "copy-shifts",
    perHour: MAX_COPIES_PER_HOUR,
    schema,
    call: copy,
    answer: (result) => ({ made: result.made ?? 0 }),
  });
