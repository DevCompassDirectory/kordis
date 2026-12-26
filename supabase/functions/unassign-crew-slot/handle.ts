// unassign-crew-slot: someone off a slot (J12 4, ARCHITECTUUR 3.108). Someone in service goes off with a notification
// and mail.shift.removedStaff; the slot is open again and the company sees Aangevraagd. A zzp'er: the shift goes off
// his job with mail.shift.removed; his last shift is conflict last_shift with bookingIds (0085).
import { z } from "zod";
import { type CrewResult, MAX_CREW_ASSIGNS_PER_HOUR, crewHandler } from "../_shared/crew.ts";

export const schema = z.object({ slotIds: z.array(z.string().uuid()).min(1).max(500) });

export type UnassignCrewSlot = (actor: string, input: z.infer<typeof schema>) => Promise<CrewResult>;

export const makeHandle = (call: UnassignCrewSlot) =>
  crewHandler({ name: "unassign-crew-slot", perHour: MAX_CREW_ASSIGNS_PER_HOUR, schema, call, answer: () => ({}) });
