// confirm-planning: Planning bevestigen (J2 4, J3, DATABASE 15.4). Whoever stands on a shift hears that his shifts
// stand, and sees them as Bevestigd in his agenda. Again after a change. A zzp'er waits until his dossier is afgerond
// (P.24, ARCHITECTUUR 3.134): the answer says how many wait.
import { z } from "zod";
import { type PlanningResult, planningHandler } from "../_shared/planning.ts";

export const MAX_CONFIRMS_PER_HOUR = 60;

export const schema = z.object({ projectId: z.string().uuid() });

export type ConfirmPlanning = (actor: string, input: z.infer<typeof schema>) => Promise<PlanningResult>;

export const makeHandle = (call: ConfirmPlanning) =>
  planningHandler({
    name: "confirm-planning",
    perHour: MAX_CONFIRMS_PER_HOUR,
    schema,
    call,
    answer: (r) => ({ waitingDossier: typeof r.waitingDossier === "number" ? r.waitingDossier : 0 }),
  });
