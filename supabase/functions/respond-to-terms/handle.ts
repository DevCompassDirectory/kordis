// respond-to-terms: Akkoord and Afwijzen on a proposal for a standing agreement (E12 4, F9 4, DATABASE
// 5.9 and 12, ARCHITECTUUR 3.66). Iets anders voorstellen is propose-terms. With a session only, by the
// other side than the one who proposed. Akkoord sends the proposer a mail; afwijzen only a notification.
import { z } from "zod";
import { type AgreementDeps, type AgreementResult, handleAgreement } from "../_shared/agreement.ts";
import { termsAgreedMail } from "../_shared/mail/termsMails.ts";

export interface Responded extends AgreementResult {
  responder_name: string | null;
}

export type Deps = AgreementDeps<Responded>;

export const schema = z.object({ proposalId: z.string().uuid(), action: z.enum(["accept", "decline"]) });
export type RespondInput = z.infer<typeof schema>;

export const handle = (request: Request, deps: Deps) =>
  handleAgreement(request, deps, "respond-to-terms", schema, (site, to, r) =>
    termsAgreedMail(site, to, r.responder_name ?? "", r.recipient_side!, r.connection_id!),
  );
