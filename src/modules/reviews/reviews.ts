// J9 Terugblik (P.16): after a job both sides say how the work went, on four fixed parts, in words. Read with
// my_reviews and review_for_booking (0089), which work out the term and what the reader may see, so the app never
// does. What the other side gave comes only once it is readable. Sent with the edge function submit-review. Never a
// number, a grade, an average, a colour or anything from the dossier (J9 8).
import { useQuery } from "@tanstack/react-query";
import { callWithSession } from "~/core/auth/session";
import type { FunctionResult } from "~/core/data/callFunction";
import { getSupabase } from "~/core/data/supabase";

export type ReviewSide = "worker" | "hiring_org";
export type ReviewChoice = "good" | "could_be_better" | "not_good" | "unknown";
export type ReviewState = "none" | "not_yet" | "open" | "closed";
export type ReviewTab = "todo" | "given" | "received";

/** The company says how the work of the zzp'er went; the zzp'er how the company was as a client (J9 3). */
export const companyParts = [
  "result",
  "times",
  "contact",
  "preparation",
] as const;
export const workerParts = [
  "assignment",
  "agreements",
  "contact",
  "site",
] as const;
export type ReviewPart =
  (typeof companyParts)[number] | (typeof workerParts)[number];

/** In this order, as words (TEKSTEN-APP-MPB 3). */
export const choices: readonly ReviewChoice[] = [
  "good",
  "could_be_better",
  "not_good",
  "unknown",
];
export const choiceKeys = {
  good: "review.choice.good",
  could_be_better: "review.choice.couldBeBetter",
  not_good: "review.choice.notGood",
  unknown: "review.choice.unknown",
} as const satisfies Record<ReviewChoice, string>;

export const noteMax = 1000;
export const reviewTabs: readonly ReviewTab[] = ["todo", "given", "received"];

export interface ReviewRow {
  bookingId: string;
  side: ReviewSide;
  projectName: string;
  otherName: string | null;
  startsOn: string;
  endsOn: string;
  lastDay: string;
  until: string;
  open: boolean;
  given: boolean;
  readable: boolean;
  received: boolean;
}

export interface ReviewSideOut {
  parts: Partial<Record<ReviewPart, ReviewChoice>>;
  note: string | null;
  submittedAt: string;
  submittedBy: string | null;
}

export interface Review {
  bookingId: string;
  side: ReviewSide;
  projectId: string;
  projectName: string;
  otherName: string | null;
  /** Only on the company side: the company itself. */
  orgName: string | null;
  roles: string[];
  startsOn: string;
  endsOn: string;
  lastDay: string | null;
  until: string | null;
  state: ReviewState;
  readable: boolean;
  mine: ReviewSideOut | null;
  theirs: ReviewSideOut | null;
}

async function rpc<T>(name: string, args: Record<string, unknown>): Promise<T> {
  const client = getSupabase();
  if (!client) throw new Error("Supabase is not configured");
  const { data, error } = await client.rpc(name as never, args as never);
  if (error) throw error;
  return data as T;
}

export const reviewKeys = {
  all: ["reviews"] as const,
  list: (orgId: string | null) => ["reviews", "list", orgId] as const,
  one: (bookingId: string | undefined) =>
    ["reviews", "one", bookingId] as const,
};

/** The list for the active party: the company side, or the zzp'er himself. Null without a reader. */
export async function fetchMyReviews(
  orgId: string,
): Promise<ReviewRow[] | null> {
  return rpc<ReviewRow[] | null>("my_reviews", { p_org: orgId });
}

/** One job, or null when the reader may not see it. */
export async function fetchReview(bookingId: string): Promise<Review | null> {
  return rpc<Review | null>("review_for_booking", { p_booking: bookingId });
}

export function useMyReviews(orgId: string | null) {
  return useQuery({
    queryKey: reviewKeys.list(orgId),
    queryFn: () => fetchMyReviews(orgId!),
    enabled: orgId !== null,
  });
}

export function useReview(bookingId: string | undefined) {
  return useQuery({
    queryKey: reviewKeys.one(bookingId),
    queryFn: () => fetchReview(bookingId!),
    enabled: bookingId !== undefined,
  });
}

/** Which rows stand in a tab (J9 3). In te vullen: nothing given and the term runs. Gekregen: readable and given. */
export function inTab(row: ReviewRow, tab: ReviewTab): boolean {
  switch (tab) {
    case "todo":
      return !row.given && row.open;
    case "given":
      return row.given;
    case "received":
      return row.received;
  }
}

/** Newest first, as my_reviews already gives them; the order is never on what was given (J9 8). */
export function splitTabs(rows: ReviewRow[]): Record<ReviewTab, ReviewRow[]> {
  return {
    todo: rows.filter((r) => inTab(r, "todo")),
    given: rows.filter((r) => inTab(r, "given")),
    received: rows.filter((r) => inTab(r, "received")),
  };
}

/** The tab the page opens on: In te vullen when something waits, otherwise Gegeven. */
export function firstTab(split: Record<ReviewTab, ReviewRow[]>): ReviewTab {
  return split.todo.length > 0
    ? "todo"
    : split.given.length > 0
      ? "given"
      : split.received.length > 0
        ? "received"
        : "todo";
}

/** ?tab= in the address. */
export function tabFromAddress(value: string | null): ReviewTab | null {
  return reviewTabs.includes(value as ReviewTab) ? (value as ReviewTab) : null;
}

export function partsOf(side: ReviewSide): readonly ReviewPart[] {
  return side === "hiring_org" ? companyParts : workerParts;
}

export type Answers = Partial<Record<ReviewPart, ReviewChoice>>;

/** The parts without a choice: each one asks one (J9 3). */
export function missingParts(side: ReviewSide, answers: Answers): ReviewPart[] {
  return partsOf(side).filter((part) => !answers[part]);
}

/** What the page can show: the form, what was given, or only a line (J9 5). */
export type ReviewView = "none" | "not_yet" | "form" | "given" | "closed";

export function viewOf(review: Pick<Review, "state" | "mine">): ReviewView {
  if (review.state === "none") return "none";
  if (review.state === "not_yet") return "not_yet";
  if (review.mine) return "given";
  return review.state === "open" ? "form" : "closed";
}

/** What the other side gave, or why it is not there: not readable yet, or he gave nothing. */
export type TheirsView = "shown" | "pending" | "none";

export function theirsOf(
  review: Pick<Review, "readable" | "theirs" | "state">,
): TheirsView {
  if (review.theirs) return "shown";
  return review.readable || review.state === "closed" ? "none" : "pending";
}

export type SubmitOutcome = "ok" | "okBoth" | "already" | "closed" | "failed";

interface SubmitData {
  code?: string;
  readable?: boolean;
}

/**
 * submit-review answers with a code from submit_review: ok (with readable when the other side also gave), already,
 * closed, not_allowed, no_review, not_yet or invalid. Whether it comes as data or as an error, the page gets one of
 * these outcomes; anything else counts as not sent, and what was chosen stays.
 */
export function submitOutcome(
  result: FunctionResult<SubmitData>,
): SubmitOutcome {
  const code = result.ok
    ? (result.data?.code ?? "ok")
    : (result.error.reason ?? result.error.code);
  if (code === "ok")
    return result.ok && result.data?.readable ? "okBoth" : "ok";
  if (code === "already") return "already";
  if (code === "closed") return "closed";
  return "failed";
}

export async function submitReview(
  bookingId: string,
  answers: Answers,
  note: string,
): Promise<SubmitOutcome> {
  const result = await callWithSession<SubmitData>("submit-review", {
    bookingId,
    answers,
    note: note.trim(),
  });
  return submitOutcome(result);
}
