// end-crew-supplier: Intrekken, Dit is niet voor ons and De relatie beeindigen (J10 4, ARCHITECTUUR 3.107), from
// either side. Requests that run, stay; an open proposal is withdrawn. No notification and no mail: the page shows
// relation.ended.notice.
import { z } from "zod";
import { type CrewResult, MAX_CREW_CALLS_PER_HOUR, crewHandler } from "../_shared/crew.ts";

export const schema = z.object({ connectionId: z.string().uuid() });

export type EndCrewSupplier = (actor: string, input: z.infer<typeof schema>) => Promise<CrewResult>;

export const makeHandle = (call: EndCrewSupplier) =>
  crewHandler({ name: "end-crew-supplier", perHour: MAX_CREW_CALLS_PER_HOUR, schema, call, answer: () => ({}) });
