// assign-crew-member: Een crewlid kiezen, or replacing who stands there (J12 4, ARCHITECTUUR 3.108). Someone in service
// stands on the chosen slots at once: he gets shift_planned and mail.shift.planned with the supplier as the business,
// whoever he replaces gets mail.shift.removedStaff, and the company gets the names (mail.crew.names, at most one per
// request per hour). A crewlid stands on a shift only once (invalid). A zzp'er comes on a slot with his job, through
// create-sub-booking (0085); with bookingId the slots go on the job he already has under this request, instead of a
// second job and dossier (ARCHITECTUUR 3.109). Replacing a zzp'er: his shift goes off his job with mail.shift.removed
// (planning_mail_rows); his last shift is conflict last_shift with bookingIds, the jobs the supplier cancels first.
import { z } from "zod";
import { type CrewResult, MAX_CREW_ASSIGNS_PER_HOUR, crewHandler } from "../_shared/crew.ts";

export const schema = z.object({
  slotIds: z.array(z.string().uuid()).min(1).max(500),
  crewMemberId: z.string().uuid(),
  /** A zzp'er who already has a job under this request: the slots go on that job (shift_added once it is accepted). */
  bookingId: z.string().uuid().optional(),
});

export type AssignCrewMember = (actor: string, input: z.infer<typeof schema>) => Promise<CrewResult>;

export const makeHandle = (call: AssignCrewMember) =>
  crewHandler({ name: "assign-crew-member", perHour: MAX_CREW_ASSIGNS_PER_HOUR, schema, call, answer: (r) => ({ assigned: r.assigned }) });
