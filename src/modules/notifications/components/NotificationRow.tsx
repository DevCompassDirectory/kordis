import { Briefcase, CalendarDays, Clock, FileText, List, MessageCircle, PenLine, UserRound, Users, UsersRound } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { formatShortDay, formatTime, today } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { cx, focusRing } from "~/core/ui/focus";
import { dayOf, type NotificationGroup, type NotificationItem, sentenceOf, targetOf } from "~/modules/notifications/notifications";

export interface NotificationRowProps {
  item: NotificationItem;
  /** Opening a line: the caller marks it read. */
  onOpen: (item: NotificationItem) => void;
  /** In the panel the time also says the day when it is not today. */
  showDay?: boolean;
  /** Recent on the Startpunt: a small ring in place of the tile. */
  quiet?: boolean;
}

/** One icon per group (O.39, NI in proef.js); a deadline is a clock. Every tile is purple on tint: it says only the kind. */
export const groupIcons: Record<NotificationGroup, ReactNode> = {
  booking: <Briefcase />,
  dossier: <FileText />,
  network: <Users />,
  inquiry: <List />,
  planning: <CalendarDays />,
  messages: <MessageCircle />,
  crew: <UsersRound />,
  account: <UserRound />,
  deadline: <Clock />,
  signing: <PenLine />,
};

/**
 * One notification (G3 3, O.39): a tile of 28 with the icon of its kind, what happened in a sentence, under it the
 * project when the notification carries it and the time, and a purple dot while unread. A line that is gone says so
 * and opens nothing.
 */
export function NotificationRow({ item, onOpen, showDay = false, quiet = false }: NotificationRowProps) {
  const text = useText();
  const sentence = sentenceOf(item, (key) => text(key));
  const said = text(sentence.key, sentence.values);
  const target = targetOf(item);
  const day = dayOf(item.createdAt);
  const when = showDay && day !== today() ? `${formatShortDay(day)} ${formatTime(item.createdAt)}` : formatTime(item.createdAt);
  // The context of the line: the project, when the notification carries it and the sentence does not say it already.
  const project = item.ok ? item.vars.projectName : undefined;
  const context = project && !said.includes(project) ? project : null;
  const body = (
    <>
      {quiet ? (
        <span aria-hidden="true" data-ring="" className="mt-[5px] size-[7px] flex-none rounded-full border-2 border-interactive opacity-55" />
      ) : (
        <span
          aria-hidden="true"
          data-notification-icon={item.deadline ? "deadline" : item.group}
          className="grid size-7 flex-none place-items-center rounded-lg bg-surface-tint text-interactive [&_svg]:size-[15px] [&_svg]:stroke-[1.6]"
        >
          {item.deadline ? groupIcons.deadline : groupIcons[item.group]}
        </span>
      )}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className={cx("text-[13px] leading-[18px] break-words", item.read ? "text-text-secondary" : "font-medium text-text-primary")}>
          {item.deadline && <span className="sr-only">{text("notifications.deadlineMark")}: </span>}
          {said}
        </span>
        <span className="text-[12px] leading-4 text-text-muted">
          {context && <span>{context} · </span>}
          <time dateTime={item.createdAt} className="tabular-nums">
            {when}
          </time>
        </span>
      </span>
      {!item.read && <span data-unread="" aria-hidden="true" className="mt-1.5 size-2 flex-none rounded-full bg-interactive" />}
    </>
  );
  const row = "flex items-start gap-3 px-4 py-3";
  return (
    <li data-notification={item.kind} data-read={item.read ? "yes" : "no"} className="border-b border-border-subtle last:border-b-0">
      {target ? (
        <Link to={target} onClick={() => onOpen(item)} className={cx(row, "no-underline hover:bg-surface-sunken", focusRing)}>
          {body}
        </Link>
      ) : (
        <div className={row}>{body}</div>
      )}
    </li>
  );
}
