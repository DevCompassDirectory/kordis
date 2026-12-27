// create-sub-booking: iemand meenemen (F4 9, E6 in een keten, FLOWS KE-5, DATABASE 12, ARCHITECTUUR 3.77).
// With a session only. The database checks the chain in create_sub_booking: the parent is still his own
// accepted job in the same project, the days lie in it, and leiding en toezicht is answered. Then the same as
// send-booking-invite: the job on sent, a link, a mail, and a free dossier counted down.
// With slots (P.23, 0097): the shifts of the job above that the person comes to, set before sending; the mail
// is mail.job.inviteShifts.
// Under a crew request (J12 4, 0085) with slotIds and crewMemberId: the zzp'er on the slots and the job sent in one
// transaction, the mail with his shifts (mail.job.inviteShifts).
import { type Deps, handleInvite } from "../_shared/bookingInvite.ts";

export { type CrewSend, type Deps, MAX_SENDS_PER_HOUR, schema, type Sent } from "../_shared/bookingInvite.ts";

export const handle = (request: Request, deps: Deps) => handleInvite(request, deps, "create-sub-booking");
