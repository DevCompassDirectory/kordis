// T6 Fouten in de app on /beheer/fouten (step B.7, ARCHITECTUUR 3.52): what the app caught itself, to
// find by the reference someone passes on. Read only; a row goes after ninety days by itself.
import { type FormEvent, useState } from "react";
import type { VisitPeriod } from "~/core/auth/admin";
import "~/core/i18n/admin";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { Button, Card, Field, Select, tabPanelProps, Tabs, TextInput } from "~/core/ui";
import { FoundError, FrequentErrors, LatestErrors } from "~/modules/admin/components/errors/ErrorLists";

const periods: VisitPeriod[] = [7, 30, 90];

/** What someone typed or read out: no spaces, capitals, as the reference is written (ARCHITECTUUR 3.37). */
export function normalReference(value: string): string {
  return value.replace(/\s/g, "").toUpperCase();
}

export default function AdminErrorsPage() {
  const text = useText();
  const [tab, setTab] = useState("latest");
  const [days, setDays] = useState<VisitPeriod>(7);
  const [typed, setTyped] = useState("");
  const [reference, setReference] = useState<string | null>(null);

  function search(event: FormEvent) {
    event.preventDefault();
    const wanted = normalReference(typed);
    setReference(wanted || null);
  }

  return (
    <div data-page="admin-errors">
      <PageShell title={text("admin.errors.title")} subtitle={text("admin.errors.intro")} primaryAction={null} width="wide">
        <div className="flex flex-col gap-4">
          <form role="search" onSubmit={search} className="flex flex-wrap items-start gap-3">
            <div className="w-full max-w-[280px]">
              <Field label={text("admin.errors.search")} hint={text("admin.errors.search.hint")}>
                <TextInput name="reference" value={typed} onChange={setTyped} />
              </Field>
            </div>
            <div className="flex gap-2 pt-[26px]">
              <Button type="submit" variant="secondary">
                {text("admin.errors.search.button")}
              </Button>
              {reference && (
                <Button
                  variant="ghost"
                  onClick={() => {
                    setReference(null);
                    setTyped("");
                  }}
                >
                  {text("admin.errors.search.clear")}
                </Button>
              )}
            </div>
          </form>
          {reference ? (
            <Card>
              <FoundError reference={reference} />
            </Card>
          ) : (
            <>
              <Tabs
                tabs={[
                  { key: "latest", label: text("admin.errors.tab.latest") },
                  { key: "frequent", label: text("admin.errors.tab.frequent") },
                ]}
                active={tab}
                onChange={setTab}
              />
              <div {...tabPanelProps(tab)}>
                {tab === "latest" ? (
                  <Card>
                    <LatestErrors />
                  </Card>
                ) : (
                  <div className="flex flex-col gap-4">
                    <div className="max-w-[200px]">
                      <Field label={text("admin.errors.period")}>
                        <Select
                          name="period"
                          value={String(days)}
                          onChange={(value) => setDays(Number(value) as VisitPeriod)}
                          options={periods.map((p) => ({ value: String(p), label: text(`admin.visits.period.${p}`) }))}
                        />
                      </Field>
                    </div>
                    <Card>
                      <FrequentErrors days={days} />
                    </Card>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </PageShell>
    </div>
  );
}
