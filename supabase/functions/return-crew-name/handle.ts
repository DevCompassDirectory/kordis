// return-crew-name: Terugsturen in Inplannen (J2, J16, DATABASE 16.2). Owner or planner of the company sends a name
// of a supplier back, with a reason of his own. The place is open again; the supplier gets mail.ask.nameReturned, and
// whoever stood on it hears it as before (mail.shift.removed or mail.shift.removedStaff). The last shift of a
// zzp'er's job stays with the supplier: conflict last_shift.
import { z } from "zod";
import { type CrewResult, MAX_CREW_ASSIGNS_PER_HOUR, crewHandler } from "../_shared/crew.ts";

export const schema = z.object({ slotId: z.string().uuid(), reason: z.string().trim().max(500).optional() });

export type ReturnCrewName = (actor: string, input: z.infer<typeof schema>) => Promise<CrewResult>;

export const makeHandle = (call: ReturnCrewName) =>
  crewHandler({ name: "return-crew-name", perHour: MAX_CREW_ASSIGNS_PER_HOUR, schema, call, answer: (r) => ({ requestId: r.requestId ?? null }) });
