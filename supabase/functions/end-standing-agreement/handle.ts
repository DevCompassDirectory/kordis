// end-standing-agreement: Afspraak beeindigen (E12 4, F9 4, DATABASE 5.9 and 12, ARCHITECTUUR 3.66). With
// a session only, by either side. It holds for new jobs; jobs that ran under it keep their set. The other
// side gets a mail.
import { z } from "zod";
import { type AgreementDeps, type AgreementResult, handleAgreement } from "../_shared/agreement.ts";
import { termsEndedMail } from "../_shared/mail/termsMails.ts";

export interface Ended extends AgreementResult {
  actor_name: string | null;
}

export type Deps = AgreementDeps<Ended>;

export const schema = z.object({ agreementId: z.string().uuid() });
export type EndInput = z.infer<typeof schema>;

export const handle = (request: Request, deps: Deps) =>
  handleAgreement(request, deps, "end-standing-agreement", schema, (site, to, r) =>
    termsEndedMail(site, to, r.actor_name ?? "", r.recipient_side!, r.connection_id!),
  );
