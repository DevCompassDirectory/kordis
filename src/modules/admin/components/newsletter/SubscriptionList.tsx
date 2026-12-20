// Nieuwsbrief (T7, ARCHITECTUUR 3.53): the addresses in one state, the newest first, fifty at a time.
import { useInfiniteQuery } from "@tanstack/react-query";
import { fetchSubscriptions, type NewsletterState } from "~/core/auth/admin";
import { formatMomentDate } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Button, EmptyState, ErrorState, Skeleton } from "~/core/ui";

export function SubscriptionList({ state, search }: { state: NewsletterState; search: string | null }) {
  const text = useText();
  const list = useInfiniteQuery({
    queryKey: ["adminNewsletter", state, search],
    queryFn: ({ pageParam }) => fetchSubscriptions(state, pageParam, search ?? undefined),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => (last.more ? last.rows.at(-1)?.at : undefined),
    retry: false,
  });
  if (list.isError)
    return <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={() => void list.refetch()} />;
  if (!list.data) return <Skeleton shape="text" count={5} />;
  const rows = list.data.pages.flatMap((page) => page.rows);
  if (rows.length === 0) return <EmptyState title={text(search ? "admin.newsletter.notFound" : "admin.newsletter.empty")} />;
  return (
    <div className="flex flex-col gap-3">
      <ul className="m-0 list-none p-0">
        {rows.map((row) => (
          <li key={row.email} data-subscription={row.email} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-border-subtle py-3 last:border-b-0">
            <p className="m-0 min-w-0 text-[15px] font-medium break-all text-text-primary">{row.email}</p>
            <p className="m-0 text-[13px] text-text-secondary">
              {text(`admin.newsletter.at.${state}`, { date: formatMomentDate(row.at) })} · {text(`admin.newsletter.source.${row.source}`)}
            </p>
          </li>
        ))}
      </ul>
      {list.hasNextPage && (
        <div>
          <Button variant="secondary" size="sm" loading={list.isFetchingNextPage} onClick={() => void list.fetchNextPage()}>
            {text("admin.newsletter.more")}
          </Button>
        </div>
      )}
    </div>
  );
}
