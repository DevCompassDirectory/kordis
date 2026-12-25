// add-booking-shifts: shifts bij een klus die er al is (J2 4, team.who.network.hasJob, ARCHITECTUUR 3.100). The
// chosen shifts come at his accepted job; he says per shift whether he comes, and gets Meer shifts. The terms stay
// those of the job. A concept gets its shifts through send-booking-invite.
import { z } from "zod";
import { type PlanningResult, planningHandler } from "../_shared/planning.ts";

export const MAX_ADDS_PER_HOUR = 120;

export const schema = z.object({ bookingId: z.string().uuid(), slots: z.array(z.object({ shiftId: z.string().uuid(), roleId: z.string().uuid() })).min(1).max(500) });

export type AddBookingShifts = (actor: string, input: z.infer<typeof schema>) => Promise<PlanningResult>;

export const makeHandle = (call: AddBookingShifts) =>
  planningHandler({
    name: "add-booking-shifts",
    perHour: MAX_ADDS_PER_HOUR,
    schema,
    call,
    answer: (r) => ({ added: r.added }),
  });
