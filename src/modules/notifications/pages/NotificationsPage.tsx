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
import { EmptyState, ErrorState, Skeleton, Tabs, tabPanelProps } from "~/core/ui";
import { Button } from "~/core/ui";
import { cx, focusRing } from "~/core/ui/focus";
import { NotificationRow } from "~/modules/notifications/components/NotificationRow";
import { fetchFeed, groupByDay, type NotificationFeed, notificationKeys, pageSize } from "~/modules/notifications/notifications";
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
    queryFn: ({ pageParam }) => fetchFeed(orgId!, { before: pageParam ?? undefined, unread: unreadOnly, limit: pageSize }),
    initialPageParam: null as string | null,
    getNextPageParam: (last: NotificationFeed) => (last.more ? (last.items.at(-1)?.createdAt ?? null) : null),
    enabled: orgId !== null,
  });
  const mark = useMarkRead(orgId);
  const pages = feed.data?.pages ?? [];
  const items = pages.flatMap((page) => page.items);
  const first = pages[0];
  const unread = first?.unread ?? 0;
  const today = todayOf();
  const dayTitle = (day: string) => {
    if (day === today) return text("common.today").replace(/^./, (c) => c.toUpperCase());
    if (day === addDays(today, -1)) return text("notifications.yesterday");
    return formatShortDay(day).replace(/^./, (c) => c.toUpperCase());
  };

  return (
    <div data-page="notifications">
      <PageShell
        title={text("notifications.title")}
        primaryAction={unread > 0 ? { label: text("notifications.markAll"), onClick: () => mark.mutate(undefined), loading: mark.isPending } : null}
        width="content"
      >
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <div className="flex-1">
            <Tabs
              tabs={[
                { key: "all", label: text("notifications.all") },
                { key: "unread", label: text("notifications.unread"), count: unread > 0 ? unread : undefined },
              ]}
              active={filter}
              onChange={(key) => setFilter(key as Filter)}
            />
          </div>
          <Link to={href("settingsNotifications")} className={cx("text-[13px] leading-5 font-medium text-interactive", focusRing)}>
            {text("notifications.settings")}
          </Link>
        </div>
        <div {...tabPanelProps(filter)}>
          {(first?.otherOrgs ?? []).map((other) => (
            <p key={other.orgId} data-other-org="" className="m-0 mb-3 rounded-md bg-surface-sunken px-4 py-2 text-[13px] leading-5 text-text-secondary">
              {text("notifications.otherOrg", { orgName: other.orgName })}
            </p>
          ))}
          {feed.isError ? (
            <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={() => void feed.refetch()} />
          ) : feed.isPending ? (
            <div aria-hidden="true" className="flex flex-col gap-2">
              <Skeleton shape="row" />
              <Skeleton shape="row" />
              <Skeleton shape="row" />
            </div>
          ) : items.length === 0 ? (
            <EmptyState icon={<Bell />} title={text("notifications.empty")} />
          ) : (
            <div className="flex flex-col gap-4">
              {groupByDay(items).map((group) => (
                <section key={group.day} data-day={group.day} className="overflow-hidden rounded-lg border border-border-subtle bg-surface">
                  <h2 className="m-0 border-b border-border-subtle bg-surface-sunken px-4 py-2 text-[13px] leading-5 font-medium">{dayTitle(group.day)}</h2>
                  <ul className="m-0 list-none p-0">
                    {group.items.map((item) => (
                      <NotificationRow key={item.id} item={item} onOpen={(row) => !row.read && mark.mutate(row.id)} />
                    ))}
                  </ul>
                </section>
              ))}
              {feed.hasNextPage && (
                <div>
                  <Button onClick={() => void feed.fetchNextPage()} loading={feed.isFetchingNextPage}>
                    {text("notifications.more")}
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </PageShell>
    </div>
  );
}
