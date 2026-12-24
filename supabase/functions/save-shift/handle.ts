// save-shift: a shift on a day of the project, with who is needed per role (J1 4, DATABASE 15.2). New or
// changed. Changed times notify whoever stands on it: an employee gets the new times, a zzp'er who accepted
// gets them as a proposal (save_shift, 0068). Then the mails.
import { z } from "zod";
import { planningHandler } from "../_shared/planning.ts";

export const MAX_SAVES_PER_HOUR = 600;

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
export const schema = z.object({
  projectId: z.string().uuid(),
  shiftId: z.string().uuid().nullable().default(null),
  day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  name: z.string().trim().min(1).max(60),
  startsAt: time,
  endsAt: time,
  needs: z.array(z.object({ roleId: z.string().uuid(), count: z.number().int().min(1).max(500) })).max(50).default([]),
}).refine((v) => v.startsAt !== v.endsAt, { path: ["endsAt"] });

export type SaveShift = (actor: string, input: z.infer<typeof schema>) => Promise<import("../_shared/planning.ts").PlanningResult>;

export const makeHandle = (save: SaveShift) =>
  planningHandler({
    name: "save-shift",
    perHour: MAX_SAVES_PER_HOUR,
    schema,
    call: save,
    answer: (result) => ({ shiftId: result.shiftId }),
  });
