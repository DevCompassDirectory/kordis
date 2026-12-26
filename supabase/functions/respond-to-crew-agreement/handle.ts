// respond-to-crew-agreement: Bevestigen or Afwijzen (J10 3, ARCHITECTUUR 3.107), by the side that did not make the
// last proposal. Confirmed, both sides get mail.crew.agreementConfirmed; afwijzen has no notification and no mail.
import { z } from "zod";
import { type CrewResult, MAX_CREW_CALLS_PER_HOUR, crewHandler } from "../_shared/crew.ts";

export const schema = z.object({ agreementId: z.string().uuid(), accept: z.boolean() });

export type RespondToCrewAgreement = (actor: string, input: z.infer<typeof schema>) => Promise<CrewResult>;

export const makeHandle = (call: RespondToCrewAgreement) =>
  crewHandler({ name: "respond-to-crew-agreement", perHour: MAX_CREW_CALLS_PER_HOUR, schema, call, answer: () => ({}) });
