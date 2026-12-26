// set-crew-member-roles: Rollen kiezen (J13 4, J14, ARCHITECTUUR 3.108). Exactly these roles, plus new ones with only a
// name (the rest later in H8). For someone in service these are also his roles in Eigen personeel. No mail.
import { z } from "zod";
import { type CrewResult, MAX_CREW_CALLS_PER_HOUR, crewHandler } from "../_shared/crew.ts";

export const schema = z.object({
  crewMemberId: z.string().uuid(),
  roleIds: z.array(z.string().uuid()).max(50).default([]),
  newNames: z.array(z.string().trim().min(1).max(80)).max(20).default([]),
});

export type SetCrewMemberRoles = (actor: string, input: z.infer<typeof schema>) => Promise<CrewResult>;

export const makeHandle = (call: SetCrewMemberRoles) =>
  crewHandler({ name: "set-crew-member-roles", perHour: MAX_CREW_CALLS_PER_HOUR, schema, call, answer: (r) => ({ roleIds: r.roleIds }) });
