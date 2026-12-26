import type { UseQueryResult } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { useText } from "~/core/i18n/useText";
import { ErrorState } from "./ErrorState";

interface AsyncBase<T> {
  query: UseQueryResult<T>;
  /** The shape of what comes, never a spinner. Always required (COMPONENTS 1.7). */
  skeleton: ReactNode;
  /** Shown when there is no data: does not exist and may not be seen are the same (COMPONENTS 6.3). */
  notFound?: ReactNode;
  children: (data: NonNullable<T>) => ReactNode;
}

/** A list says when it is empty, and then it must say what comes: empty is required with isEmpty. */
interface AsyncList<T> extends AsyncBase<T> {
  isEmpty: (data: NonNullable<T>) => boolean;
  empty: ReactNode;
}

interface AsyncOne<T> extends AsyncBase<T> {
  isEmpty?: never;
  empty?: never;
}

export type AsyncProps<T> = AsyncList<T> | AsyncOne<T>;

/**
 * The three states every page that fetches has (COMPONENTS 1.7, KORDIS-DESIGN 4.8): loading, empty and
 * failed, and no data. The failed state is built in and cannot be replaced.
 */
export function Async<T>(props: AsyncProps<T>) {
  const t = useText();
  const { query } = props;
  if (query.isPending) return <>{props.skeleton}</>;
  if (query.isError) {
    return (
      <ErrorState
        title={t("common.state.failed.title")}
        body={t("common.state.failed.body")}
        onRetry={() => void query.refetch()}
      />
    );
  }
  const data = query.data;
  if (data === null || data === undefined) {
    return (
      <>
        {props.notFound ?? (
          <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
            {t("common.error.notFound")}
          </p>
        )}
      </>
    );
  }
  if (props.isEmpty?.(data)) return <>{props.empty}</>;
  return <>{props.children(data)}</>;
}
