// remind-crew-supplier: Herinner on an open invitation (J10 5, ARCHITECTUUR 3.107). The managers of the supplier
// hear supplier_added again and get mail.crew.supplierAdded, at most once a day (status.step.remindLimit). A mail
// invite has no reminder during the pilot: wrong_state.
import { z } from "zod";
import { type CrewResult, MAX_CREW_CALLS_PER_HOUR, crewHandler } from "../_shared/crew.ts";

export const schema = z.object({ connectionId: z.string().uuid() });

export type RemindCrewSupplier = (actor: string, input: z.infer<typeof schema>) => Promise<CrewResult>;

export const makeHandle = (call: RemindCrewSupplier) =>
  crewHandler({ name: "remind-crew-supplier", perHour: MAX_CREW_CALLS_PER_HOUR, schema, call, answer: () => ({}) });
