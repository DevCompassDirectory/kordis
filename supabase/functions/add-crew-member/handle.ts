// add-crew-member: Crewlid toevoegen (J13 4, ARCHITECTUUR 3.108), from Eigen personeel (memberId) or from the network
// (connectionId, also a kennismaking that still waits), with his roles on the work. Exactly one of the two. No
// notification and no mail (J13 8).
import { z } from "zod";
import { type CrewResult, MAX_CREW_CALLS_PER_HOUR, crewHandler } from "../_shared/crew.ts";

export const schema = z
  .object({
    orgId: z.string().uuid(),
    memberId: z.string().uuid().nullable().default(null),
    connectionId: z.string().uuid().nullable().default(null),
    roleIds: z.array(z.string().uuid()).max(50).default([]),
  })
  .refine((v) => (v.memberId === null) !== (v.connectionId === null), { path: ["memberId"] });

export type AddCrewMember = (actor: string, input: z.infer<typeof schema>) => Promise<CrewResult>;

export const makeHandle = (call: AddCrewMember) =>
  crewHandler({ name: "add-crew-member", perHour: MAX_CREW_CALLS_PER_HOUR, schema, call, answer: (r) => ({ crewMemberId: r.crewMemberId }) });
