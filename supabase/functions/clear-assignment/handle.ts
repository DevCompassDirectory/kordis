// clear-assignment: off one or more places of one person in Inplannen (ARCHITECTUUR 3.197), all or nothing. With tell false, Van de plek halen: only while
// voorlopig, without a message; he is back under Wie kan (a firm place answers firm). With tell (the default),
// Afmelden: always a message. A voorlopig zzp'er hears Dit keer niet for that shift, whoever was firm that the shift
// is off, and a name of a supplier goes back to the supplier. The last shift of a job is cancelling the job: the
// database says last_shift and does nothing, and the page opens Annuleren (E4.1). More shifts at once give one mail
// per person (mailPlanning).
import { z } from "zod";
import { type PlanningResult, planningHandler } from "../_shared/planning.ts";

export const MAX_CLEARS_PER_HOUR = 300;

export const schema = z.object({ assignmentIds: z.array(z.string().uuid()).min(1).max(200), tell: z.boolean().optional() });

export type ClearAssignment = (actor: string, input: z.infer<typeof schema>) => Promise<PlanningResult>;

export const makeHandle = (call: ClearAssignment) =>
  planningHandler({
    name: "clear-assignment",
    perHour: MAX_CLEARS_PER_HOUR,
    schema,
    call,
    answer: (r) => ({ cleared: typeof r.cleared === "number" ? r.cleared : 0 }),
  });
