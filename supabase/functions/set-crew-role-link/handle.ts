// set-crew-role-link: Welke rol van jou hoort bij deze rol (J12, ARCHITECTUUR 3.108). The supplier links a role of the
// company to one of his own; the choice stays for the next request of that company. The page calls it before
// assign-crew-member when the supplier picks another role. No notification and no mail.
import { z } from "zod";
import { type CrewResult, MAX_CREW_CALLS_PER_HOUR, crewHandler } from "../_shared/crew.ts";

export const schema = z.object({ supplierOrgId: z.string().uuid(), clientRoleId: z.string().uuid(), ownRoleId: z.string().uuid() });

export type SetCrewRoleLink = (actor: string, input: z.infer<typeof schema>) => Promise<CrewResult>;

export const makeHandle = (call: SetCrewRoleLink) =>
  crewHandler({ name: "set-crew-role-link", perHour: MAX_CREW_CALLS_PER_HOUR, schema, call, answer: () => ({}) });
