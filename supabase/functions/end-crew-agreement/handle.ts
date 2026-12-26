// end-crew-agreement: Afspraak beeindigen (J10 3, ARCHITECTUUR 3.107). A confirmed agreement holds until the day
// before `from`; the other side gets mail.crew.agreementEnding with that last day.
import { z } from "zod";
import { type CrewResult, MAX_CREW_CALLS_PER_HOUR, crewHandler } from "../_shared/crew.ts";

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

/** from: the first day it no longer holds, today at the earliest (end_crew_agreement). */
export const schema = z.object({ agreementId: z.string().uuid(), from: day });

export type EndCrewAgreement = (actor: string, input: z.infer<typeof schema>) => Promise<CrewResult>;

export const makeHandle = (call: EndCrewAgreement) =>
  crewHandler({ name: "end-crew-agreement", perHour: MAX_CREW_CALLS_PER_HOUR, schema, call, answer: () => ({}) });
