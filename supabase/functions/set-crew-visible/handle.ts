// set-crew-visible: Mijn crew zichtbaar voor deze opdrachtgever (J10, DATABASE 16.2). Owner or planner of the supplier.
// The company then sees per shift how many of the crew can, and the names of crew in service and of zzp'ers in the
// crew who agreed themselves. Nothing is mailed.
import { z } from "zod";
import { type CrewResult, MAX_CREW_CALLS_PER_HOUR, crewHandler } from "../_shared/crew.ts";

export const schema = z.object({ supplierConnectionId: z.string().uuid(), visible: z.boolean() });

export type SetCrewVisible = (actor: string, input: z.infer<typeof schema>) => Promise<CrewResult>;

export const makeHandle = (call: SetCrewVisible) =>
  crewHandler({ name: "set-crew-visible", perHour: MAX_CREW_CALLS_PER_HOUR, schema, call, answer: () => ({}) });
