// set-assignment-role: Rol op deze shift (J2 4). Someone with more roles on the project: which one it is on this
// shift. The price stays that of the job. No mail.
import { z } from "zod";
import { type PlanningResult, planningHandler } from "../_shared/planning.ts";

export const MAX_ROLES_PER_HOUR = 300;

export const schema = z.object({ assignmentId: z.string().uuid(), roleId: z.string().uuid() });

export type SetAssignmentRole = (actor: string, input: z.infer<typeof schema>) => Promise<PlanningResult>;

export const makeHandle = (call: SetAssignmentRole) =>
  planningHandler({
    name: "set-assignment-role",
    perHour: MAX_ROLES_PER_HOUR,
    schema,
    call,
    answer: () => ({}),
  });
