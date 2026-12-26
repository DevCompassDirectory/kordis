// request-crew: Crew aanvragen in Inhuur (J2 4, ARCHITECTUUR 3.108). The company asks a crew supplier for a number of
// people per role on chosen shifts, with an optional message. The slots stand as Aangevraagd; the owner and the
// planners of the supplier get crew_request_received and mail.crew.requestNew. The price of the agreement goes along
// in the database and never in a mail. A projectleider may not (the database says not_allowed).
import { z } from "zod";
import { type CrewResult, MAX_CREW_CALLS_PER_HOUR, crewHandler } from "../_shared/crew.ts";

const slot = z.object({ shiftId: z.string().uuid(), roleId: z.string().uuid(), count: z.number().int().min(1).max(100) });

export const schema = z.object({
  connectionId: z.string().uuid(),
  slots: z.array(slot).min(1).max(500),
  message: z.string().trim().max(4000).nullable().default(null),
});

export type RequestCrew = (actor: string, input: z.infer<typeof schema>) => Promise<CrewResult>;

export const makeHandle = (call: RequestCrew) =>
  crewHandler({ name: "request-crew", perHour: MAX_CREW_CALLS_PER_HOUR, schema, call, answer: (r) => ({ requestId: r.requestId, slots: r.slots }) });
