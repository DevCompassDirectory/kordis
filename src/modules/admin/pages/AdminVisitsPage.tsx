// T4 Bezoek on /beheer/bezoek (T04, ARCHITECTUUR 3.48): the own count of V.17. Only through AdminLayout,
// after the code. Every block loads on its own.
import { useState } from "react";
import type { VisitPeriod } from "~/core/auth/admin";
import "~/core/i18n/admin";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { Field, Select } from "~/core/ui";
import { DailyChart } from "~/modules/admin/components/visits/DailyChart";
import { CtaClicks, Devices, Referrers, TopPages } from "~/modules/admin/components/visits/Lists";
import { Totals } from "~/modules/admin/components/visits/Totals";

const periods: VisitPeriod[] = [7, 30, 90];

export default function AdminVisitsPage() {
  const text = useText();
  const [days, setDays] = useState<VisitPeriod>(30);
  return (
    <div data-page="admin-visits">
      <PageShell title={text("admin.visits.title")} primaryAction={null} width="wide">
        <div className="flex flex-col gap-4">
          <div className="max-w-[200px]">
            <Field label={text("admin.visits.period")}>
              <Select
                name="period"
                value={String(days)}
                onChange={(value) => setDays(Number(value) as VisitPeriod)}
                options={periods.map((p) => ({ value: String(p), label: text(`admin.visits.period.${p}`) }))}
              />
            </Field>
          </div>
          <Totals days={days} />
          <DailyChart days={days} />
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <TopPages days={days} />
            <Referrers days={days} />
            <Devices days={days} />
            <CtaClicks days={days} />
          </div>
        </div>
      </PageShell>
    </div>
  );
}
