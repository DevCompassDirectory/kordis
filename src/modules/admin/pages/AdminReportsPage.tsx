// T2 Meldingen over regels en bronnen on /beheer/meldingen (step B.6, DOSSIER 11.3, BH-2, ARCHITECTUUR 3.75):
// what users reported with Klopt dit niet meer?, to check at the source and answer, and when we last
// checked each part. A report changes nothing; a new version comes through DOSSIER.
import { useState } from "react";
import "~/core/i18n/admin";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { Card, tabPanelProps, Tabs } from "~/core/ui";
import { CheckDatesTable } from "~/modules/admin/components/reports/CheckDatesTable";
import { ReportList } from "~/modules/admin/components/reports/ReportList";

/** Today in the Netherlands, as a day. */
function today(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Amsterdam" }).format(new Date());
}

export default function AdminReportsPage() {
  const text = useText();
  const [tab, setTab] = useState("reports");
  return (
    <div data-page="admin-reports">
      <PageShell title={text("admin.reports.title")} subtitle={text("admin.reports.intro")} primaryAction={null} width="wide">
        <div className="flex flex-col gap-4">
          <Tabs
            tabs={[
              { key: "reports", label: text("admin.reports.tab.reports") },
              { key: "dates", label: text("admin.reports.tab.dates") },
            ]}
            active={tab}
            onChange={setTab}
          />
          <div {...tabPanelProps(tab)}>
            {tab === "reports" ? (
              <ReportList />
            ) : (
              <Card>
                <CheckDatesTable today={today()} />
              </Card>
            )}
          </div>
        </div>
      </PageShell>
    </div>
  );
}
