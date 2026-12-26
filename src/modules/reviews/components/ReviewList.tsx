// The rows of one tab of Terugblik (J9 3): per job the project, the other (the name from the card) and the days,
// with the line of that tab. In te vullen has Invullen on the right of the row; a row in Gegeven or Gekregen opens
// the job. Never a choice, a number or a colour in the list (J9 8).
import { formatDay } from "~/core/i18n/format";
import type { TextFunction } from "~/core/i18n/useText";
import { useText } from "~/core/i18n/useText";
import { wholeDates } from "~/core/i18n/wholeDates";
import { href } from "~/core/routing/paths";
import { Button, List, ListRow } from "~/core/ui";
import { periodText } from "~/modules/reviews/components/words";
import type { ReviewRow, ReviewTab } from "~/modules/reviews/reviews";

/** The line of a row, per tab (review.row.*). Gekregen needs none: being there says it is readable. */
export function rowLine(
  text: TextFunction,
  row: ReviewRow,
  tab: ReviewTab,
): string {
  const name = row.otherName ?? "";
  if (tab === "todo")
    return text("review.row.until", { date: formatDay(row.until) });
  if (tab === "given")
    return text(row.readable ? "review.row.readable" : "review.row.notYet", {
      name,
    });
  return "";
}

export function ReviewList({
  rows,
  tab,
}: {
  rows: ReviewRow[];
  tab: ReviewTab;
}) {
  const text = useText();
  return (
    <List
      bare
      columns={["minmax(0,1.4fr)", "minmax(0,1fr)", "minmax(0,1.2fr)", "auto"]}
    >
      {rows.map((row) => {
        const to = href("review", { id: row.bookingId });
        return (
          <ListRow
            key={row.bookingId}
            href={to}
            primary={
              <span
                data-review-row={row.bookingId}
                className="flex min-w-0 flex-col"
              >
                <span className="text-[14px] leading-5 font-medium">
                  {row.projectName}
                </span>
                <span className="text-[12px] leading-[18px] text-text-muted">
                  {row.otherName ?? ""}
                </span>
              </span>
            }
            secondary={[
              <span
                key="days"
                className="text-[13px] leading-5 text-text-secondary"
              >
                {wholeDates(periodText(text, row.startsOn, row.endsOn))}
              </span>,
              <span
                key="line"
                className="text-[13px] leading-5 text-text-secondary"
              >
                {wholeDates(rowLine(text, row, tab))}
              </span>,
            ]}
            action={
              tab === "todo" ? (
                <Button variant="secondary" size="sm" href={to}>
                  {text("review.row.fill")}
                </Button>
              ) : undefined
            }
          />
        );
      })}
    </List>
  );
}
