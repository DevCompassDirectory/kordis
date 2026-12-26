// The availability of a person in the network (E12 5): a small calendar for the coming four weeks, per day
// only whether he can be asked. Never why, never for whom he works then (F5 7, ARCHITECTUUR 3.82).
import { useQuery } from "@tanstack/react-query";
import { addDays, today as todayOf } from "~/core/i18n/format";
import "~/core/i18n/network";
import { useText } from "~/core/i18n/useText";
import { AvailabilityStrip } from "~/core/patterns";
import { Card, Skeleton } from "~/core/ui";
import { fetchAvailability } from "~/modules/network/network";

/** Four weeks from today. */
export const personWeeks = 4;

export function AvailabilityBlock({
  connectionId,
  name,
}: {
  connectionId: string;
  name: string;
}) {
  const text = useText();
  const from = todayOf();
  const to = addDays(from, personWeeks * 7 - 1);
  const days = useQuery({
    queryKey: ["networkAvailability", connectionId, from],
    queryFn: () => fetchAvailability([connectionId], from, to),
  });
  const list = days.data?.get(connectionId) ?? [];
  // No days: the database gives none to whom may not see them, such as a project lead without a job of
  // his on this person. Then there is no block.
  if (days.isSuccess && list.length === 0) return null;
  return (
    <Card title={text("person.availability.title")}>
      <div data-block="availability">
        {days.isPending ? (
          <div aria-hidden="true">
            <Skeleton shape="row" />
          </div>
        ) : days.isError ? (
          <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
            {text("common.state.failed.body")}
          </p>
        ) : (
          <AvailabilityStrip days={list} name={name} />
        )}
      </div>
    </Card>
  );
}
