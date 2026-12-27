// One shift of an inquiry of a project at the zzp'er (U.5, D4 4.1, 4.5): the shift with its role, Ja and Nee of the
// same size and Ja, op andere tijden under them with his own start and end. Once sent the line says how it stands,
// with Antwoord aanpassen while the company did not decide. Signed in (F8) it also says what clashes in his diary.
import { useId } from "react";
import { Link } from "react-router";
import { formatDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { ClashMark } from "~/core/patterns";
import { Button, cx, Field, InlineNotice, TimeInput } from "~/core/ui";
import {
  askedTimes,
  type Choice,
  endsNextDay,
  type LineError,
  lineState,
  ownTimes,
  type ShiftChoice,
} from "~/modules/inquiries/askAnswer";
import type { MyItem } from "~/modules/inquiries/inquiries";

const focusWithin =
  "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-solid has-[:focus-visible]:outline-focus-ring";

const errorKey = { times: "askAnswer.error.times", end: "askAnswer.error.end", same: "askAnswer.error.same" } as const;

export interface AnswerShiftLineProps {
  item: MyItem;
  choice: ShiftChoice;
  onChoice: (choice: ShiftChoice) => void;
  /** The choices show: no answer yet, a changed shift, or Antwoord aanpassen. */
  picking: boolean;
  /** He may open the choices again (D4 4.4). */
  canEdit: boolean;
  onEdit: () => void;
  orgName: string;
  /** Shown after a first try to send. */
  error: LineError | null;
  /** A link to the job after akkoord (F4); only in the app. */
  jobHref?: string;
}

export function AnswerShiftLine({ item, choice, onChoice, picking, canEdit, onEdit, orgName, error, jobHref }: AnswerShiftLineProps) {
  const text = useText();
  const labelId = useId();
  const state = lineState(item);
  const asked = askedTimes(item);
  const own = ownTimes(item);
  const time = asked
    ? text(asked.nextDay ? "askAnswer.line.nextDay" : "askAnswer.line.time", { start: asked.start, end: asked.end })
    : text("askAnswer.line.wholeDay");
  const clashes = item.agenda
    ? [
        ...item.agenda.jobs.map((org) => text("askAnswer.agenda.job", { orgName: org })),
        ...(item.agenda.block ? [text("askAnswer.agenda.block")] : []),
        ...item.agenda.holds.map((org) => text("askAnswer.agenda.hold", { orgName: org })),
        ...(item.agenda.own ? [text("askAnswer.agenda.own", { calendar: item.agenda.own })] : []),
      ]
    : [];
  const pick = (value: Choice) => onChoice({ ...choice, choice: value });

  return (
    <li data-line={item.id} data-state={state} className="flex flex-col gap-3 border-t border-border-subtle py-4 first:border-t-0 first:pt-0">
      <div id={labelId} className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-[15px] leading-6">
        <span className="font-semibold text-text-primary tabular-nums">{time}</span>
        {item.shiftName && <span className="text-text-primary">{item.shiftName}</span>}
        <span className="text-text-secondary">{item.roleName}</span>
      </div>

      {clashes.length > 0 && picking && (
        <div data-agenda="" className="flex flex-col gap-0.5">
          {clashes.map((what) => (
            <ClashMark key={what} audience="self" what={what} />
          ))}
        </div>
      )}

      {state === "changed" && <InlineNotice title={text("askAnswer.state.changed", { orgName })} />}

      {picking ? (
        <div className="flex flex-col gap-2">
          <div role="radiogroup" aria-labelledby={labelId} className="grid grid-cols-2 gap-2">
            {(["yes", "no", "times"] as const).map((value) => (
              <label
                key={value}
                className={cx(
                  "flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-md border border-border-subtle bg-surface px-3 py-2 text-[14px] leading-[22px]",
                  "hover:border-border-default hover:bg-surface-sunken",
                  "has-checked:border-interactive has-checked:bg-interactive-subtle",
                  value === "times" && "col-span-2",
                  focusWithin,
                )}
              >
                <input
                  type="radio"
                  name={`ask-${item.id}`}
                  checked={choice.choice === value}
                  onChange={() => pick(value)}
                  className="size-4 flex-none accent-interactive outline-none"
                />
                {text(`askAnswer.option.${value}`)}
              </label>
            ))}
          </div>
          {choice.choice === "times" && (
            <div data-times="" className="flex flex-col gap-2 rounded-md bg-surface-sunken p-3">
              {asked && (
                <p className="m-0 text-[14px] leading-[21px] text-text-secondary">
                  {text("askAnswer.times.asked", { start: asked.start, end: asked.end })}
                </p>
              )}
              <div className="grid grid-cols-2 gap-3">
                <Field label={text("askAnswer.times.start")} error={error === "times" && !choice.start ? text(errorKey.times) : undefined}>
                  <TimeInput name={`start-${item.id}`} value={choice.start} onChange={(start) => onChoice({ ...choice, start })} />
                </Field>
                <Field label={text("askAnswer.times.end")} error={error === "times" && !choice.end ? text(errorKey.times) : undefined}>
                  <TimeInput name={`end-${item.id}`} value={choice.end} onChange={(end) => onChoice({ ...choice, end })} />
                </Field>
              </div>
              {endsNextDay(choice.start, choice.end) && choice.start !== choice.end && (
                <p className="m-0 text-[14px] leading-[21px] text-text-secondary">{text("askAnswer.times.nextDay")}</p>
              )}
              {error && error !== "times" && (
                <p role="alert" className="m-0 text-[14px] leading-[21px] text-danger-fg">
                  {text(errorKey[error])}
                </p>
              )}
            </div>
          )}
        </div>
      ) : (
        <LineStand item={item} orgName={orgName} own={own} jobHref={jobHref} canEdit={canEdit} onEdit={onEdit} />
      )}
    </li>
  );
}

function LineStand({
  item,
  orgName,
  own,
  jobHref,
  canEdit,
  onEdit,
}: {
  item: MyItem;
  orgName: string;
  own: ReturnType<typeof ownTimes>;
  jobHref?: string;
  canEdit: boolean;
  onEdit: () => void;
}) {
  const text = useText();
  const state = lineState(item);
  const r = item.response;
  const lines: string[] = [];
  if (state === "yes") {
    lines.push(text("askAnswer.state.yes", { orgName }));
    if (own) lines.push(text(own.nextDay ? "askAnswer.state.times.nextDay" : "askAnswer.state.times", { start: own.start, end: own.end }));
    if (r?.validUntil) lines.push(text("askAnswer.state.hold", { date: formatDay(r.validUntil) }));
  } else if (state === "no") lines.push(text("askAnswer.state.no"));
  else if (state === "approved") lines.push(text(own ? "askAnswer.state.approved.times" : "askAnswer.state.approved"));
  else if (state === "notThisTime") lines.push(text("askAnswer.state.notThisTime"));
  else if (state === "lapsed" && r?.validUntil) lines.push(text("askAnswer.state.lapsed", { date: formatDay(r.validUntil) }));
  return (
    <div data-stand="" className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
      <div className="flex min-w-0 flex-col gap-0.5">
        {lines.map((line, i) => (
          <p key={line} className={cx("m-0 text-[14px] leading-[21px]", i === 0 ? "font-medium text-text-primary" : "text-text-secondary")}>
            {line}
          </p>
        ))}
      </div>
      {state === "approved" && jobHref && (
        <Link to={jobHref} className="text-[14px] leading-[21px] font-medium text-interactive hover:underline">
          {text("askAnswer.state.toJob")}
        </Link>
      )}
      {canEdit && (state === "yes" || state === "no") && (
        <Button variant="ghost" size="sm" onClick={onEdit}>
          {text("askAnswer.edit")}
        </Button>
      )}
    </div>
  );
}
