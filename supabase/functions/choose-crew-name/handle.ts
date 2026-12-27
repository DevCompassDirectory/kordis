// choose-crew-name: Akkoord geven op een naam van een leverancier in Inplannen (J2, U.9, DATABASE 16.9). With a session,
// owner or planner. The name takes the place only now, and only on an open place (choose_crew_name_as). No mail: the
// supplier sees it at the request. Dit keer niet on a name is withdraw-crew-slot.
import { z } from "zod";
import { type CrewResult, MAX_CREW_ASSIGNS_PER_HOUR, crewHandler } from "../_shared/crew.ts";

export const schema = z.object({ assignmentId: z.string().uuid() });

export type ChooseCrewName = (actor: string, input: z.infer<typeof schema>) => Promise<CrewResult>;

/** The database answers a conflict with its reason; the shared handler reads the reason as the code. */
export const asCrewResult = (result: CrewResult): CrewResult =>
  result?.code === "conflict" && typeof result.reason === "string" ? { ...result, code: result.reason } : result;

export const makeHandle = (call: ChooseCrewName) =>
  crewHandler({
    name: "choose-crew-name",
    perHour: MAX_CREW_ASSIGNS_PER_HOUR,
    schema,
    call: async (actor, input) => asCrewResult(await call(actor, input)),
    answer: (r) => ({ assignmentId: r.assignmentId, shiftId: r.shiftId }),
  });
