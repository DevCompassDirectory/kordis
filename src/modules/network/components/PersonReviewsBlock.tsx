// Terugblik on E12 (E12 10, J9, P.16): per job that is over what the company gave about his work, and what he gave
// about the company once it is readable. Each job is an item of an Accordion (ARCHITECTUUR 3.102); only what can
// still be filled in stands open, with Invullen to the job in J9. No average, no count, never a colour: the
// choices are words (ReviewAnswers). Read through person_reviews, which gives a project lead nothing.
import { Link } from "react-router";
import "~/core/i18n/network";
import "~/core/i18n/review";
import { formatDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Period, ReviewAnswers } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import {
  Accordion,
  AccordionItem,
  Button,
  Card,
  cx,
  focusRing,
} from "~/core/ui";
import type { PersonReview } from "~/modules/network/network";

export interface PersonReviewsBlockProps {
  name: string;
  reviews: PersonReview[];
}

export function PersonReviewsBlock({ name, reviews }: PersonReviewsBlockProps) {
  const text = useText();
  return (
    <Card
      title={text("person.reviews.title")}
      count={reviews.length > 0 ? reviews.length : undefined}
      flush
      footer={<ReviewsLink label={text("person.reviews.all")} />}
    >
      <div data-person-reviews="" className="flex flex-col">
        <p className="m-0 px-4 py-3 text-[13px] leading-5 text-text-secondary">
          {text("person.reviews.lead", { name })}
        </p>
        {reviews.length === 0 ? (
          <p className="m-0 border-t border-border-subtle px-4 py-3 text-[14px] leading-[22px] text-text-secondary">
            {text("person.reviews.empty")}
          </p>
        ) : (
          // The accordion lies in the card without a frame of its own: its rows run from edge to edge.
          <div className="border-t border-border-subtle [&>ul]:rounded-none [&>ul]:border-0">
            <Accordion>
              {reviews.map((r) => (
                <AccordionItem
                  key={r.bookingId}
                  title={r.projectName}
                  meta={<Period days={{ from: r.startsOn, to: r.endsOn }} />}
                  defaultOpen={r.open && !r.ours}
                >
                  <div
                    data-review={r.bookingId}
                    className="flex flex-col gap-4"
                  >
                    <section className="flex flex-col gap-1">
                      <h4 className="m-0 text-[13px] leading-5 font-medium">
                        {text("person.reviews.ours")}
                      </h4>
                      {r.ours ? (
                        <ReviewAnswers
                          side="hiring_org"
                          parts={r.ours.parts}
                          note={r.ours.note}
                        />
                      ) : r.open ? (
                        <div className="flex flex-col items-start gap-2">
                          <p className="m-0 text-[13px] leading-5 text-text-secondary">
                            {text("person.reviews.open", {
                              date: formatDay(r.until),
                            })}
                          </p>
                          <Button
                            size="sm"
                            href={href("review", { id: r.bookingId })}
                          >
                            {text("person.reviews.give")}
                          </Button>
                        </div>
                      ) : (
                        <p className="m-0 text-[13px] leading-5 text-text-secondary">
                          {text("person.reviews.notGiven")}
                        </p>
                      )}
                    </section>
                    <section className="flex flex-col gap-1">
                      <h4 className="m-0 text-[13px] leading-5 font-medium">
                        {text("person.reviews.theirs", { name })}
                      </h4>
                      {r.theirs ? (
                        <ReviewAnswers
                          side="worker"
                          parts={r.theirs.parts}
                          note={r.theirs.note}
                        />
                      ) : (
                        // Before the term ends nothing says whether he gave: the function gives nothing then.
                        <p
                          data-hidden=""
                          className="m-0 text-[13px] leading-5 text-text-secondary"
                        >
                          {r.open
                            ? text("person.reviews.hidden", {
                                date: formatDay(r.until),
                              })
                            : text("person.reviews.notGiven")}
                        </p>
                      )}
                    </section>
                  </div>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        )}
      </div>
    </Card>
  );
}

/** Naar Terugblik, in the foot of a card, as Alles bekijken on the Startpunt. */
export function ReviewsLink({ label }: { label: string }) {
  return (
    <Link
      to={href("reviews")}
      className={cx(
        "rounded-sm text-[13px] font-medium text-interactive no-underline hover:text-interactive-hover",
        focusRing,
      )}
    >
      {label}
    </Link>
  );
}
