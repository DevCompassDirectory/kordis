import { Bell, Clock } from "lucide-react";
import { Link } from "react-router";
import { formatShortDay, formatTime, today } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { cx, focusRing } from "~/core/ui/focus";
import { dayOf, type NotificationItem, sentenceOf, targetOf } from "~/modules/notifications/notifications";

export interface NotificationRowProps {
  item: NotificationItem;
  /** Opening a line: the caller marks it read. */
  onOpen: (item: NotificationItem) => void;
  /** In the panel the time also says the day when it is not today. */
  showDay?: boolean;
}

/**
 * One notification (G3 3): what happened in a sentence, and when. A deadline has its own sign. Unread lines
 * stand out with a dot and in bold. A line that is gone says so and opens nothing.
 */
export function NotificationRow({ item, onOpen, showDay = false }: NotificationRowProps) {
  const text = useText();
  const sentence = sentenceOf(item, (key) => text(key));
  const target = targetOf(item);
  const day = dayOf(item.createdAt);
  const when = showDay && day !== today() ? `${formatShortDay(day)} ${formatTime(item.createdAt)}` : formatTime(item.createdAt);
  const body = (
    <>
      <span aria-hidden="true" className={cx("mt-0.5 grid size-5 flex-none place-items-center [&_svg]:size-4", item.deadline ? "text-text-primary" : "text-text-muted")}>
        {item.deadline ? <Clock /> : <Bell />}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className={cx("text-[14px] leading-5 break-words", item.read ? "text-text-secondary" : "font-medium text-text-primary")}>
          {item.deadline && <span className="sr-only">{text("notifications.deadlineMark")}: </span>}
          {text(sentence.key, sentence.values)}
        </span>
        <time dateTime={item.createdAt} className="text-[12px] leading-[18px] text-text-muted tabular-nums">
          {when}
        </time>
      </span>
      {!item.read && <span data-unread="" aria-hidden="true" className="mt-2 size-2 flex-none rounded-full bg-interactive" />}
    </>
  );
  const row = "flex items-start gap-3 px-4 py-3";
  return (
    <li data-notification={item.kind} data-read={item.read ? "yes" : "no"} className="border-b border-border-subtle last:border-b-0">
      {target ? (
        <Link to={target} onClick={() => onOpen(item)} className={cx(row, "hover:bg-surface-sunken", focusRing)}>
          {body}
        </Link>
      ) : (
        <div className={row}>{body}</div>
      )}
    </li>
  );
}
