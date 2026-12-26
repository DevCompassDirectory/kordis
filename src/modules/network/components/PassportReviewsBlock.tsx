// Terugblik van andere opdrachtgevers on E12 (E12 10, F1 10, P.16): what companies said about his work, when he
// shows it on his passport and shares his passport with this company. Without the name of a company, a project or
// a date: reviews_for_profile gives none of them. No average and no count, the choices are words.
import "~/core/i18n/network";
import "~/core/i18n/review";
import { useText } from "~/core/i18n/useText";
import { ReviewAnswers } from "~/core/patterns";
import { Card } from "~/core/ui";
import type { PassportReview } from "~/modules/network/network";

export function PassportReviewsBlock({
  name,
  reviews,
}: {
  name: string;
  reviews: PassportReview[];
}) {
  const text = useText();
  return (
    <Card title={text("person.passport.reviews.title")} flush>
      <div
        data-passport-reviews=""
        className="flex flex-col divide-y divide-border-subtle"
      >
        <p className="m-0 px-4 py-3 text-[13px] leading-5 text-text-secondary">
          {text("person.passport.reviews.note", { name })}
        </p>
        {reviews.length === 0 ? (
          <p className="m-0 px-4 py-3 text-[14px] leading-[22px] text-text-secondary">
            {text("person.passport.reviews.empty")}
          </p>
        ) : (
          reviews.map((r, index) => (
            <div key={index} data-passport-review="" className="px-4 py-2">
              <ReviewAnswers side="hiring_org" parts={r.parts} note={r.note} />
            </div>
          ))
        )}
      </div>
    </Card>
  );
}
