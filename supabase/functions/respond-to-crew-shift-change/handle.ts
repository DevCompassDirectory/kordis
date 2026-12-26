// respond-to-crew-shift-change: Bekijk wijziging, Akkoord (J12 4, ARCHITECTUUR 3.108). Until now the old times held for
// the people of the supplier on that shift. Someone in service now gets the new times, with shift_changed and
// mail.shift.changedStaff with the supplier as the business. The company sees Crew van een leverancier again.
import { z } from "zod";
import { type CrewResult, MAX_CREW_CALLS_PER_HOUR, crewHandler } from "../_shared/crew.ts";

export const schema = z.object({ requestId: z.string().uuid(), shiftId: z.string().uuid() });

export type RespondToCrewShiftChange = (actor: string, input: z.infer<typeof schema>) => Promise<CrewResult>;

export const makeHandle = (call: RespondToCrewShiftChange) =>
  crewHandler({ name: "respond-to-crew-shift-change", perHour: MAX_CREW_CALLS_PER_HOUR, schema, call, answer: () => ({}) });
