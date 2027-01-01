// confirm-planning: Vastleggen in Inplannen (ARCHITECTUUR 3.197, FLOWS PL-1 5). Until then a place is voorlopig and
// nobody hears anything. With assignmentIds only those places become firm and only those people hear it; without,
// Iedereen vastleggen: everyone still voorlopig, and whoever said yes and stands nowhere hears that he is not
// needed. Whoever was firm already gets no second message. A zzp'er placed from Uitvragen gets his job, accepted,
// with a mail to it (mail.ask.approved), and then the documents to sign; his dossier follows.
import { z } from "zod";
import { askApprovedMail } from "../_shared/mail/askMails.ts";
import type { ShiftLine } from "../_shared/mail/planningMails.ts";
import { type PlanningResult, planningHandler } from "../_shared/planning.ts";
import { requestSignatures, type SignatureDeps } from "../_shared/signatures.ts";
import { newToken } from "../_shared/token.ts";

// Vastleggen per person calls this too, so a big project made firm person by person stays under it.
export const MAX_CONFIRMS_PER_HOUR = 300;

export const schema = z.object({
  projectId: z.string().uuid(),
  assignmentIds: z.array(z.string().uuid()).min(1).max(500).optional(),
});

/** A job that Vastleggen accepted, as confirm_planning (0134) gives it. */
interface Job {
  bookingId: string;
  created: boolean;
  email: string | null;
  orgName: string;
  projectName: string;
  shifts: ShiftLine[];
}

export type ConfirmPlanning = (actor: string, input: z.infer<typeof schema>) => Promise<PlanningResult>;

const count = (value: unknown) => (typeof value === "number" ? value : 0);
const jobsOf = (result: PlanningResult) => (Array.isArray(result.jobs) ? (result.jobs as Job[]) : []);

export const makeHandle = (call: ConfirmPlanning, signing: Omit<SignatureDeps, "send"> & { newToken?: () => string } = {}) =>
  planningHandler({
    name: "confirm-planning",
    perHour: MAX_CONFIRMS_PER_HOUR,
    schema,
    call,
    answer: (r) => ({ confirmed: count(r.confirmed), noTerms: count(r.noTerms), notNeeded: count(r.notNeeded) }),
    mails: (origin, result) =>
      jobsOf(result).flatMap((job) =>
        job.email ? [askApprovedMail(origin, job.email, job.bookingId, job.orgName, job.projectName, job.shifts)] : []),
    after: (origin, result, deps) => {
      const created = jobsOf(result).filter((job) => job.created).map((job) => job.bookingId);
      if (created.length === 0) return Promise.resolve(0);
      return requestSignatures(created, origin, { ...signing, send: deps.send }, signing.newToken ?? newToken);
    },
  });
