// Recent on the Startpunt (E1, D.7c): the last five notifications of G3, as in the panel behind the bell.
// Opening one marks it read. Alle meldingen goes to G3. A notification never holds an outcome or a price.
import "~/core/i18n/notifications";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { cx, focusRing, Skeleton } from "~/core/ui";
import { NotificationRow } from "~/modules/notifications/components/NotificationRow";
import {
  fetchFeed,
  notificationKeys,
} from "~/modules/notifications/notifications";
import { useMarkRead } from "~/modules/notifications/useNotifications";

const shown = 5;

export function RecentNotifications({ orgId }: { orgId: string }) {
  const text = useText();
  const feed = useQuery({
    queryKey: [...notificationKeys.panel(orgId), "recent"],
    queryFn: () => fetchFeed(orgId, { limit: shown }),
  });
  const mark = useMarkRead(orgId);
  return (
    <section
      aria-labelledby="start-recent"
      data-start-recent=""
      className="flex min-w-0 flex-col overflow-hidden rounded-lg border border-border-subtle bg-surface-raised shadow-sm"
    >
      <header className="flex min-h-12 items-center gap-3 border-b border-border-subtle px-4 py-2">
        <h2
          id="start-recent"
          className="m-0 min-w-0 flex-1 truncate text-[14px] leading-5 font-semibold"
        >
          {text("start.recent.title")}
        </h2>
      </header>
      {feed.isPending ? (
        <div aria-hidden="true" className="flex flex-col gap-2 p-4">
          <Skeleton shape="row" />
          <Skeleton shape="row" />
        </div>
      ) : !feed.data || feed.data.items.length === 0 ? (
        <p className="m-0 px-4 py-4 text-[14px] leading-5 text-text-secondary">
          {text("start.recent.empty")}
        </p>
      ) : (
        <ul className="m-0 list-none p-0">
          {feed.data.items.slice(0, shown).map((item) => (
            <NotificationRow
              key={item.id}
              item={item}
              showDay
              onOpen={(i) => !i.read && mark.mutate(i.id)}
            />
          ))}
        </ul>
      )}
      <footer className="mt-auto border-t border-border-subtle px-4 py-2.5">
        <Link
          to={href("notifications")}
          className={cx(
            "rounded-sm text-[13px] font-medium text-interactive no-underline hover:text-interactive-hover",
            focusRing,
          )}
        >
          {text("start.recent.all")}
        </Link>
      </footer>
    </section>
  );
}
