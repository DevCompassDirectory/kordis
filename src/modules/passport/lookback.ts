// Terugblik on the passport (F1 10, P.16): what clients said about his work, and whether he shows it on his
// passport. The list comes from my_reviews (0089), which works out the term, so only what is readable counts as
// received; the parts come from reviews and review_answers, which the row security lets him read only once
// readable. profiles.show_reviews is a setting without a state that he writes straight on his own row, as
// hold_days (DATABASE 15.6).
import { getSupabase } from "~/core/data/supabase";

function client() {
  const c = getSupabase();
  if (!c) throw new Error("Supabase is not configured");
  return c;
}

export interface ReceivedReview {
  bookingId: string;
  orgName: string;
  projectName: string;
  /** The last day of the job: the date of passport.lookback.row. */
  lastDay: string;
  parts: Array<{ part: string; choice: string }>;
  note: string | null;
}

interface MyReviewItem {
  bookingId: string;
  side: string;
  projectName: string;
  otherName: string;
  lastDay: string;
  received: boolean;
}

interface ReviewRow {
  booking_id: string;
  note: string | null;
  review_answers: Array<{ part: string; choice: string }> | null;
}

/** What he received as a zzp'er in his own company, newest first. Two reads: the list, then the parts of it. */
export async function fetchReceivedReviews(
  orgId: string,
): Promise<ReceivedReview[]> {
  const { data, error } = await client().rpc("my_reviews", { p_org: orgId });
  if (error) throw error;
  const items = ((data as unknown as MyReviewItem[] | null) ?? []).filter(
    (i) => i.side === "worker" && i.received,
  );
  if (items.length === 0) return [];
  const { data: rows, error: failed } = await client()
    .from("reviews")
    .select("booking_id, note, review_answers(part, choice)")
    .eq("side", "hiring_org")
    .in(
      "booking_id",
      items.map((i) => i.bookingId),
    );
  if (failed) throw failed;
  const byBooking = new Map(
    ((rows as unknown as ReviewRow[] | null) ?? []).map((r) => [
      r.booking_id,
      r,
    ]),
  );
  return items.flatMap((i) => {
    const row = byBooking.get(i.bookingId);
    if (!row) return [];
    return [
      {
        bookingId: i.bookingId,
        orgName: i.otherName,
        projectName: i.projectName,
        lastDay: i.lastDay,
        parts: row.review_answers ?? [],
        note: row.note,
      },
    ];
  });
}

export async function fetchShowReviews(profileId: string): Promise<boolean> {
  const { data, error } = await client()
    .from("profiles")
    .select("show_reviews")
    .eq("id", profileId)
    .maybeSingle();
  if (error) throw error;
  return Boolean(data?.show_reviews);
}

/** All or nothing (F1 10): one switch for every terugblik. */
export async function setShowReviews(
  profileId: string,
  show: boolean,
): Promise<void> {
  const { error } = await client()
    .from("profiles")
    .update({ show_reviews: show })
    .eq("id", profileId);
  if (error) throw error;
}
