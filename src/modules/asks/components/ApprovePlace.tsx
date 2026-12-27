// A yes on a place that waits for the akkoord (J2 3, U.7): the name, Voorlopig, his own times when he can on other
// times, how long the akkoord can, and for owner and planner his terms with where they come from. A box picks the
// place for Akkoord geven in the bar; Akkoord does this place at once, and the menu has Dit keer niet. The project lead
// sees who stands with Wacht op akkoord van de planner, without terms and without buttons. A lapsed yes stays a week
// with Vervallen op {date}, without Akkoord: its shifts are free again.
import "~/core/i18n/ask";
import { formatDay, formatTime } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { TermsSummary } from "~/core/patterns/terms/TermsSummary";
import { Avatar, Button, Checkbox, Dropdown, Pill } from "~/core/ui";
import { daysLeftText, type Provisional } from "~/modules/asks/approve";

export interface ApprovePlaceProps {
  answer: Provisional;
  /** Owner or planner. */
  manager: boolean;
  /** The shift, for the label of the box. */
  shiftName: string;
  selected: boolean;
  onToggle: (on: boolean) => void;
  onApprove: () => void;
  onNotThisTime: () => void;
  now?: Date;
}

export function ApprovePlace({
  answer,
  manager,
  shiftName,
  selected,
  onToggle,
  onApprove,
  onNotThisTime,
  now,
}: ApprovePlaceProps) {
  const text = useText();
  const left = daysLeftText(answer.validUntil, now);
  const sourceKey =
    answer.terms?.source === "agreement"
      ? "ask.approve.terms.agreement"
      : "ask.approve.terms.own";
  return (
    <li
      data-provisional={answer.responseId}
      data-lapsed={answer.lapsed ? "" : undefined}
      className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-3 gap-y-2 py-2 sm:grid-cols-[auto_minmax(0,1fr)_auto]"
    >
      <Avatar name={answer.name} size="sm" tone="sky" />
      <span className="flex min-w-0 flex-col gap-1">
        <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
          {manager && !answer.lapsed ? (
            <Checkbox
              name={`approve-${answer.responseId}`}
              checked={selected}
              onChange={onToggle}
            >
              <span className="text-[14px] leading-5 font-medium text-text-primary">
                <span aria-hidden="true">{answer.name}</span>
                <span className="sr-only">
                  {text("ask.approve.select", {
                    name: answer.name,
                    shift: shiftName,
                  })}
                </span>
              </span>
            </Checkbox>
          ) : (
            <span className="truncate text-[14px] leading-5 font-medium text-text-primary">
              {answer.name}
            </span>
          )}
          {!answer.lapsed && (
            <Pill tone="sky">{text("ask.approve.provisional")}</Pill>
          )}
        </span>
        {answer.lapsed ? (
          <span
            data-lapsed-on=""
            className="text-[12px] leading-4 text-text-secondary"
          >
            {text("ask.approve.lapsed", {
              date: formatDay(answer.lapsedOn ?? answer.validUntil),
            })}
          </span>
        ) : manager ? (
          <span
            data-days-left=""
            className="text-[12px] leading-4 text-text-secondary"
          >
            {text(left.key, left.values)} ·{" "}
            {text("ask.approve.until", { date: formatDay(answer.validUntil) })}
          </span>
        ) : (
          <span
            data-waiting-planner=""
            className="text-[12px] leading-4 text-text-secondary"
          >
            {text("ask.approve.waitingPlanner")}
          </span>
        )}
        {answer.startsAt && answer.endsAt && !answer.lapsed && (
          <span
            data-own-times=""
            className="text-[12px] leading-4 text-text-secondary"
          >
            {text("ask.approve.times", {
              start: formatTime(answer.startsAt),
              end: formatTime(answer.endsAt),
            })}
          </span>
        )}
        {manager && answer.terms && !answer.lapsed && (
          <span
            data-terms-source={answer.terms.source}
            className="mt-1 flex flex-col gap-1 rounded-md bg-surface-sunken px-3 py-2"
          >
            <span className="text-[12px] leading-4 font-medium text-text-secondary">
              {text(sourceKey)}
            </span>
            <TermsSummary terms={answer.terms.values} density="headline" />
          </span>
        )}
      </span>
      {manager && !answer.lapsed && (
        <span className="col-start-2 flex items-center gap-2 sm:col-start-3 sm:row-start-1 sm:justify-end">
          <Button size="sm" onClick={onApprove}>
            {text("ask.approve.one")}
          </Button>
          <Dropdown
            align="end"
            trigger={
              <>
                <span aria-hidden="true" className="text-[16px] leading-none">
                  ⋯
                </span>
                <span className="sr-only">{text("team.slot.menu")}</span>
              </>
            }
            buttonClassName={menuButton}
            items={[
              {
                label: text("ask.approve.notThisTime"),
                onSelect: onNotThisTime,
                danger: true,
              },
            ]}
          />
        </span>
      )}
    </li>
  );
}

/** The ⋯ of a row, as in SlotRow: quiet, as large as a small button. */
const menuButton =
  "inline-flex h-7 items-center rounded-sm border border-transparent px-2 text-[12px] font-medium text-text-secondary hover:bg-surface-sunken hover:text-text-primary";
