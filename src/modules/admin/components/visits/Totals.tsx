// The four numbers with the change against the period before (T04 3.2). An arrow and a number, in the
// ordinary text colour: never green or orange.
import { ArrowDown, ArrowUp } from "lucide-react";
import type { VisitBlocks, VisitPeriod } from "~/core/auth/admin";
import { useText } from "~/core/i18n/useText";
import type { TextKey } from "~/core/i18n/resources";
import { VisitBlock } from "./VisitBlock";

function Change({ now, before }: { now: number; before: number }) {
  const text = useText();
  const difference = now - before;
  if (difference === 0) return <p className="text-[13px] text-text-secondary">{text("admin.visits.change.same")}</p>;
  const Arrow = difference > 0 ? ArrowUp : ArrowDown;
  return (
    <p className="flex items-center gap-1 text-[13px] text-text-secondary">
      <Arrow aria-hidden="true" className="size-3.5" />
      {text(difference > 0 ? "admin.visits.change.up" : "admin.visits.change.down", { count: Math.abs(difference) })}
    </p>
  );
}

const numbers: Array<{ key: "views" | "visits" | "pilot" | "newsletter"; label: TextKey }> = [
  { key: "views", label: "admin.visits.views" },
  { key: "visits", label: "admin.visits.visits" },
  { key: "pilot", label: "admin.visits.pilot" },
  { key: "newsletter", label: "admin.visits.newsletter" },
];

export function Totals({ days }: { days: VisitPeriod }) {
  const text = useText();
  return (
    <VisitBlock block="totals" days={days}>
      {(data: VisitBlocks["totals"]) => (
        <dl className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {numbers.map((n) => (
            <div key={n.key} data-total={n.key} className="flex flex-col gap-1">
              <dt className="text-[13px] text-text-secondary">{text(n.label)}</dt>
              <dd className="text-[28px] leading-8 font-semibold text-text-primary tabular-nums">{data[n.key]}</dd>
              <dd>
                <Change now={data[n.key]} before={data[`${n.key}_before`]} />
              </dd>
              {n.key === "visits" && <dd className="text-[12px] text-text-muted">{text("admin.visits.visits.note")}</dd>}
            </div>
          ))}
        </dl>
      )}
    </VisitBlock>
  );
}
