// F7 Uitvragen, /mijn-uitvragen (F7, ARCHITECTUUR 3.76): every inquiry he got, in three tabs, with whether he
// still has to answer and until when he holds his days. What waits on him and ends soonest goes on top.
// Dit keer niet is an ordinary outcome: no red (F7 8).
import "~/core/i18n/inquiries";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useActiveParty } from "~/core/auth/activeParty";
import { formatDay } from "~/core/i18n/format";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { href } from "~/core/routing/paths";
import { Button, EmptyState, ErrorState, List, ListRow, Skeleton, Tabs } from "~/core/ui";
import { InquirySides } from "~/modules/inquiries/components/InquirySides";
import { fetchMyInquiries, type MyInquiryRow, type WorkerStand, type WorkerTab, workerStand, workerTab } from "~/modules/inquiries/inquiries";

const tabs: WorkerTab[] = ["open", "answered", "done"];
const standKey: Record<WorkerStand, TextKey> = {
  waiting: "myInquiries.state.waiting",
  partly: "myInquiries.state.partly",
  waitingOrg: "myInquiries.state.waitingOrg",
  assigned: "myInquiries.state.assigned",
  notThisTime: "myInquiries.state.notThisTime",
  closed: "myInquiries.state.closed",
};

export default function MyInquiriesPage() {
  const text = useText();
  const party = useActiveParty();
  const orgId = party.status === "ready" ? party.party.orgId : null;
  const list = useQuery({ queryKey: ["myInquiries", orgId], queryFn: () => fetchMyInquiries(orgId!), enabled: orgId !== null });
  const [chosen, setChosen] = useState<WorkerTab | null>(null);

  let body;
  if (list.isError) {
    body = <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={() => void list.refetch()} />;
  } else if (!list.data) {
    body = (
      <div aria-hidden="true" className="flex flex-col gap-3">
        <Skeleton shape="row" />
        <Skeleton shape="row" />
      </div>
    );
  } else if (list.data.length === 0) {
    body = (
      <EmptyState title={text("myInquiries.empty.title")} body={text("myInquiries.empty.body")} action={<Button href={href("clients")}>{text("myInquiries.toClients")}</Button>} />
    );
  } else {
    const all = list.data;
    const byTab = (t: WorkerTab) => all.filter((r) => workerTab(r) === t);
    const waiting = all.filter((r) => workerStand(r) === "waiting" || workerStand(r) === "partly").length;
    const active = chosen ?? (byTab("open").length > 0 ? "open" : "answered");
    const shown = [...byTab(active)].sort((a, b) => a.feedbackBy.localeCompare(b.feedbackBy));
    body = (
      <div className="flex flex-col gap-5">
        {waiting > 0 && <p className="m-0 text-[15px] leading-6 text-text-secondary">{text("myInquiries.waiting", { count: waiting })}</p>}
        <Tabs tabs={tabs.map((t) => ({ key: t, label: text(`myInquiries.tab.${t}` as const), count: byTab(t).length }))} active={active} onChange={(k) => setChosen(k as WorkerTab)} />
        {shown.length === 0 ? (
          <p className="m-0 text-[15px] leading-6 text-text-secondary">{text("inquiries.empty.tab")}</p>
        ) : (
          <List columns={["minmax(0,1.4fr)", "minmax(0,1.2fr)", "minmax(0,1.2fr)", "auto"]}>
            {shown.map((row) => (
              <MyRow key={row.id} row={row} />
            ))}
          </List>
        )}
      </div>
    );
  }

  return (
    <PageShell title={text("myInquiries.title")} primaryAction={null} tabs={<InquirySides active="toMe" />}>
      <div data-page="my-inquiries">{body}</div>
    </PageShell>
  );
}

function MyRow({ row }: { row: MyInquiryRow }) {
  const text = useText();
  const stand = workerStand(row);
  const toAnswer = stand === "waiting" || stand === "partly";
  return (
    <ListRow
      href={href("myInquiry", { id: row.id })}
      primary={
        <span className="flex flex-col">
          <span className="font-medium">{row.orgName}</span>
          {row.title && <span className="text-[14px] text-text-secondary">{row.title}</span>}
        </span>
      }
      secondary={[
        row.from && row.to ? text("myInquiries.row.scope", { count: row.projects, from: formatDay(row.from), to: formatDay(row.to) }) : "",
        text("myInquiries.row.until", { orgName: row.orgName, date: formatDay(row.feedbackBy) }),
        [text(standKey[stand], { orgName: row.orgName, count: row.assigned }), row.holdUntil && stand === "waitingOrg" ? text("myInquiries.row.hold", { date: formatDay(row.holdUntil) }) : ""]
          .filter(Boolean)
          .join(" "),
      ]}
      trailing={<span className="text-[14px] font-medium underline underline-offset-2">{toAnswer ? text("myInquiries.answer") : text("myInquiries.view")}</span>}
    />
  );
}
