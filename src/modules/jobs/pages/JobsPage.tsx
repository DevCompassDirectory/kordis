// F3 Klussen, /klussen (F3, ARCHITECTUUR 3.68): the jobs of his business, in four tabs. Per job the one
// stand that is most urgent and the one button for it. No amounts. Opens on Komend when nothing waits on
// him. A search field and a choice of company once there are more than eight jobs.
import "~/core/i18n/jobs";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useActiveParty } from "~/core/auth/activeParty";
import { formatDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { href } from "~/core/routing/paths";
import { Button, Card, EmptyState, ErrorState, Field, List, ListRow, Select, Skeleton, Tabs, TextInput } from "~/core/ui";
import { countryKey, fetchMyJobs, type JobRow, stageWords, type Tab, tabOf } from "~/modules/jobs/jobs";

const tabs: Tab[] = ["waiting", "upcoming", "past", "closed"];
const ALL = "all";
const manyJobs = 8;

export default function JobsPage() {
  const text = useText();
  const party = useActiveParty();
  const orgId = party.status === "ready" ? party.party.orgId : null;
  const jobs = useQuery({ queryKey: ["myJobs", orgId], queryFn: () => fetchMyJobs(orgId!), enabled: orgId !== null });
  const [chosen, setChosen] = useState<Tab | null>(null);
  const [search, setSearch] = useState("");
  const [org, setOrg] = useState<string>(ALL);

  if (jobs.isError) {
    return (
      <PageShell title={text("jobs.title")} primaryAction={null}>
        <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={() => void jobs.refetch()} />
      </PageShell>
    );
  }
  if (jobs.isPending) {
    return (
      <PageShell title={text("jobs.title")} primaryAction={null}>
        <div aria-hidden="true" className="flex flex-col gap-3">
          <Skeleton shape="row" />
          <Skeleton shape="row" />
          <Skeleton shape="row" />
        </div>
      </PageShell>
    );
  }
  const all = jobs.data;
  if (all.length === 0) {
    return (
      <PageShell title={text("jobs.title")} primaryAction={null}>
        <EmptyState
          title={text("jobs.empty.title")}
          body={text("jobs.empty.body")}
          action={
            <Button href={href("passport")}>
              {text("app.nav.passport")}
            </Button>
          }
        />
      </PageShell>
    );
  }

  const byTab = (tab: Tab) => all.filter((j) => tabOf(j) === tab);
  const waitingCount = byTab("waiting").length;
  const active = chosen ?? (waitingCount > 0 ? "waiting" : "upcoming");
  const orgs = [...new Set(all.map((j) => j.orgName))].sort((a, b) => a.localeCompare(b, "nl"));
  const q = search.trim().toLowerCase();
  const shown = byTab(active).filter(
    (j) => (org === ALL || j.orgName === org) && (!q || j.projectName.toLowerCase().includes(q) || j.orgName.toLowerCase().includes(q)),
  );

  return (
    <PageShell title={text("jobs.title")} primaryAction={null}>
      <div data-page-jobs className="flex flex-col gap-5">
        {waitingCount > 0 && <p className="m-0 text-[15px] leading-6 text-text-secondary">{text("jobs.waiting", { count: waitingCount })}</p>}
        <Tabs
          tabs={tabs.map((t) => ({ key: t, label: text(`jobs.tab.${t}` as const), count: byTab(t).length }))}
          active={active}
          onChange={(key) => setChosen(key as Tab)}
        />
        {all.length > manyJobs && (
          <div className="flex flex-wrap gap-4">
            <div className="min-w-[220px] flex-1">
              <Field label={text("jobs.search")}>
                <TextInput name="jobs-search" value={search} onChange={setSearch} />
              </Field>
            </div>
            <div className="min-w-[200px]">
              <Field label={text("jobs.filter.org")}>
                <Select name="jobs-org" value={org} onChange={setOrg} options={[{ value: ALL, label: text("jobs.filter.all") }, ...orgs.map((o) => ({ value: o, label: o }))]} />
              </Field>
            </div>
          </div>
        )}
        {/* The list in a card, as Projecten of a company (D.8, ARCHITECTUUR 3.140). */}
        {shown.length === 0 ? (
          <Card>
            <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text("jobs.empty.tab")}</p>
          </Card>
        ) : (
          <Card flush>
            <List bare columns={["minmax(0,1.4fr)", "minmax(0,1fr)", "minmax(0,1.2fr)", "minmax(0,1fr)", "auto"]}>
              {shown.map((j) => (
                <JobListRow key={j.id} job={j} />
              ))}
            </List>
          </Card>
        )}
      </div>
    </PageShell>
  );
}

function JobListRow({ job }: { job: JobRow }) {
  const text = useText();
  const stage = stageWords(job.stage);
  const where = [job.city, job.countryCode !== "NL" ? text(countryKey(job.countryCode)) : null].filter(Boolean).join(", ");
  const what = [where, job.roles.join(", ")].filter(Boolean).join(" · ");
  return (
      <ListRow
        href={href("job", { id: job.id })}
        primary={
          <span className="flex flex-col">
            <span className="font-medium">{job.projectName}</span>
            <span className="text-[14px] text-text-secondary">{job.orgName}</span>
          </span>
        }
        secondary={[
          text("job.days", { from: formatDay(job.startsOn), to: formatDay(job.endsOn) }),
          what,
          text(stage.label, { orgName: job.orgName }),
        ]}
        trailing={<span className="text-[14px] font-medium underline underline-offset-2">{stage.action ? text(stage.action) : ""}</span>}
      />
  );
}
