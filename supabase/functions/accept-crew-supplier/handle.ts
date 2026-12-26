// accept-crew-supplier: Accepteren at Mijn opdrachtgevers (J10 4, ARCHITECTUUR 3.107), by owner or planner of the
// supplier with Crew leveren aan. The company that hires hears it and gets mail.crew.supplierAccepted.
// supplierOrgId is only for a relation made by mail, after the pilot.
import { z } from "zod";
import { type CrewResult, MAX_CREW_CALLS_PER_HOUR, crewHandler } from "../_shared/crew.ts";

export const schema = z.object({ connectionId: z.string().uuid(), supplierOrgId: z.string().uuid().optional() });

export type AcceptCrewSupplier = (actor: string, input: z.infer<typeof schema>) => Promise<CrewResult>;

export const makeHandle = (call: AcceptCrewSupplier) =>
  crewHandler({ name: "accept-crew-supplier", perHour: MAX_CREW_CALLS_PER_HOUR, schema, call, answer: () => ({}) });
