// propose-terms: Afspraak invullen, Iets anders voorstellen, Mijn voorwaarden aanbieden and Vervangen
// (E12 4, F9 4, DATABASE 5.9 and 12, ARCHITECTUUR 3.66). With a session only. The database checks the side,
// the turn and the values, and makes a new set every time: a set never changes. The other side gets a mail.
import { z } from "zod";
import { type AgreementDeps, type AgreementResult, handleAgreement } from "../_shared/agreement.ts";
import { termsProposedMail } from "../_shared/mail/termsMails.ts";

export interface Proposed extends AgreementResult {
  sender_name: string | null;
}

export type Deps = AgreementDeps<Proposed>;

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
export const termsValues = z.record(z.string(), z.union([z.string(), z.number(), z.boolean(), z.null()]));

export const schema = z
  .object({
    connectionId: z.string().uuid().optional(),
    agreementId: z.string().uuid().optional(),
    name: z.string().trim().max(80).optional(),
    effectiveFrom: day.optional(),
    terms: termsValues.optional(),
    ownTermsId: z.string().uuid().optional(),
    supersedesId: z.string().uuid().optional(),
    note: z.string().trim().max(2000).optional(),
  })
  .refine((v) => Boolean(v.connectionId) !== Boolean(v.agreementId), { path: ["connectionId"] })
  .refine((v) => Boolean(v.terms) !== Boolean(v.ownTermsId), { path: ["terms"] });

export type ProposeInput = z.infer<typeof schema>;

export const handle = (request: Request, deps: Deps) =>
  handleAgreement(request, deps, "propose-terms", schema, (site, to, r) =>
    termsProposedMail(site, to, r.sender_name ?? "", r.recipient_side!, r.connection_id!),
  );
