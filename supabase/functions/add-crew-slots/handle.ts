// add-crew-slots: Plekken bijvragen in een lopende crewaanvraag (J2, J12, ARCHITECTUUR 3.134). The company adds
// places per role on shifts of the same project to an open request. The supplier sees them in the same request, which
// goes back to Te beantwoorden; the owner and the planners of the supplier get crew_request_more and
// mail.crew.requestMore. The price of the agreement goes along in the database and never in a mail. A projectleider
// may not (the database says not_allowed).
import { z } from "zod";
import { type CrewResult, MAX_CREW_CALLS_PER_HOUR, crewHandler } from "../_shared/crew.ts";

const slot = z.object({ shiftId: z.string().uuid(), roleId: z.string().uuid(), count: z.number().int().min(1).max(100) });

export const schema = z.object({
  requestId: z.string().uuid(),
  slots: z.array(slot).min(1).max(500),
});

export type AddCrewSlots = (actor: string, input: z.infer<typeof schema>) => Promise<CrewResult>;

export const makeHandle = (call: AddCrewSlots) =>
  crewHandler({ name: "add-crew-slots", perHour: MAX_CREW_CALLS_PER_HOUR, schema, call, answer: (r) => ({ requestId: r.requestId, slots: r.slots }) });
