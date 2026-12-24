// remove-shift: Shift weghalen (J1 4, DATABASE 15.2). Whoever stands on it gets a notification and a mail; the
// shift stays readable for him as Vervallen. Is it the last shift of a zzp'er on the project, the database says
// last_shift and does nothing: that is cancelling his job (E4.1), which the planner chooses himself.
import { z } from "zod";
import { type PlanningResult, planningHandler } from "../_shared/planning.ts";

export const MAX_REMOVES_PER_HOUR = 200;

export const schema = z.object({ shiftId: z.string().uuid() });

export type RemoveShift = (actor: string, input: z.infer<typeof schema>) => Promise<PlanningResult>;

export const makeHandle = (remove: RemoveShift) =>
  planningHandler({
    name: "remove-shift",
    perHour: MAX_REMOVES_PER_HOUR,
    schema,
    call: remove,
    answer: () => ({}),
  });
