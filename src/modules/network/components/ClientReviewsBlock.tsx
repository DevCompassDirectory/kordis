// Terugblik on F9 (F9 10, J9, P.16): per job with this client that is over what the zzp'er said about the company,
// and what the company said about his work once it is readable. Each job is an item of an Accordion; only what he
// can still fill in stands open, with Invullen to the job in J9. The choices are words, never a colour or a number.
// Read through client_reviews.
import "~/core/i18n/network";
import "~/core/i18n/review";
import { formatDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Period, ReviewAnswers } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import { Accordion, AccordionItem, Button, Card } from "~/core/ui";
import { ReviewsLink } from "~/modules/network/components/PersonReviewsBlock";
import type { ClientReview } from "~/modules/network/network";

export interface ClientReviewsBlockProps {
  orgName: string;
  reviews: ClientReview[];
}

export function ClientReviewsBlock({
  orgName,
  reviews,
}: ClientReviewsBlockProps) {
  const text = useText();
  return (
    <Card
      title={text("client.lookback.title")}
      count={reviews.length > 0 ? reviews.length : undefined}
      flush
      footer={<ReviewsLink label={text("client.lookback.link")} />}
    >
      <div data-client-reviews="" className="flex flex-col">
        <p className="m-0 px-4 py-3 text-[13px] leading-5 text-text-secondary">
          {text("client.lookback.only", { orgName })}
        </p>
        {reviews.length === 0 ? (
          <p className="m-0 border-t border-border-subtle px-4 py-3 text-[14px] leading-[22px] text-text-secondary">
            {text("client.lookback.empty", { orgName })}
          </p>
        ) : (
          <div className="border-t border-border-subtle [&>ul]:rounded-none [&>ul]:border-0">
            <Accordion>
              {reviews.map((r) => (
                <AccordionItem
                  key={r.bookingId}
                  title={r.projectName}
                  meta={<Period days={{ from: r.startsOn, to: r.endsOn }} />}
                  defaultOpen={r.open && !r.given}
                >
                  <div
                    data-review={r.bookingId}
                    className="flex flex-col gap-4"
                  >
                    <section className="flex flex-col gap-1">
                      <h4 className="m-0 text-[13px] leading-5 font-medium">
                        {text("client.lookback.given", { orgName })}
                      </h4>
                      {r.given ? (
                        <ReviewAnswers
                          side="worker"
                          parts={r.given.parts}
                          note={r.given.note}
                        />
                      ) : r.open ? (
                        <div className="flex flex-col items-start gap-2">
                          <p className="m-0 text-[13px] leading-5 text-text-secondary">
                            {text("review.row.until", {
                              date: formatDay(r.until),
                            })}
                          </p>
                          <Button
                            size="sm"
                            href={href("review", { id: r.bookingId })}
                          >
                            {text("review.row.fill")}
                          </Button>
                        </div>
                      ) : (
                        <p className="m-0 text-[13px] leading-5 text-text-secondary">
                          {text("review.closed", { date: formatDay(r.until) })}
                        </p>
                      )}
                    </section>
                    <section className="flex flex-col gap-1">
                      <h4 className="m-0 text-[13px] leading-5 font-medium">
                        {text("client.lookback.received", { orgName })}
                      </h4>
                      {r.received ? (
                        <ReviewAnswers
                          side="hiring_org"
                          parts={r.received.parts}
                          note={r.received.note}
                        />
                      ) : (
                        <p
                          data-hidden=""
                          className="m-0 text-[13px] leading-5 text-text-secondary"
                        >
                          {r.open
                            ? text("client.lookback.hidden", {
                                date: formatDay(r.until),
                              })
                            : text("review.theirs.none", { name: orgName })}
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
