// clear-assignment: Plek leegmaken (J2 4, DATABASE 15.2). A medewerker goes off the shift, a job loses it; both
// get a notification and a mail. The last shift of a job is cancelling the job: the database says last_shift
// and does nothing, and the page opens Annuleren (E4.1). A crew slot is withdrawn at the supplier (P.13).
import { z } from "zod";
import { type PlanningResult, planningHandler } from "../_shared/planning.ts";

export const MAX_CLEARS_PER_HOUR = 300;

export const schema = z.object({ assignmentId: z.string().uuid() });

export type ClearAssignment = (actor: string, input: z.infer<typeof schema>) => Promise<PlanningResult>;

export const makeHandle = (call: ClearAssignment) =>
  planningHandler({
    name: "clear-assignment",
    perHour: MAX_CLEARS_PER_HOUR,
    schema,
    call,
    answer: () => ({}),
  });
