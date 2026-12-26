// decline-crew-request: Aanvraag afwijzen (J12 4, ARCHITECTUUR 3.108), only while nobody stands on it (not_empty). Every
// slot comes open at the company, which gets crew_request_declined and mail.crew.requestDeclined. The message shows
// only on the page, never in the mail (MPB 15.5).
import { z } from "zod";
import { type CrewResult, MAX_CREW_CALLS_PER_HOUR, crewHandler } from "../_shared/crew.ts";

export const schema = z.object({
  requestId: z.string().uuid(),
  message: z.string().trim().max(2000).nullable().default(null),
});

export type DeclineCrewRequest = (actor: string, input: z.infer<typeof schema>) => Promise<CrewResult>;

export const makeHandle = (call: DeclineCrewRequest) =>
  crewHandler({ name: "decline-crew-request", perHour: MAX_CREW_CALLS_PER_HOUR, schema, call, answer: () => ({}) });
