// G2 Te ondertekenen, /ondertekenen (G2, ARCHITECTUUR 3.73): what waits on you, what waits on someone you
// asked, and what you signed, for the company you work for now. Opens on Wacht op mij when something waits
// there. Says it when something waits on you at another company.
import "~/core/i18n/signing";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useActiveParty } from "~/core/auth/activeParty";
import { formatMomentDate } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { href } from "~/core/routing/paths";
import { EmptyState, ErrorState, InlineNotice, List, ListRow, Skeleton, Tabs } from "~/core/ui";
import { fetchMySigning, kindKey, type SigningRow } from "~/modules/signing/signing";

type Tab = "mine" | "others" | "signed";
const tabs: Tab[] = ["mine", "others", "signed"];

export default function SigningPage() {
  const text = useText();
  const party = useActiveParty();
  const orgId = party.status === "ready" ? party.party.orgId : null;
  const list = useQuery({ queryKey: ["mySigning", orgId], queryFn: () => fetchMySigning(orgId!), enabled: orgId !== null });
  const [chosen, setChosen] = useState<Tab | null>(null);

  if (list.isError) {
    return (
      <PageShell title={text("signing.title")} primaryAction={null}>
        <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={() => void list.refetch()} />
      </PageShell>
    );
  }
  if (list.isPending) {
    return (
      <PageShell title={text("signing.title")} primaryAction={null}>
        <div aria-hidden="true" className="flex flex-col gap-3">
          <Skeleton shape="row" />
          <Skeleton shape="row" />
        </div>
      </PageShell>
    );
  }
  const data = list.data;
  const waiting = data.mine.filter((r) => r.status === "awaiting_signature").length;
  const active = chosen ?? (waiting > 0 || data.others.length === 0 ? "mine" : "others");
  const rows = data[active];

  return (
    <PageShell title={text("signing.title")} primaryAction={null}>
      <div data-page-signing className="flex flex-col gap-5">
        {waiting > 0 && <p className="m-0 text-[15px] leading-6 text-text-secondary">{text("signing.count", { count: waiting })}</p>}
        {data.otherOrg && <InlineNotice title={text("signing.otherOrg", { orgName: data.otherOrg })} />}
        <Tabs tabs={tabs.map((t) => ({ key: t, label: text(`signing.tab.${t}` as const), count: data[t].length }))} active={active} onChange={(key) => setChosen(key as Tab)} />
        {rows.length === 0 ? (
          active === "mine" ? (
            <EmptyState title={text("signing.empty")} />
          ) : (
            <p className="m-0 text-[15px] leading-6 text-text-secondary">{text("signing.empty")}</p>
          )
        ) : (
          <List columns={["minmax(0,1.6fr)", "minmax(0,1.4fr)", "auto"]}>
            {rows.map((r) => (
              <SigningListRow key={r.requestId} row={r} tab={active} />
            ))}
          </List>
        )}
      </div>
    </PageShell>
  );
}

function SigningListRow({ row, tab }: { row: SigningRow; tab: Tab }) {
  const text = useText();
  let trailing: string;
  if (tab === "signed") trailing = row.withdrawn ? text("signing.row.withdrawn") : text("signing.row.view");
  else if (row.status === "expired") trailing = text("signing.row.expired");
  else if (tab === "others") trailing = row.declinedAt ? text("signing.row.declined") : text("signing.row.waitingOn", { name: row.from });
  else trailing = text("signing.row.read");
  const when = tab === "signed" && row.signedAt ? text("signing.row.signed", { date: formatMomentDate(row.signedAt) }) : text("signing.row.asked", { date: formatMomentDate(row.askedAt), until: formatMomentDate(row.expiresAt) });
  return (
    <ListRow
      href={href("signingDocument", { id: row.requestId })}
      primary={
        <span className="flex flex-col">
          <span className="font-medium">{row.title}</span>
          <span className="text-[14px] text-text-secondary">{tab === "others" ? text(kindKey(row.kind)) : row.from}</span>
        </span>
      }
      secondary={[when]}
      trailing={<span className="text-[14px] font-medium underline underline-offset-2">{trailing}</span>}
    />
  );
}
