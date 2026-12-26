// withdraw-crew-request: Aanvraag intrekken in Inhuur (J2 4, ARCHITECTUUR 3.108). Every slot of the request at once;
// at the supplier it says Ingetrokken. Who stood on a slot in service gets a notification and
// mail.shift.removedStaff; the supplier gets crew_request_cancelled and mail.crew.requestCancelled.
import { z } from "zod";
import { type CrewResult, MAX_CREW_CALLS_PER_HOUR, crewHandler } from "../_shared/crew.ts";

export const schema = z.object({ requestId: z.string().uuid() });

export type WithdrawCrewRequest = (actor: string, input: z.infer<typeof schema>) => Promise<CrewResult>;

export const makeHandle = (call: WithdrawCrewRequest) =>
  crewHandler({ name: "withdraw-crew-request", perHour: MAX_CREW_CALLS_PER_HOUR, schema, call, answer: () => ({}) });
