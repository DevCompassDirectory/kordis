// change-schedule: shifts, a day or the whole project move or drop (O.47b, DATABASE 15.2). All of it or nothing
// (change_schedule, 0124). Then one mail per person with what changes for them, and the note of the planner.
import { z } from "zod";
import { type Change, changeMails } from "../_shared/mail/changeMails.ts";
import { mailText } from "../_shared/mail/templates.ts";
import { type PlanningResult, planningHandler } from "../_shared/planning.ts";

export const MAX_CHANGES_PER_HOUR = 120;

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const ids = z.array(z.string().uuid()).max(2000).default([]);
export const schema = z.object({
  projectId: z.string().uuid(),
  /** What is left out of a move stays as it was. */
  moves: z.array(z.object({
    shiftId: z.string().uuid(), day, name: z.string().trim().min(1).max(60).optional(), startsAt: time.optional(), endsAt: time.optional(),
  })).max(2000).default([]),
  drops: ids,
  /** The period of the project after the change. */
  startsOn: day,
  endsOn: day,
  /** The jobs the planner saw under Hele klus vervalt. */
  cancel: ids,
  note: z.string().trim().max(1000).default(""),
}).refine((v) => v.endsOn >= v.startsOn, { path: ["endsOn"] });

type Input = z.infer<typeof schema>;
export type ChangeSchedule = (actor: string, input: Input, reason: string) => Promise<PlanningResult>;

export const makeHandle = (change: ChangeSchedule) =>
  planningHandler({
    name: "change-schedule",
    perHour: MAX_CHANGES_PER_HOUR,
    schema,
    call: (actor, input) => change(actor, input, input.note || mailText("change.cancelled.reason")),
    answer: () => ({}),
    mails: (origin, result, input) => changeMails(origin, { ...(result as unknown as Change), note: input.note }),
  });
