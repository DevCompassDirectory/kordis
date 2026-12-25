// plan-member: Inplannen, Eigen mensen (J2 4, PL-5, DATABASE 15.2). A medewerker goes on the chosen slots at once:
// no invitation, no dossier. He gets a notification and Je bent ingepland, with his shifts on the project. A clash
// is allowed: the planner decides.
import { z } from "zod";
import { type PlanningResult, planningHandler } from "../_shared/planning.ts";

export const MAX_PLANS_PER_HOUR = 300;

export const schema = z.object({ memberId: z.string().uuid(), slots: z.array(z.object({ shiftId: z.string().uuid(), roleId: z.string().uuid() })).min(1).max(500) });

export type PlanMember = (actor: string, input: z.infer<typeof schema>) => Promise<PlanningResult>;

export const makeHandle = (call: PlanMember) =>
  planningHandler({
    name: "plan-member",
    perHour: MAX_PLANS_PER_HOUR,
    schema,
    call,
    answer: (r) => ({ planned: r.planned }),
  });
