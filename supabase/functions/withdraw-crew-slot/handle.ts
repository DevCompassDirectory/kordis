// withdraw-crew-slot: Plek intrekken in Inhuur (J2 4, ARCHITECTUUR 3.108). The slot of a crew request is open again at
// the company. Someone in service who stood on it goes off it with a notification and mail.shift.removedStaff; the
// supplier gets crew_request_slot_cancelled and mail.crew.slotCancelled.
import { z } from "zod";
import { type CrewResult, MAX_CREW_CALLS_PER_HOUR, crewHandler } from "../_shared/crew.ts";

export const schema = z.object({ assignmentId: z.string().uuid() });

export type WithdrawCrewSlot = (actor: string, input: z.infer<typeof schema>) => Promise<CrewResult>;

export const makeHandle = (call: WithdrawCrewSlot) =>
  crewHandler({ name: "withdraw-crew-slot", perHour: MAX_CREW_CALLS_PER_HOUR, schema, call, answer: () => ({}) });
