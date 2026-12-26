// G3 Meldingen (step 3.3, FLOWS KE-19, ARCHITECTUUR 3.84). What happened since the last time, newest first and
// per day, for the company he works for now. A filter Ongelezen, Alles gelezen, and the way to H5. Opening a
// line marks it read and goes to where it is about; a line that is gone says so and opens nothing.
import { useInfiniteQuery } from "@tanstack/react-query";
import { Bell } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { useActiveParty } from "~/core/auth/activeParty";
import { formatShortDay, addDays, today as todayOf } from "~/core/i18n/format";
import "~/core/i18n/notifications";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { href } from "~/core/routing/paths";
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  InlineNotice,
  Skeleton,
  Tabs,
  tabPanelProps,
} from "~/core/ui";
import { cx, focusRing } from "~/core/ui/focus";
import { NotificationRow } from "~/modules/notifications/components/NotificationRow";
import {
  fetchFeed,
  groupByDay,
  type NotificationFeed,
  notificationKeys,
  pageSize,
} from "~/modules/notifications/notifications";
import { useMarkRead } from "~/modules/notifications/useNotifications";

type Filter = "all" | "unread";

export default function NotificationsPage() {
  const text = useText();
  const party = useActiveParty();
  const orgId = party.status === "ready" ? party.party.orgId : null;
  const [filter, setFilter] = useState<Filter>("all");
  const unreadOnly = filter === "unread";
  const feed = useInfiniteQuery({
    queryKey: notificationKeys.feed(orgId, unreadOnly),
    queryFn: ({ pageParam }) =>
      fetchFeed(orgId!, {
        before: pageParam ?? undefined,
        unread: unreadOnly,
        limit: pageSize,
      }),
    initialPageParam: null as string | null,
    getNextPageParam: (last: NotificationFeed) =>
      last.more ? (last.items.at(-1)?.createdAt ?? null) : null,
    enabled: orgId !== null,
  });
  const mark = useMarkRead(orgId);
  const pages = feed.data?.pages ?? [];
  const items = pages.flatMap((page) => page.items);
  const first = pages[0];
  const unread = first?.unread ?? 0;
  const today = todayOf();
  const dayTitle = (day: string) => {
    if (day === today)
      return text("common.today").replace(/^./, (c) => c.toUpperCase());
    if (day === addDays(today, -1)) return text("notifications.yesterday");
    return formatShortDay(day).replace(/^./, (c) => c.toUpperCase());
  };

  const settings = (
    <Link
      to={href("settingsNotifications")}
      className={cx(
        "rounded-sm text-[13px] leading-5 font-medium whitespace-nowrap text-interactive no-underline hover:text-interactive-hover",
        focusRing,
      )}
    >
      {text("notifications.settings")}
    </Link>
  );
  const others = first?.otherOrgs ?? [];

  return (
    <div data-page="notifications">
      <PageShell
        title={text("notifications.title")}
        primaryAction={null}
        width="content"
        notice={
          others.length > 0 ? (
            <div className="flex flex-col gap-2">
              {others.map((other) => (
                <div key={other.orgId} data-other-org="">
                  <InlineNotice
                    title={text("notifications.otherOrg", {
                      orgName: other.orgName,
                    })}
                  />
                </div>
              ))}
            </div>
          ) : undefined
        }
        tabs={
          // Alles gelezen is a handling of the list, quiet next to the tabs, as in the panel behind the bell.
          // The way to the preferences stands there too; on a phone under the list, where it has room.
          <Tabs
            tabs={[
              { key: "all", label: text("notifications.all") },
              {
                key: "unread",
                label: text("notifications.unread"),
                count: unread > 0 ? unread : undefined,
              },
            ]}
            active={filter}
            onChange={(key) => setFilter(key as Filter)}
            end={
              <>
                {unread > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => mark.mutate(undefined)}
                    loading={mark.isPending}
                  >
                    {text("notifications.markAll")}
                  </Button>
                )}
                <span className="max-sm:hidden">{settings}</span>
              </>
            }
          />
        }
      >
        <div {...tabPanelProps(filter)} className="flex flex-col gap-4">
          {feed.isError ? (
            <ErrorState
              title={text("common.state.failed.title")}
              body={text("common.state.failed.body")}
              onRetry={() => void feed.refetch()}
            />
          ) : feed.isPending ? (
            <div aria-hidden="true" className="flex flex-col gap-2">
              <Skeleton shape="row" />
              <Skeleton shape="row" />
              <Skeleton shape="row" />
            </div>
          ) : items.length === 0 ? (
            <Card flush>
              <EmptyState
                icon={<Bell className="size-5" />}
                title={text(
                  unreadOnly
                    ? "notifications.empty.unread"
                    : "notifications.empty",
                )}
              />
            </Card>
          ) : (
            <>
              {/* Per day a card, as Recent on the Startpunt. */}
              {groupByDay(items).map((group) => (
                <div key={group.day} data-day={group.day}>
                  <Card title={dayTitle(group.day)} as="h2" flush>
                    <ul className="m-0 list-none p-0">
                      {group.items.map((item) => (
                        <NotificationRow
                          key={item.id}
                          item={item}
                          onOpen={(row) => !row.read && mark.mutate(row.id)}
                        />
                      ))}
                    </ul>
                  </Card>
                </div>
              ))}
              {feed.hasNextPage && (
                <div>
                  <Button
                    onClick={() => void feed.fetchNextPage()}
                    loading={feed.isFetchingNextPage}
                  >
                    {text("notifications.more")}
                  </Button>
                </div>
              )}
            </>
          )}
          <p className="m-0 sm:hidden">{settings}</p>
        </div>
      </PageShell>
    </div>
  );
}
