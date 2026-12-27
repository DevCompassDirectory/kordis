// answer-shifts: the answers on shifts (D2, F4, G1, J2; BOUWPLAN P.10, ARCHITECTUUR 3.103). One function for the
// small steps around a shift, each one write function in the database that decides who may:
// - answer: the zzp'er ticks the shifts he does and unticks the rest (answer_booking_shifts), before accepting or
//   for shifts added later;
// - change: Akkoord or Kan ik niet on one changed shift (answer_shift_change);
// - propose: other days or times (propose_shift_times);
// - respond: Akkoord or Afwijzen on a proposal of the other side (respond_to_shift_proposal);
// - counter: the planner answers a proposal of the zzp'er with other times (counter_shift_proposal, 0095);
// - signOff: afmelden for one or more shifts, without a reason, and with a replacement he proposes, a name and an
//   address (sign_off, 0109);
// - keep: Plek houden on a shift that began without an answer (keep_assignment).
// A job of a zzp'er under a crew request (0085) goes the same way: the database hands answer and change to
// answer_crew_job_shifts. Saying no to every shift of a job that is only sent declines the job: declined true, and
// the supplier gets mail.crew.jobDeclined (crew_request_mail_rows).
import { z } from "zod";
import { type PlanningResult, planningHandler } from "../_shared/planning.ts";

export const MAX_ANSWERS_PER_HOUR = 200;

const id = z.string().uuid();
const ids = z.array(id).max(200);
const timesLine = z.object({ shiftId: id, kind: z.literal("times"), starts: z.string().datetime({ offset: true }), ends: z.string().datetime({ offset: true }) });
const line = z.discriminatedUnion("kind", [
  timesLine,
  z.object({ shiftId: id, kind: z.literal("cannot") }),
  z.object({ shiftId: id, kind: z.literal("extra") }),
  z.object({ kind: z.literal("day"), day: z.string().date(), starts: z.string().datetime({ offset: true }), ends: z.string().datetime({ offset: true }) }),
]);

/** Whom he proposes when he signs off (0109): a name and an address, nothing else (ARCHITECTUUR 3.139). */
const proposal = z.object({ name: z.string().trim().min(1).max(200), email: z.string().trim().toLowerCase().email().max(320) });

export const schema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("answer"), bookingId: id, accept: ids, decline: ids }),
  z.object({ action: z.literal("change"), assignmentId: id, accept: z.boolean() }),
  z.object({ action: z.literal("propose"), bookingId: id, lines: z.array(line).min(1).max(200) }),
  z.object({ action: z.literal("respond"), proposalId: id, accept: z.boolean() }),
  z.object({ action: z.literal("counter"), proposalId: id, lines: z.array(timesLine).min(1).max(200) }),
  z.object({ action: z.literal("signOff"), assignmentIds: z.array(id).min(1).max(200), proposal: proposal.optional() }),
  z.object({ action: z.literal("keep"), assignmentId: id }),
]);

export type Input = z.infer<typeof schema>;
export type Rpc = (fn: string, args: Record<string, unknown>) => Promise<PlanningResult>;

/** The write function and its arguments for an action. */
export function callFor(actor: string, input: Input): [string, Record<string, unknown>] {
  switch (input.action) {
    case "answer":
      return ["answer_booking_shifts", { p_actor: actor, p_booking: input.bookingId, p_accept: input.accept, p_decline: input.decline }];
    case "change":
      return ["answer_shift_change", { p_actor: actor, p_assignment: input.assignmentId, p_accept: input.accept }];
    case "propose":
      return ["propose_shift_times", { p_actor: actor, p_booking: input.bookingId, p_lines: input.lines }];
    case "respond":
      return ["respond_to_shift_proposal", { p_actor: actor, p_proposal: input.proposalId, p_accept: input.accept }];
    case "counter":
      return ["counter_shift_proposal", { p_actor: actor, p_proposal: input.proposalId, p_lines: input.lines }];
    case "signOff":
      return ["sign_off", { p_actor: actor, p_assignments: input.assignmentIds, ...(input.proposal ? { p_proposal: input.proposal } : {}) }];
    case "keep":
      return ["keep_assignment", { p_actor: actor, p_assignment: input.assignmentId }];
  }
}

export const makeHandle = (rpc: Rpc) =>
  planningHandler({
    name: "answer-shifts",
    perHour: MAX_ANSWERS_PER_HOUR,
    schema,
    call: (actor, input) => rpc(...callFor(actor, input)),
    answer: (result) => ({
      ...(typeof result.proposalId === "string" ? { proposalId: result.proposalId } : {}),
      ...(result.declined === true ? { declined: true } : {}),
    }),
  });
