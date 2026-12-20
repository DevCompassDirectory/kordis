// The three views of T6: the latest errors with Meer, one reference, and the most frequent per period.
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { fetchFrequentErrors, fetchLatestErrors, findError, type VisitPeriod } from "~/core/auth/admin";
import { useText } from "~/core/i18n/useText";
import { Button, EmptyState, ErrorState, Skeleton } from "~/core/ui";
import { ErrorRow, FrequentRow } from "./ErrorRows";

function Failed({ retry }: { retry: () => void }) {
  const text = useText();
  return <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={retry} />;
}

export function LatestErrors() {
  const text = useText();
  const latest = useInfiniteQuery({
    queryKey: ["adminErrors", "latest"],
    queryFn: ({ pageParam }) => fetchLatestErrors(pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => (last.more ? last.rows.at(-1)?.occurred_at : undefined),
    retry: false,
  });
  if (latest.isError) return <Failed retry={() => void latest.refetch()} />;
  if (!latest.data) return <Skeleton shape="text" count={5} />;
  const rows = latest.data.pages.flatMap((page) => page.rows);
  if (rows.length === 0) return <EmptyState title={text("admin.errors.empty")} />;
  return (
    <div className="flex flex-col gap-3">
      <ul className="m-0 list-none p-0">
        {rows.map((error) => (
          <ErrorRow key={`${error.reference}-${error.occurred_at}`} error={error} />
        ))}
      </ul>
      {latest.hasNextPage && (
        <div>
          <Button variant="secondary" size="sm" loading={latest.isFetchingNextPage} onClick={() => void latest.fetchNextPage()}>
            {text("admin.errors.more")}
          </Button>
        </div>
      )}
    </div>
  );
}

export function FoundError({ reference }: { reference: string }) {
  const text = useText();
  const found = useQuery({ queryKey: ["adminErrors", "find", reference], queryFn: () => findError(reference), retry: false });
  if (found.isError) return <Failed retry={() => void found.refetch()} />;
  if (!found.data) return <Skeleton shape="text" count={3} />;
  if (found.data.length === 0) return <EmptyState title={text("admin.errors.notFound")} />;
  return (
    <ul className="m-0 list-none p-0">
      {found.data.map((error) => (
        <ErrorRow key={`${error.reference}-${error.occurred_at}`} error={error} />
      ))}
    </ul>
  );
}

export function FrequentErrors({ days }: { days: VisitPeriod }) {
  const text = useText();
  const frequent = useQuery({ queryKey: ["adminErrors", "frequent", days], queryFn: () => fetchFrequentErrors(days), retry: false });
  if (frequent.isError) return <Failed retry={() => void frequent.refetch()} />;
  if (!frequent.data) return <Skeleton shape="text" count={5} />;
  if (frequent.data.length === 0) return <EmptyState title={text("admin.errors.empty")} />;
  return (
    <ul className="m-0 list-none p-0">
      {frequent.data.map((error) => (
        <FrequentRow key={`${error.message}-${error.route}`} error={error} />
      ))}
    </ul>
  );
}
