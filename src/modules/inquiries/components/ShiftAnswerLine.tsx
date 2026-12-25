// One line of an inquiry per shift at the zzp'er (D4 10): a shift with its times, or a day, with the role and
// two answers of the same size, Kan ik and Kan ik niet. No Kan ik deels on a shift or a day, and never how many
// are needed. Signed in (F8) the line also says what clashes in his own diary; that stays on his screen.
import { useId } from "react";
import { useText } from "~/core/i18n/useText";
import { ClashMark, ShiftLine, StatusChip } from "~/core/patterns";
import { inquiryAnswerState } from "~/core/status/inquiry";
import { cx, InlineNotice } from "~/core/ui";
import type { MyItem, Reply } from "~/modules/inquiries/inquiries";

// The ring of a focused radio around its label, as ChoiceGroup does (KORDIS-DESIGN 3.3).
const focusWithin = "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-solid has-[:focus-visible]:outline-focus-ring";

export function ShiftAnswerLine({
  item,
  reply,
  onAnswer,
  editable,
  sameTime,
  orgName,
}: {
  item: MyItem;
  reply: Reply;
  onAnswer: (answer: "yes" | "no") => void;
  /** He may answer this line: signed in as the person it went to, the inquiry runs and the line has no outcome. */
  editable: boolean;
  /** He says yes on another line of this inquiry at the same time (F8, answer.sameTime). */
  sameTime: boolean;
  orgName: string;
}) {
  const text = useText();
  const labelId = useId();
  const state = inquiryAnswerState(item.response);
  const clashes = item.agenda
    ? [
        ...item.agenda.jobs.map((org) => text("answer.agenda.job", { orgName: org })),
        ...(item.agenda.block ? [text("answer.agenda.block")] : []),
        ...item.agenda.holds.map((org) => text("answer.agenda.hold", { orgName: org })),
        ...(item.agenda.own ? [text("answer.agenda.own", { calendar: item.agenda.own })] : []),
      ]
    : [];

  return (
    <li data-line={item.id} data-state={state} className="flex flex-col gap-2 border-t border-border-subtle py-3 first:border-t-0">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <span id={labelId}>
          {item.shiftId && item.startsAt && item.endsAt ? (
            <ShiftLine day={item.startsOn} startsAt={item.startsAt} endsAt={item.endsAt} name={item.shiftName ?? undefined} roleName={item.roleName} hideDay />
          ) : (
            <span className="inline-flex flex-wrap items-baseline gap-x-2 text-[14px] leading-[22px]">
              <span className="font-medium text-text-primary">{text("answer.line.day")}</span>
              <span className="text-text-secondary">{text("shift.role", { role: item.roleName })}</span>
            </span>
          )}
        </span>
        {state !== "waiting" && <StatusChip status={{ kind: "inquiry_answer", state }} />}
      </div>

      {clashes.length > 0 && (
        <div data-agenda="" className="flex flex-col gap-0.5">
          {clashes.map((what) => (
            <ClashMark key={what} audience="self" what={what} />
          ))}
        </div>
      )}

      {editable ? (
        <div role="radiogroup" aria-labelledby={labelId} className="grid grid-cols-2 gap-2">
          {(["yes", "no"] as const).map((answer) => (
            <label
              key={answer}
              className={cx(
                "flex cursor-pointer items-center justify-center gap-2 rounded-md border border-border-subtle bg-surface px-3 py-2 text-[14px] leading-[22px]",
                "hover:border-border-default hover:bg-surface-sunken",
                "has-checked:border-interactive has-checked:bg-interactive-subtle",
                focusWithin,
              )}
            >
              <input
                type="radio"
                name={`answer-${item.id}`}
                checked={reply.answer === answer}
                onChange={() => onAnswer(answer)}
                className="size-4 flex-none accent-interactive outline-none"
              />
              {text(answer === "yes" ? "answer.yes" : "answer.no")}
            </label>
          ))}
        </div>
      ) : (
        item.response &&
        state === "waiting" && <p className="m-0 text-[14px] leading-[21px]">{text(item.response.answer === "no" ? "answer.no" : "answer.yes")}</p>
      )}

      {editable && sameTime && reply.answer === "yes" && <InlineNotice title={text("answer.sameTime", { orgName })} />}
    </li>
  );
}
