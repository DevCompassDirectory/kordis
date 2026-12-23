// send-booking-invite: Uitnodiging versturen (E6 4, DATABASE 5.2, 5.9 and 12, ARCHITECTUUR 3.67). The work is
// in _shared/bookingInvite.ts, which create-sub-booking shares. A job in a chain goes only through that one:
// send_booking_invite refuses it (0056).
import { type Deps, handleInvite } from "../_shared/bookingInvite.ts";

export { type Deps, MAX_SENDS_PER_HOUR, schema, type Sent } from "../_shared/bookingInvite.ts";

export const handle = (request: Request, deps: Deps) => handleInvite(request, deps, "send-booking-invite");
