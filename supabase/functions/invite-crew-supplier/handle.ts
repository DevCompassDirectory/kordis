// invite-crew-supplier: Leverancier toevoegen (J10 4, DATABASE 12, ARCHITECTUUR 3.107). With a session only. An
// address of the owner or a planner of a business with Crew leveren aan: that business hears it and gets
// mail.crew.supplierAdded. During the pilot no mail goes to another address (J10 5): the function passes no token,
// so create_supplier_invite answers no_supplier and the page says add.noSupplier.
import { z } from "zod";
import { type CrewResult, MAX_CREW_INVITES_PER_HOUR, crewHandler } from "../_shared/crew.ts";

export const schema = z.object({
  orgId: z.string().uuid(),
  name: z.string().trim().max(120).optional(),
  email: z.string().trim().toLowerCase().email().max(254),
});

export type InviteCrewSupplier = (actor: string, input: z.infer<typeof schema>) => Promise<CrewResult>;

export const makeHandle = (call: InviteCrewSupplier) =>
  crewHandler({
    name: "invite-crew-supplier",
    perHour: MAX_CREW_INVITES_PER_HOUR,
    schema,
    call,
    answer: (r) => ({ connectionId: r.connectionId ?? null }),
  });
