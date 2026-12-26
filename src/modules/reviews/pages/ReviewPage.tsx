// J9 Terugblik on one job, /terugblik/:id with the id of the job (P.16). The job, the four fixed parts as a choice
// in words, a note, and Terugblik versturen after a confirmation. After that it cannot change. What the other side
// wrote is read once both gave, or once the term is over (J9 5); before that not even whether he gave. Never
// anything from the dossier, no colour, no number (J9 8). On failure what was chosen and written stays.
import "~/core/i18n/review";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useParams } from "react-router";
import { fetchProfile } from "~/core/auth/account";
import { useSession } from "~/core/auth/session";
import { formatDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { wholeDates } from "~/core/i18n/wholeDates";
import { PageShell } from "~/core/layout";
import { href } from "~/core/routing/paths";
import {
  Card,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  InlineNotice,
  Skeleton,
  useToast,
} from "~/core/ui";
import { ReviewForm } from "~/modules/reviews/components/ReviewForm";
import {
  ReviewGiven,
  TheirsLine,
} from "~/modules/reviews/components/ReviewGiven";
import { periodText } from "~/modules/reviews/components/words";
import {
  type Answers,
  missingParts,
  noteMax,
  type Review,
  type ReviewPart,
  reviewKeys,
  type SubmitOutcome,
  submitReview,
  theirsOf,
  useReview,
  viewOf,
} from "~/modules/reviews/reviews";

export default function ReviewPage() {
  const text = useText();
  const { id } = useParams();
  const review = useReview(id);
  const back = { label: text("review.back"), href: href("reviews") };

  if (review.isError) {
    return (
      <PageShell title={null} back={back} primaryAction={null} width="content">
        <ErrorState
          title={text("common.state.failed.title")}
          body={text("common.state.failed.body")}
          onRetry={() => void review.refetch()}
        />
      </PageShell>
    );
  }
  if (review.isPending) {
    return (
      <PageShell title={null} back={back} primaryAction={null} width="content">
        <div aria-hidden="true" className="flex flex-col gap-4">
          <Skeleton shape="card" />
          <Skeleton shape="card" />
        </div>
      </PageShell>
    );
  }
  // Null: the job does not exist, or the reader may not see it (TEKSTEN-APP-MPB 3).
  if (!review.data) {
    return (
      <PageShell
        title={text("review.title")}
        back={back}
        primaryAction={null}
        width="content"
      >
        <Card>
          <EmptyState title={text("common.error.notFound")} />
        </Card>
      </PageShell>
    );
  }
  return <ReviewJob key={review.data.bookingId} review={review.data} />;
}

/** The facts of the job on one line: with whom, as what, and the days (J9 3). */
function subtitleOf(text: ReturnType<typeof useText>, review: Review): string {
  return [
    review.otherName
      ? text("review.job.with", { name: review.otherName })
      : null,
    review.roles.length > 0
      ? text("review.job.role", { role: review.roles.join(", ") })
      : null,
    periodText(text, review.startsOn, review.endsOn),
  ]
    .filter(Boolean)
    .join(" · ");
}

function ReviewJob({ review }: { review: Review }) {
  const text = useText();
  const toast = useToast();
  const queryClient = useQueryClient();
  const session = useSession();
  const userId = session.status === "signed_in" ? session.userId : null;
  const profile = useQuery({
    queryKey: ["profile", userId],
    queryFn: () => fetchProfile(userId!),
    enabled: userId !== null && review.side === "hiring_org",
  });
  const [answers, setAnswers] = useState<Answers>({});
  const [note, setNote] = useState("");
  const [tried, setTried] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [outcome, setOutcome] = useState<SubmitOutcome | null>(null);
  const [sentHere, setSentHere] = useState(false);

  const name = review.otherName ?? "";
  const until = review.until ? formatDay(review.until) : "";
  const view = viewOf(review);
  const missing = tried ? missingParts(review.side, answers) : [];
  const back = { label: text("review.back"), href: href("reviews") };

  const send = () => {
    setTried(true);
    if (missingParts(review.side, answers).length > 0 || note.length > noteMax)
      return;
    setOutcome(null);
    setConfirming(true);
  };

  const confirm = async () => {
    const result = await submitReview(review.bookingId, answers, note);
    setOutcome(result);
    if (result === "failed") return;
    if (result === "ok" || result === "okBoth") {
      setSentHere(true);
      toast.confirm(
        text(
          result === "okBoth" ? "review.submit.doneBoth" : "review.submit.done",
          { name },
        ),
      );
    }
    await queryClient.invalidateQueries({ queryKey: reviewKeys.all });
  };

  // Who sent it himself reads Jouw terugblik; a colleague at the company reads De terugblik van {orgName}.
  const ownName = profile.data
    ? `${profile.data.firstName} ${profile.data.lastName}`.trim()
    : null;
  const mineIsOwn =
    review.side === "worker" ||
    sentHere ||
    (ownName !== null && review.mine?.submittedBy === ownName);

  const notice = (): {
    title: string;
    body?: string;
    alert?: boolean;
  } | null => {
    if (outcome === "already")
      return {
        title: text("review.error.already", { orgName: review.orgName ?? "" }),
      };
    if (outcome === "closed") return { title: text("review.error.closed") };
    switch (view) {
      case "none":
        return { title: text("review.none") };
      case "not_yet":
        return { title: text("review.notYet") };
      case "closed":
        return { title: text("review.closed", { date: until }) };
      case "form":
        return {
          title: text("review.until", { date: until }),
          body: text("review.hidden", { name, date: until }),
        };
      default:
        return null;
    }
  };
  const shown = notice();

  const theirsTitle = text("review.theirs.title", { name });
  const theirsSide = review.side === "worker" ? "hiring_org" : "worker";
  const theirs = theirsOf(review);
  const theirsBlock =
    theirs === "shown" && review.theirs ? (
      <ReviewGiven
        title={theirsTitle}
        side={theirsSide}
        given={review.theirs}
        testId="theirs"
      />
    ) : (
      <TheirsLine
        title={theirsTitle}
        line={text(
          theirs === "none" ? "review.theirs.none" : "review.theirs.pending",
          { name, date: until },
        )}
      />
    );

  return (
    <div data-page="review" data-view={view}>
      <PageShell
        title={text("review.job.title", { projectName: review.projectName })}
        subtitle={subtitleOf(text, review)}
        back={back}
        width="content"
        actionPlacement="form"
        primaryAction={
          view === "form"
            ? { label: text("review.submit"), onClick: send }
            : null
        }
        notice={
          shown ? (
            <InlineNotice
              title={shown.title}
              body={shown.body ? wholeDates(shown.body) : undefined}
            />
          ) : undefined
        }
      >
        <div className="flex flex-col gap-4">
          {view === "form" && (
            <>
              <ReviewForm
                side={review.side}
                otherName={name}
                answers={answers}
                onAnswer={(part: ReviewPart, choice) =>
                  setAnswers((current) => ({ ...current, [part]: choice }))
                }
                note={note}
                onNote={setNote}
                missing={missing}
              />
              {outcome === "failed" && (
                <div role="alert">
                  <InlineNotice
                    variant="alert"
                    title={text("review.submit.failed")}
                  />
                </div>
              )}
            </>
          )}
          {view === "given" && review.mine && (
            <>
              <ReviewGiven
                title={
                  mineIsOwn
                    ? text("review.mine.title")
                    : text("review.ours.title", {
                        orgName: review.orgName ?? "",
                      })
                }
                side={review.side}
                given={review.mine}
                testId="mine"
                footer={
                  <span className="text-[13px] leading-5 text-text-secondary">
                    {wholeDates(
                      text(
                        review.readable
                          ? "review.mine.readable"
                          : "review.mine.notYet",
                        { name, date: until },
                      ),
                    )}
                  </span>
                }
              />
              {theirsBlock}
            </>
          )}
          {view === "closed" && theirsBlock}
        </div>
      </PageShell>
      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        title={text("review.submit.title")}
        body={
          <p className="m-0 text-[14px] leading-[22px]">
            {wholeDates(text("review.submit.body", { name, date: until }))}
          </p>
        }
        confirmVerb={text("review.submit.confirm")}
        onConfirm={confirm}
      />
    </div>
  );
}
