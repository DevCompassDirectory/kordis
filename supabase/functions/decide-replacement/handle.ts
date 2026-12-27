// decide-replacement: Uitnodigen or Dit keer niet on a replacement a zzp'er proposed when he signed off (J2, F4;
// ARCHITECTUUR 3.139). With a session; the database decides who may: owner and planner, or in a chain the zzp'er above
// him (take_replacement, decline_replacement, 0109). Uitnodigen only marks the proposal taken and gives what the panel
// needs to invite him on the shifts still to come; inviting itself goes the way it always goes. Dit keer niet tells
// whoever proposed, with a mail.
import { z } from "zod";
import { type PlanningResult, planningHandler } from "../_shared/planning.ts";

export const MAX_DECISIONS_PER_HOUR = 60;

export const schema = z.object({ proposalId: z.string().uuid(), decision: z.enum(["take", "decline"]) });

export type Input = z.infer<typeof schema>;
export type Rpc = (fn: string, args: Record<string, unknown>) => Promise<PlanningResult>;

export const makeHandle = (rpc: Rpc) =>
  planningHandler({
    name: "decide-replacement",
    perHour: MAX_DECISIONS_PER_HOUR,
    schema,
    call: (actor, input) =>
      rpc(input.decision === "take" ? "take_replacement" : "decline_replacement", { p_actor: actor, p_proposal: input.proposalId }),
    answer: (result) =>
      Array.isArray(result.shifts)
        ? {
            result: "taken",
            connectionId: typeof result.connectionId === "string" ? result.connectionId : null,
            email: result.email,
            name: result.name,
            projectId: result.projectId,
            shifts: result.shifts,
          }
        : { result: "declined" },
  });
