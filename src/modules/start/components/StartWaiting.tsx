// Wat op je wacht (E1 3, D.7c): the groups Wacht op jou, Te tekenen, Loopt af and Wacht op een ander in one
// card, each row with the label of its group. Each group stays its own query, so a slow or failing group does
// not hold the others up (E1 6); a group that failed says so in the card. A choice shows one group. The first
// six rows stand open, Alles bekijken shows the rest. Never an outcome.
import type { UseQueryResult } from "@tanstack/react-query";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useText } from "~/core/i18n/useText";
import { cx, focusRing, List, Pill, Select, Skeleton } from "~/core/ui";
import { StartRow } from "~/modules/start/components/StartRow";
import {
  type StartGroup,
  startGroupKey,
  type StartRow as Row,
} from "~/modules/start/start";

const tagTone: Record<
  Exclude<StartGroup, "week">,
  "brand" | "pink" | "sky" | "lila"
> = {
  you: "brand",
  sign: "pink",
  expiring: "sky",
  others: "lila",
};

const shown = 6;

export function StartWaiting({
  orgId,
  groups,
  queries,
  today,
}: {
  orgId: string;
  groups: Array<Exclude<StartGroup, "week">>;
  queries: Record<StartGroup, UseQueryResult<Row[]>>;
  today: string;
}) {
  const text = useText();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<string>("all");
  const [all, setAll] = useState(false);
  const chosen = groups.filter((g) => filter === "all" || g === filter);
  const rows = chosen.flatMap((g) =>
    (queries[g].data ?? []).map((row) => ({ group: g, row })),
  );
  const pending = chosen.some(
    (g) => queries[g].isPending && queries[g].fetchStatus !== "idle",
  );
  const failed = chosen.filter((g) => queries[g].isError);
  const visible = all ? rows : rows.slice(0, shown);

  return (
    <section
      aria-labelledby="start-waiting"
      data-start-waiting=""
      className="flex min-w-0 flex-col overflow-hidden rounded-lg border border-border-subtle bg-surface-raised shadow-sm"
    >
      <header className="flex min-h-12 items-center gap-3 border-b border-border-subtle px-4 py-2">
        <h2
          id="start-waiting"
          className="m-0 min-w-0 flex-1 truncate text-[14px] leading-5 font-semibold"
        >
          {text("start.waiting.title")}
        </h2>
        {groups.length > 1 && (
          <div className="w-[150px] flex-none">
            <Select
              name="start-waiting"
              size="sm"
              label={text("start.waiting.filter")}
              value={filter}
              onChange={(value) => {
                setFilter(value);
                setAll(false);
              }}
              options={[
                { value: "all", label: text("start.waiting.filter.all") },
                ...groups.map((g) => ({
                  value: g,
                  label: text(`start.group.${g}` as const),
                })),
              ]}
            />
          </div>
        )}
      </header>
      {failed.map((g) => (
        <p
          key={g}
          data-group-failed={g}
          className="m-0 border-b border-border-subtle px-4 py-2.5 text-[13px] leading-5 text-text-secondary"
        >
          {text(`start.group.${g}` as const)}: {text("start.group.failed")}{" "}
          <button
            type="button"
            className={cx(
              "rounded-sm font-medium text-interactive hover:text-interactive-hover",
              focusRing,
            )}
            onClick={() => void queries[g].refetch()}
          >
            {text("common.retry")}
          </button>
        </p>
      ))}
      {pending && rows.length === 0 ? (
        <div aria-hidden="true" className="flex flex-col gap-2 p-4">
          <Skeleton shape="row" />
          <Skeleton shape="row" />
        </div>
      ) : rows.length === 0 ? (
        <p className="m-0 px-4 py-4 text-[14px] leading-5 text-text-secondary">
          {text("start.empty.done")}
        </p>
      ) : (
        <List bare columns={["minmax(0,1fr)", "auto", "auto", "auto"]}>
          {visible.map(({ group, row }) => (
            <StartRow
              key={`${group}:${JSON.stringify(row)}`}
              row={row}
              today={today}
              tag={
                <span data-tag={group}>
                  <Pill tone={tagTone[group]} dot>
                    {text(`start.tag.${group}` as const)}
                  </Pill>
                </span>
              }
              onChanged={() =>
                void queryClient.invalidateQueries({
                  queryKey: startGroupKey(orgId, group),
                })
              }
            />
          ))}
        </List>
      )}
      {rows.length > 0 && (
        <footer className="mt-auto flex items-center justify-between gap-3 border-t border-border-subtle px-4 py-2.5">
          {rows.length > shown ? (
            <button
              type="button"
              onClick={() => setAll((v) => !v)}
              className={cx(
                "rounded-sm text-[13px] font-medium text-interactive hover:text-interactive-hover",
                focusRing,
              )}
            >
              {text(all ? "start.waiting.less" : "start.waiting.all")}
            </button>
          ) : (
            <span />
          )}
          <span className="text-[12px] text-text-muted tabular-nums">
            {text("start.waiting.count", { count: rows.length })}
          </span>
        </footer>
      )}
    </section>
  );
}
