// Wat op je wacht (E1 3, O.43): the five groups in one card over the full width, each row with the label of its group
// and a button that opens it. Each group stays its own query, so a slow or failing group does not hold the others up
// (E1 6); a group that failed says so in the card. A choice shows one group. The first eight rows stand open.
import type { UseQueryResult } from "@tanstack/react-query";
import { useState } from "react";
import { HelpTip } from "~/core/content/HelpTip";
import { useText } from "~/core/i18n/useText";
import { Button, Select, Skeleton } from "~/core/ui";
import { StartCard } from "~/modules/start/components/StartCard";
import { StartRow } from "~/modules/start/components/StartRow";
import type { StartGroup, StartRow as Row } from "~/modules/start/start";

const shown = 8;

export function StartWaiting({ groups, queries, today }: { groups: StartGroup[]; queries: Record<StartGroup, UseQueryResult<Row[]>>; today: string }) {
  const text = useText();
  const [filter, setFilter] = useState<string>("all");
  const [all, setAll] = useState(false);
  const chosen = groups.filter((g) => filter === "all" || g === filter);
  const rows = chosen.flatMap((g) => (queries[g].data ?? []).map((row) => ({ group: g, row })));
  const pending = chosen.some((g) => queries[g].isPending);
  const failed = chosen.filter((g) => queries[g].isError);
  const visible = all ? rows : rows.slice(0, shown);

  return (
    <StartCard
      name="waiting"
      title={text("start.waiting.title")}
      tip={<HelpTip text={text("start.waiting.tip")} article="wat-op-je-wacht" />}
      action={
        groups.length > 1 && (
          <Select
            name="start-waiting"
            size="sm"
            label={text("start.waiting.filter")}
            value={filter}
            onChange={(value) => {
              setFilter(value);
              setAll(false);
            }}
            options={[{ value: "all", label: text("start.waiting.filter.all") }, ...groups.map((g) => ({ value: g, label: text(`start.tag.${g}` as const) }))]}
          />
        )
      }
      footer={
        rows.length > 0 && (
          <>
            {rows.length > shown ? (
              <Button variant="link" onClick={() => setAll((v) => !v)}>
                {text(all ? "start.waiting.less" : "start.waiting.all")}
              </Button>
            ) : (
              <span />
            )}
            <span className="text-[12px] text-text-muted tabular-nums">{text("start.waiting.count", { count: rows.length })}</span>
          </>
        )
      }
    >
      {failed.map((g) => (
        <p key={g} data-group-failed={g} className="m-0 border-b border-border-subtle px-4 py-2.5 text-[13px] leading-5 text-text-secondary">
          {text(`start.tag.${g}` as const)}: {text("start.group.failed")}{" "}
          <Button variant="link" onClick={() => void queries[g].refetch()}>
            {text("common.retry")}
          </Button>
        </p>
      ))}
      {rows.length > 0 ? (
        <ul className="m-0 list-none p-0">
          {visible.map(({ group, row }) => (
            <StartRow key={`${group}:${JSON.stringify(row)}`} row={row} group={group} today={today} />
          ))}
        </ul>
      ) : pending ? (
        <div aria-hidden="true" className="flex flex-col gap-2 p-4">
          <Skeleton shape="row" />
          <Skeleton shape="row" />
        </div>
      ) : (
        failed.length === 0 && <p className="m-0 px-4 py-4 text-[14px] leading-5 text-text-secondary">{text("start.waiting.empty")}</p>
      )}
    </StartCard>
  );
}
