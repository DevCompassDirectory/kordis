import { Fragment, type ReactNode } from "react";
import { formatDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import type { PersonStep } from "~/core/status/enums";
import { type PersonStepInput, personStepText } from "~/core/status/personStep";
import {
  Avatar,
  type AvatarProps,
  Button,
  cx,
  focusRing,
  ListRow,
} from "~/core/ui";
import type { PartyRef } from "~/core/patterns/types";

export interface PersonStepRowProps {
  person: PartyRef;
  step: PersonStep;
  /** The name opens the person, such as his panel on Inhuur. Then the name is a button. */
  onOpen?: () => void;
  /** The accent of the avatar, such as sky for the people on Inhuur as on Per dag. Never says anything. */
  avatarTone?: AvatarProps["tone"];
  /** Who it waits for: the first name in "Wacht op Mark", or the company for the worker. */
  waitingOn?: string;
  /** A day, for "Uitgenodigd, sinds". */
  since?: string;
  roles?: string[];
  /** Leaves the role out of the line under the name, when the group above the rows already names it. */
  hideRole?: boolean;
  days?: { from: string; to: string };
  missingRequired?: number;
  /** Where the one action goes. Its word comes from the step. PageAction replaces this at 0.1. */
  actionHref?: string;
  /** The one action as a handling on the page itself, such as Herinner (E4.1 4). */
  onAction?: () => void;
  actionBusy?: boolean;
  /** A line below where it stands: the certificates missing, the other roles, a message. */
  notes?: string[];
  /** A menu after the action: Klus bekijken, Bericht sturen, Annuleren. */
  menu?: ReactNode;
  viewer?: PersonStepInput["viewer"];
  /** The words of where it stands when a page shows another side of the job, such as Geaccepteerd in Inhuur
   * (J2 3). Then the step has no action here; the page may still give a menu. */
  stateText?: string;
}

/**
 * The columns of a List of PersonStepRows: who, where it stands, and the action with the menu. Every list
 * of these rows uses them, so the action never lands under the stand.
 */
export const personStepColumns = ["minmax(0,1fr)", "auto", "auto"] as const;

/**
 * One row per person: where it stands, in words, with the one action that is next (COMPONENTS 3.5).
 * There is never an outcome in this row: it has no prop for one.
 */
export function PersonStepRow({
  person,
  step,
  onOpen,
  avatarTone,
  waitingOn,
  since,
  roles = [],
  hideRole = false,
  days,
  missingRequired = 0,
  actionHref,
  onAction,
  actionBusy = false,
  notes = [],
  menu,
  viewer = "manager",
  stateText,
}: PersonStepRowProps) {
  const text = useText();
  const words = personStepText(step, viewer);
  const values = {
    name: waitingOn ?? person.name,
    orgName: waitingOn ?? person.orgName ?? "",
    date: since ? formatDay(since) : "",
  };

  // Two columns and the action: who, with what they do on which days below the name, and where it
  // stands, with what is missing below it. Without a role or days the company stands below the name.
  const role = !hideRole && roles.length > 0 ? roles.join(", ") : null;
  const period = days ? <Period days={days} /> : null;
  // Each part stays whole, so a date never breaks in the middle when the line wraps on a phone.
  const work = [role, period].filter((part) => part !== null);
  const company = [person.orgName, person.city].filter(Boolean).join(", ");
  const detail =
    work.length > 0
      ? work.map((part, index) => (
          // The dot stands outside the part, so the line can break after it.
          <Fragment key={index}>
            {index > 0 && " · "}
            {part}
          </Fragment>
        ))
      : company;

  // The avatar is the lead of the row, so on a phone the stand and the action start under the name. The
  // line under the name wraps between its parts rather than cutting off a date.
  const who = (
    <span className="block min-w-0">
      {onOpen ? (
        <button
          type="button"
          onClick={onOpen}
          className={cx(
            "block max-w-full cursor-pointer truncate rounded-sm text-left text-[14px] leading-5 font-medium text-text-primary hover:underline hover:underline-offset-2",
            focusRing,
          )}
        >
          {person.name}
        </button>
      ) : (
        <span className="block truncate text-[14px] leading-5 font-medium">
          {person.name}
        </span>
      )}
      {(work.length > 0 || company) && (
        <span className="block text-[12px] leading-[18px] font-normal text-text-muted tabular-nums">
          {detail}
        </span>
      )}
    </span>
  );

  const where = (
    <span key="step" data-step={step} className="flex flex-col">
      <span className="sm:text-text-primary">
        {stateText ?? text(words.label, values)}
      </span>
      {missingRequired > 0 && (
        <span
          data-missing=""
          className="text-[12px] leading-[18px] text-text-muted"
        >
          {text("status.step.missing", { count: missingRequired })}
        </span>
      )}
      {notes.map((note, index) => (
        <span
          key={index}
          data-note=""
          className="text-[12px] leading-[18px] text-text-muted"
        >
          {note}
        </span>
      ))}
    </span>
  );
  const action =
    !stateText && words.action && (actionHref || onAction) ? (
      <Button
        variant="secondary"
        href={actionHref}
        onClick={actionHref ? undefined : onAction}
        loading={actionBusy}
      >
        {text(words.action)}
      </Button>
    ) : null;

  return (
    <ListRow
      lead={
        <Avatar
          name={person.name}
          src={person.avatarUrl}
          size="md"
          tone={avatarTone}
        />
      }
      primary={who}
      secondary={[where]}
      stackOnPhone
      trailing={
        action || menu ? (
          <span className="flex items-center gap-2">
            {action}
            {menu}
          </span>
        ) : undefined
      }
    />
  );
}

/**
 * The days of a job, short: the year once when both days fall in it, one day when it is one day
 * (common.period, '11-01 tot en met 18-01-2027'). The line may break between the words, never inside a
 * date. For every period in a line of the app.
 */
export function Period({ days }: { days: { from: string; to: string } }) {
  const text = useText();
  const to = formatDay(days.to);
  if (days.from === days.to)
    return <span className="whitespace-nowrap">{to}</span>;
  const from =
    days.from.slice(0, 4) === days.to.slice(0, 4)
      ? formatDay(days.from).slice(0, 5)
      : formatDay(days.from);
  const dates: Record<string, string> = { "{from}": from, "{to}": to };
  const words = text("common.period", { from: "{from}", to: "{to}" }).split(
    /(\{from\}|\{to\})/,
  );
  return (
    <>
      {words.map((word, index) =>
        word in dates ? (
          <span key={index} className="whitespace-nowrap">
            {dates[word]}
          </span>
        ) : (
          word
        ),
      )}
    </>
  );
}
