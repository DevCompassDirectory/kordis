// F7 Uitvragen, /mijn-uitvragen (F7, ARCHITECTUUR 3.76): every inquiry he got, in three tabs, with whether he
// still has to answer and until when he holds his days. What waits on him and ends soonest goes on top.
// Dit keer niet is an ordinary outcome: no red (F7 8).
import "~/core/i18n/askAnswer";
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
import { type AskStand, askStand, askTab } from "~/modules/inquiries/askAnswer";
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

const askStandKey: Record<AskStand, TextKey> = {
  waiting: "askAnswer.list.state.waiting",
  partly: "askAnswer.list.state.partly",
  again: "askAnswer.list.state.again",
  waitingOrg: "askAnswer.list.state.waitingOrg",
  approved: "askAnswer.list.state.approved",
  notThisTime: "askAnswer.list.state.notThisTime",
  lapsed: "askAnswer.list.state.lapsed",
  no: "askAnswer.list.state.no",
  closed: "askAnswer.list.state.closed",
};

/** The tab of a row: an inquiry of a project by its shifts (U.5), an older one as before. */
const tabOf = (row: MyInquiryRow): WorkerTab => (row.projectId ? askTab(row) : workerTab(row));
const toAnswerOf = (row: MyInquiryRow): boolean =>
  row.projectId ? ["waiting", "partly", "again"].includes(askStand(row)) : ["waiting", "partly"].includes(workerStand(row));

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
      <EmptyState title={text("askAnswer.list.empty.title")} body={text("askAnswer.list.empty.body")} action={<Button href={href("clients")}>{text("askAnswer.list.empty.toClients")}</Button>} />
    );
  } else {
    const all = list.data;
    const byTab = (t: WorkerTab) => all.filter((r) => tabOf(r) === t);
    const waiting = all.filter(toAnswerOf).length;
    const active = chosen ?? (byTab("open").length > 0 ? "open" : "answered");
    const shown = [...byTab(active)].sort((a, b) => a.feedbackBy.localeCompare(b.feedbackBy));
    body = (
      <div className="flex flex-col gap-5">
        {waiting > 0 && <p className="m-0 text-[15px] leading-6 text-text-secondary">{text("askAnswer.list.waiting", { count: waiting })}</p>}
        <Tabs tabs={tabs.map((t) => ({ key: t, label: text(`myInquiries.tab.${t}` as const), count: byTab(t).length }))} active={active} onChange={(k) => setChosen(k as WorkerTab)} />
        {shown.length === 0 ? (
          <p className="m-0 text-[15px] leading-6 text-text-secondary">{text("askAnswer.list.empty.tab")}</p>
        ) : (
          <List columns={["minmax(0,1.4fr)", "minmax(0,1.2fr)", "minmax(0,1.2fr)", "auto"]}>
            {shown.map((row) => (
              row.projectId ? <AskRow key={row.id} row={row} /> : <MyRow key={row.id} row={row} />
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

/** A row of an inquiry of a project (F7, U.5): the project, the shifts, when the company gets back, how it stands. */
function AskRow({ row }: { row: MyInquiryRow }) {
  const text = useText();
  const stand = askStand(row);
  const toAnswer = toAnswerOf(row);
  const shifts =
    row.from && row.to
      ? row.from === row.to
        ? text("askAnswer.list.row.day", { count: row.lines, date: formatDay(row.from) })
        : text("askAnswer.list.row.period", { count: row.lines, from: formatDay(row.from), to: formatDay(row.to) })
      : "";
  return (
    <ListRow
      href={href("myInquiry", { id: row.id })}
      primary={
        <span className="flex flex-col">
          <span className="font-medium">{row.orgName}</span>
          <span className="text-[14px] text-text-secondary">
            {row.place ? text("askAnswer.list.row.project", { projectName: row.projectName ?? "", city: row.place }) : (row.projectName ?? row.title)}
          </span>
        </span>
      }
      secondary={[
        shifts,
        text("askAnswer.list.row.feedback", { orgName: row.orgName, date: formatDay(row.feedbackBy) }),
        [
          text(askStandKey[stand], { orgName: row.orgName, count: row.assigned }),
          row.holdUntil && (stand === "waitingOrg" || stand === "approved") ? text("askAnswer.list.row.hold", { date: formatDay(row.holdUntil) }) : "",
        ]
          .filter(Boolean)
          .join(" "),
      ]}
      trailing={<span className="text-[14px] font-medium underline underline-offset-2">{toAnswer ? text("askAnswer.list.answer") : text("askAnswer.list.view")}</span>}
    />
  );
}
