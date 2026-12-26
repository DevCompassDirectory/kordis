import { useQuery } from "@tanstack/react-query";
import { Bell } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import "~/core/i18n/notifications";
import { useText } from "~/core/i18n/useText";
import { Badge, Button, Skeleton } from "~/core/ui";
import { cx, focusRing } from "~/core/ui/focus";
import { href } from "~/core/routing/paths";
import { NotificationRow } from "~/modules/notifications/components/NotificationRow";
import {
  fetchFeed,
  notificationKeys,
  panelSize,
} from "~/modules/notifications/notifications";
import {
  useMarkRead,
  useNotificationCount,
} from "~/modules/notifications/useNotifications";

export interface NotificationBellProps {
  orgId: string;
}

/**
 * The bell in the top bar (G3 3, ARCHITECTUUR 3.84 and 3.114): the number of what is unread in a small pink
 * dot (DESIGN 5.4). A click opens a panel with the last ten, Alles gelezen and the way to G3.
 */
export function NotificationBell({ orgId }: NotificationBellProps) {
  const text = useText();
  const { pathname } = useLocation();
  // The panel belongs to the page and the company where it was opened: elsewhere it is closed.
  const here = `${pathname}|${orgId}`;
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === here;
  const setOpen = (value: boolean) => setOpenAt(value ? here : null);
  const panelId = useId();
  const box = useRef<HTMLDivElement>(null);
  const count = useNotificationCount(orgId);
  const unread = count.data?.unread ?? 0;
  const others = count.data?.otherOrgs ?? [];
  const panel = useQuery({
    queryKey: notificationKeys.panel(orgId),
    queryFn: () => fetchFeed(orgId, { limit: panelSize }),
    enabled: open,
  });
  const mark = useMarkRead(orgId);

  // The panel closes on Escape and on a click outside it.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) =>
      event.key === "Escape" && setOpenAt(null);
    const onClick = (event: MouseEvent) => {
      if (box.current && !box.current.contains(event.target as Node))
        setOpenAt(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  const label =
    unread > 0
      ? text("notifications.bell", { count: unread })
      : text("notifications.bellNone");
  const items = panel.data?.items ?? [];
  return (
    <div ref={box} className="relative">
      <button
        type="button"
        data-bell=""
        aria-label={label}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen(!open)}
        className={cx(
          "relative grid size-8 place-items-center rounded-md border border-border-subtle bg-surface text-text-secondary hover:bg-surface-sunken hover:text-text-primary",
          focusRing,
        )}
      >
        <Bell aria-hidden="true" className="size-4" />
        {unread > 0 && (
          <span
            data-bell-count=""
            aria-hidden="true"
            className="absolute -top-1.5 -right-1.5"
          >
            <Badge count={unread} />
          </span>
        )}
      </button>
      {open && (
        <div
          id={panelId}
          role="dialog"
          aria-label={text("notifications.panel.title")}
          // On a phone the bell stands left of the avatar, so the panel takes the width of the screen with a
          // margin, just under the top bar (h-11), instead of hanging from the bell off the left edge.
          className="fixed inset-x-3 top-[calc(2.75rem+6px)] z-40 flex max-h-[70dvh] flex-col overflow-hidden rounded-lg border border-border-subtle bg-surface-raised shadow-md sm:absolute sm:inset-x-auto sm:top-full sm:right-0 sm:mt-1.5 sm:w-[22rem]"
        >
          <div className="flex items-center gap-2 border-b border-border-subtle px-4 py-3">
            <h2 className="m-0 flex-1 text-[14px] leading-5 font-medium">
              {text("notifications.panel.title")}
            </h2>
            {unread > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => mark.mutate(undefined)}
              >
                {text("notifications.markAll")}
              </Button>
            )}
          </div>
          {others.map((other) => (
            <p
              key={other.orgId}
              data-other-org=""
              className="m-0 border-b border-border-subtle px-4 py-2 text-[13px] leading-5 text-text-secondary"
            >
              {text("notifications.otherOrg", { orgName: other.orgName })}
            </p>
          ))}
          <div className="flex-1 overflow-y-auto">
            {panel.isPending ? (
              <div aria-hidden="true" className="flex flex-col gap-2 p-4">
                <Skeleton shape="row" />
                <Skeleton shape="row" />
              </div>
            ) : panel.isError ? (
              <p className="m-0 px-4 py-3 text-[13px] text-text-secondary">
                {text("common.state.failed.title")}
              </p>
            ) : items.length === 0 ? (
              <p className="m-0 px-4 py-3 text-[13px] text-text-secondary">
                {text("notifications.empty")}
              </p>
            ) : (
              <ul className="m-0 list-none p-0">
                {items.map((item) => (
                  <NotificationRow
                    key={item.id}
                    item={item}
                    showDay
                    onOpen={(row) => !row.read && mark.mutate(row.id)}
                  />
                ))}
              </ul>
            )}
          </div>
          <Link
            to={href("notifications")}
            className={cx(
              "border-t border-border-subtle px-4 py-3 text-[13px] leading-5 font-medium text-interactive hover:bg-surface-sunken",
              focusRing,
            )}
          >
            {text("notifications.all")}
          </Link>
        </div>
      )}
    </div>
  );
}
