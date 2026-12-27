// set-crew-share: In de crew van {orgName}, je naam delen (F9, J13, DATABASE 16.2). Only the zzp'er himself: his name
// and his answer per shift are visible to the clients of that supplier that see its crew. Nothing is mailed.
import { z } from "zod";
import { type CrewResult, MAX_CREW_CALLS_PER_HOUR, crewHandler } from "../_shared/crew.ts";

export const schema = z.object({ crewMemberId: z.string().uuid(), share: z.boolean() });

export type SetCrewShare = (actor: string, input: z.infer<typeof schema>) => Promise<CrewResult>;

export const makeHandle = (call: SetCrewShare) =>
  crewHandler({ name: "set-crew-share", perHour: MAX_CREW_CALLS_PER_HOUR, schema, call, answer: () => ({}) });
