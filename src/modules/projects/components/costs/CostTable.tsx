// Per persoon in Kosten (E4.7, table.cost in the proef): per person the price from the agreement, the hours, the
// surcharges, the travel and the total, each with a muted line under it. A crew supplier or a zzp'er with people
// stands as a group with its people under it; Samen closes the table. On a phone a block per person instead, the
// table never scrolls sideways. A day filter narrows the rows and Samen, never the tiles.
import type { ReactNode } from "react";
import { HelpTip } from "~/core/content/HelpTip";
import { formatMoney } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Table, type TableRow } from "~/core/ui";
import {
  type CostLine,
  type CostPerson,
  type CostSum,
  costLines,
  hoursOf,
  type ProjectCosts,
  type SurchargeKind,
  surchargeOf,
  sumDays,
  sumPeople,
} from "~/modules/projects/costs";

function Two({ top, sub, strong = false }: { top?: ReactNode; sub?: ReactNode; strong?: boolean }) {
  return (
    <span className="flex min-w-0 flex-col">
      {top !== undefined && <span className={strong ? "font-semibold" : undefined}>{top}</span>}
      {sub !== undefined && <span className="text-[12px] leading-4 text-text-muted whitespace-normal">{sub}</span>}
    </span>
  );
}

/** The words of a person's price, and where it comes from. */
function usePrice() {
  const text = useText();
  return (p: CostPerson): { price: string; source?: string } => {
    const source = text(`cost.rate.source.${p.kind}`);
    if (!p.priced) return { price: text("cost.rate.none") };
    if (p.rateHidden || p.rateCents === null) return { price: text("cost.rate.hidden"), source };
    const amount = formatMoney(p.rateCents);
    return { price: text(`cost.rate.${p.rateUnit ?? "hour"}`, { amount }), source };
  };
}

/** The surcharges that fell on someone's hours, with what the agreement says of each: weekend 10%. */
export function useSurchargeLabel() {
  const text = useText();
  return (person: CostPerson | null, kinds: SurchargeKind[]): string => {
    if (kinds.length === 0) return text("cost.surcharge.none");
    return kinds
      .map((k) => {
        const kind = text(`cost.surcharge.kind.${k}`);
        const s = person ? surchargeOf(person, k) : null;
        if (!s) return kind;
        if ("percent" in s) return text("cost.surcharge.pct", { kind, percent: s.percent });
        return text(s.unit === "hour" ? "cost.surcharge.hour" : "cost.surcharge.day", { kind, amount: formatMoney(s.cents) });
      })
      .join(", ");
  };
}

interface Shown {
  key: string;
  name: string;
  sub: string;
  person: CostPerson | null;
  sum: CostSum;
  tone?: "group" | "sub";
  group?: boolean;
}

/** The rows in the order of the table, with the words of each. */
function useShown(costs: ProjectCosts, day: string | null): Shown[] {
  const text = useText();
  const shifts = (n: number) => text("cost.shifts", { count: n });
  const rows: Shown[] = [];
  const add = (line: CostLine) => {
    if (line.type === "person") {
      const p = line.person;
      const sum = sumDays(p.days, day);
      rows.push({ key: p.key, name: p.name ?? "", sub: `${text(`cost.kind.${p.kind}`)} · ${shifts(sum.shifts)}`, person: p, sum });
      return;
    }
    const sum = sumPeople(line.members, day);
    rows.push({
      key: line.key,
      name: text("cost.group", { name: line.name }),
      sub: `${text(line.group === "crew" ? "cost.group.crew" : "cost.group.chain")} · ${shifts(sum.shifts)}`,
      person: null,
      sum,
      tone: "group",
      group: true,
    });
    for (const m of line.members) {
      const own = sumDays(m.days, day);
      const who = m.key === line.key ? text("cost.self") : text("cost.via", { name: m.via ?? line.name });
      rows.push({ key: `${line.key}:${m.key}`, name: m.name ?? "", sub: `${who} · ${shifts(own.shifts)}`, person: m, sum: own, tone: "sub" });
    }
  };
  costLines(costs.people, day).forEach(add);
  return rows;
}

export interface CostTableProps {
  costs: ProjectCosts;
  day: string | null;
}

export function CostTable({ costs, day }: CostTableProps) {
  const text = useText();
  const price = usePrice();
  const surcharge = useSurchargeLabel();
  const shown = useShown(costs, day);
  const total = sumPeople(costs.people, day);
  const pad = (n: number) => `${n}:00`.padStart(5, "0");
  const money = (p: CostPerson | null, cents: number) => (p && !p.priced ? undefined : formatMoney(cents));

  const rows: TableRow[] = shown.map((r) =>
    r.group
      ? {
          key: r.key,
          tone: "group",
          spans: [5, 1],
          cells: [<Two key="w" top={r.name} sub={r.sub} strong />, <strong key="t">{formatMoney(r.sum.totalCents)}</strong>],
        }
      : {
          key: r.key,
          tone: r.tone,
          cells: [
            <Two key="w" top={r.name} sub={r.sub} strong />,
            r.person && <Two key="p" top={price(r.person).price} sub={price(r.person).source} />,
            <Two key="h" top={money(r.person, r.sum.hoursCents)} sub={text("cost.hours", { hours: hoursOf(r.sum.minutes) })} />,
            <Two key="s" top={money(r.person, r.sum.surchargeCents)} sub={surcharge(r.person, r.sum.kinds)} />,
            <Two key="r" sub={text("cost.travel.unknown")} />,
            r.person?.priced ? <strong key="t">{formatMoney(r.sum.totalCents)}</strong> : null,
          ],
        },
  );

  const foot: TableRow = {
    key: "total",
    cells: [
      <Two key="w" top={text("cost.total")} sub={text("cost.shifts", { count: total.shifts })} strong />,
      null,
      <Two key="h" top={<strong>{formatMoney(total.hoursCents)}</strong>} sub={text("cost.hours", { hours: hoursOf(total.minutes) })} />,
      <Two key="s" top={<strong>{formatMoney(total.surchargeCents)}</strong>} sub={surcharge(null, total.kinds)} />,
      <Two key="r" sub={text("cost.travel.unknown")} />,
      <strong key="t">{formatMoney(total.totalCents)}</strong>,
    ],
  };

  const unpriced = costs.people.some((p) => !p.priced);
  const crew = costs.people.some((p) => p.kind === "crew");

  return (
    <>
      <div className="hidden min-[44rem]:block">
        <Table
          label={text("cost.people.label")}
          columns={[
            { label: text("cost.col.who"), width: "22%" },
            { label: text("cost.col.price"), width: "19%", tip: <HelpTip text={text("cost.col.price.tip")} article="vaste-afspraak" /> },
            { label: text("cost.col.hours"), numeric: true },
            {
              label: text("cost.col.surcharge"),
              numeric: true,
              tip: (
                <HelpTip
                  article="kosten"
                  text={text("cost.col.surcharge.tip", {
                    evening: pad(costs.times.eveningFrom),
                    nightFrom: pad(costs.times.nightFrom),
                    nightUntil: pad(costs.times.nightUntil),
                  })}
                />
              ),
            },
            { label: text("cost.col.travel"), numeric: true, tip: <HelpTip text={text("cost.col.travel.tip")} /> },
            { label: text("cost.col.total"), numeric: true },
          ]}
          rows={rows}
          foot={foot}
        />
      </div>
      <ul className="m-0 list-none p-0 min-[44rem]:hidden">
        {shown.map((r) => (
          <li
            key={r.key}
            data-cost-block={r.key}
            className={[
              "border-t border-border-faint px-4 py-3 text-[13px] leading-5",
              r.group ? "bg-surface-sunken" : "",
              r.tone === "sub" ? "pl-8" : "",
            ].join(" ")}
          >
            <div className="flex items-start justify-between gap-3">
              <Two top={r.name} sub={r.sub} strong />
              {(r.group || r.person?.priced) && <strong className="tabular-nums whitespace-nowrap">{formatMoney(r.sum.totalCents)}</strong>}
            </div>
            {r.person && (
              <ul className="m-0 mt-1.5 list-none p-0 text-text-secondary">
                <li>{[price(r.person).price, price(r.person).source].filter(Boolean).join(" · ")}</li>
                {r.person.priced && <li>{text("cost.phone.hours", { hours: hoursOf(r.sum.minutes), amount: formatMoney(r.sum.hoursCents) })}</li>}
                {r.person.priced && (
                  <li>
                    {r.sum.kinds.length
                      ? text("cost.phone.surcharge", { label: surcharge(r.person, r.sum.kinds), amount: formatMoney(r.sum.surchargeCents) })
                      : text("cost.phone.noSurcharge")}
                  </li>
                )}
                <li>{text("cost.phone.travel")}</li>
              </ul>
            )}
          </li>
        ))}
        <li className="border-t border-border-subtle bg-surface-sunken px-4 py-3 text-[13px] leading-5">
          <div className="flex items-start justify-between gap-3">
            <Two top={text("cost.total")} sub={`${text("cost.shifts", { count: total.shifts })} · ${text("cost.hours", { hours: hoursOf(total.minutes) })}`} strong />
            <strong className="tabular-nums whitespace-nowrap">{formatMoney(total.totalCents)}</strong>
          </div>
        </li>
      </ul>
      {(crew || unpriced) && (
        <div className="border-t border-border-faint px-4 py-3 text-[13px] leading-5 text-text-muted sm:px-5">
          {crew && <p className="m-0">{text("cost.note.crew")}</p>}
          {unpriced && <p className="m-0">{text("cost.note.none")}</p>}
        </div>
      )}
    </>
  );
}
