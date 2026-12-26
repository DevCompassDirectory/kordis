// decline-crew-slots: Niet te leveren, or De rest kan ik niet leveren (J12 4, ARCHITECTUUR 3.108). Open slots, or with
// slotIds null every open slot of the request. A chosen slot with someone in service on it too: he goes off it first,
// with mail.shift.removedStaff (0084). A zzp'er too: the shift goes off his job with mail.shift.removed; his last
// shift is conflict last_shift with bookingIds, the jobs the supplier cancels first (0085). They come open at the company, which gets crew_request_unfilled and
// mail.crew.notSupplied. A message may go with it; it shows only on the page, never in the mail (MPB 15.5).
import { z } from "zod";
import { type CrewResult, MAX_CREW_CALLS_PER_HOUR, crewHandler } from "../_shared/crew.ts";

export const schema = z.object({
  requestId: z.string().uuid(),
  slotIds: z.array(z.string().uuid()).min(1).max(500).nullable().default(null),
  message: z.string().trim().max(2000).nullable().default(null),
});

export type DeclineCrewSlots = (actor: string, input: z.infer<typeof schema>) => Promise<CrewResult>;

export const makeHandle = (call: DeclineCrewSlots) =>
  crewHandler({ name: "decline-crew-slots", perHour: MAX_CREW_CALLS_PER_HOUR, schema, call, answer: (r) => ({ declined: r.declined }) });
