// Bekeken pagina's per dag, as a line (T04 3.3), with LineChart from core/patterns.
import type { VisitBlocks, VisitPeriod } from "~/core/auth/admin";
import { useText } from "~/core/i18n/useText";
import { LineChart } from "~/core/patterns";
import { Empty, VisitBlock } from "./VisitBlock";

export function DailyChart({ days }: { days: VisitPeriod }) {
  const text = useText();
  return (
    <VisitBlock block="days" days={days} title={text("admin.visits.days")}>
      {(data: VisitBlocks["days"]) =>
        data.every((d) => d.views === 0) ? <Empty /> : <LineChart data={data} label={text("admin.visits.days.label")} />
      }
    </VisitBlock>
  );
}
