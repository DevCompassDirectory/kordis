// One block of T4: its own skeleton, its own error with a retry, the rest stays (T04 4).
import { useQuery } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { fetchVisits, type VisitBlocks, type VisitPeriod } from "~/core/auth/admin";
import { useText } from "~/core/i18n/useText";
import { BlockBoundary, Card, ErrorState, Skeleton } from "~/core/ui";

export function VisitBlock<B extends keyof VisitBlocks>({
  block,
  days,
  title,
  children,
}: {
  block: B;
  days: VisitPeriod;
  title?: string;
  children: (data: VisitBlocks[B]) => ReactNode;
}) {
  const text = useText();
  const query = useQuery({ queryKey: ["adminVisits", block, days], queryFn: () => fetchVisits(block, days), retry: false });
  return (
    <Card title={title}>
      <div data-visit-block={block}>
        {query.isError ? (
          <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={() => void query.refetch()} />
        ) : query.data === undefined ? (
          <Skeleton shape="text" count={3} />
        ) : (
          // A block that cannot draw its data says so in its own place; the rest of T4 stays (T04 4).
          <BlockBoundary title={text("common.state.failed.title")} body={text("common.state.failed.body")}>
            {children(query.data)}
          </BlockBoundary>
        )}
      </div>
    </Card>
  );
}

export function Empty() {
  const text = useText();
  return <p className="text-[14px] text-text-secondary">{text("admin.visits.empty")}</p>;
}
