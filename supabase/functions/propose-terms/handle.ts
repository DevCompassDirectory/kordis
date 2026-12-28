// propose-terms: Afspraak invullen, Iets anders voorstellen, Mijn voorwaarden aanbieden and Vervangen
// (E12 4, F9 4, DATABASE 5.9 and 12, ARCHITECTUUR 3.66), and Andere afspraken voorstellen at a job (D2 4,
// F4 4, E4.1, ARCHITECTUUR 3.68). With a session only. The database checks the side, the turn and the
// values, and makes a new set every time: a set never changes. The other side gets a mail, never the terms.
import { z } from "zod";
import { type AgreementDeps, type AgreementResult, handleAgreement } from "../_shared/agreement.ts";
import { jobPaths, jobProposalMail, projectTeamUrl } from "../_shared/mail/jobMails.ts";
import { termsProposedMail } from "../_shared/mail/termsMails.ts";

export interface Proposed extends AgreementResult {
  sender_name: string | null;
  /** At a job: who proposed, and the project the mail points to. */
  side?: "hiring_org" | "worker" | null;
  project_id?: string | null;
  project_name?: string | null;
}

export type Deps = AgreementDeps<Proposed>;

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
export const termsValues = z.record(z.string(), z.union([z.string(), z.number(), z.boolean(), z.null()]));

const agreementSchema = z
  .object({
    connectionId: z.string().uuid().optional(),
    agreementId: z.string().uuid().optional(),
    name: z.string().trim().max(80).optional(),
    effectiveFrom: day.optional(),
    terms: termsValues.optional(),
    ownTermsId: z.string().uuid().optional(),
    supersedesId: z.string().uuid().optional(),
    note: z.string().trim().max(2000).optional(),
    /** The work roles it holds for, from the company side; empty is every role (ARCHITECTUUR 3.143). */
    workRoleIds: z.array(z.string().uuid()).max(50).optional(),
  })
  .refine((v) => Boolean(v.connectionId) !== Boolean(v.agreementId), { path: ["connectionId"] })
  .refine((v) => Boolean(v.terms) !== Boolean(v.ownTermsId), { path: ["terms"] });

/** At a job: new values, or for the zzp'er another signed agreement with this company. */
const jobSchema = z
  .object({
    bookingId: z.string().uuid(),
    terms: termsValues.optional(),
    agreementId: z.string().uuid().optional(),
    note: z.string().trim().max(2000).optional(),
  })
  .refine((v) => Boolean(v.terms) !== Boolean(v.agreementId), { path: ["terms"] });

export const schema = z.union([jobSchema, agreementSchema]);

export type ProposeInput = z.infer<typeof schema>;
export const isJob = (input: ProposeInput): input is z.infer<typeof jobSchema> => "bookingId" in input && Boolean(input.bookingId);

export const handle = (request: Request, deps: Deps) =>
  handleAgreement(request, deps, "propose-terms", schema, (site, to, r) => {
    if (r.booking_id) {
      const url = r.side === "worker" ? projectTeamUrl(site, r.project_id ?? "") : `${site}${jobPaths.myJob}${r.booking_id}`;
      return jobProposalMail(site, to, url, r.sender_name ?? "", r.project_name ?? "");
    }
    if (!r.connection_id || !r.recipient_side) return null;
    return termsProposedMail(site, to, r.sender_name ?? "", r.recipient_side, r.connection_id);
  });
