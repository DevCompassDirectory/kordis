// remove-crew-member: Uit de crew halen (J13 4, J14, ARCHITECTUUR 3.108). On a coming shift he stays until the
// supplier replaces him: the answer names those slots (upcoming). With revokeAccess the owner also takes away the
// access of someone with the role crew (H3). No mail.
import { z } from "zod";
import { type CrewResult, MAX_CREW_CALLS_PER_HOUR, crewHandler } from "../_shared/crew.ts";

export const schema = z.object({ crewMemberId: z.string().uuid(), revokeAccess: z.boolean().default(false) });

export type RemoveCrewMember = (actor: string, input: z.infer<typeof schema>) => Promise<CrewResult>;

export const makeHandle = (call: RemoveCrewMember) =>
  crewHandler({ name: "remove-crew-member", perHour: MAX_CREW_CALLS_PER_HOUR, schema, call, answer: (r) => ({ upcoming: r.upcoming ?? [] }) });
