// While a role page loads, or when a part of it did not load: the same frame, so nothing jumps when it stands.
import "~/core/i18n/roles";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { ErrorState, Skeleton } from "~/core/ui";

interface Loadable {
  isError: boolean;
  refetch: () => unknown;
}

export function RoleScreenState({ queries, page }: { queries: Loadable[]; page: string }) {
  const text = useText();
  const failed = queries.filter((q) => q.isError);
  return (
    <div data-page={page}>
      <PageShell title={null} primaryAction={null} width="wide">
        {failed.length > 0 ? (
          <ErrorState
            title={text("common.state.failed.title")}
            body={text("common.state.failed.body")}
            onRetry={() => failed.forEach((q) => void q.refetch())}
          />
        ) : (
          <div className="grid items-start gap-5 min-[980px]:grid-cols-[minmax(0,1fr)_320px]">
            <div className="flex flex-col gap-5">
              <Skeleton shape="card" />
              <Skeleton shape="card" />
            </div>
            <Skeleton shape="card" />
          </div>
        )}
      </PageShell>
    </div>
  );
}
