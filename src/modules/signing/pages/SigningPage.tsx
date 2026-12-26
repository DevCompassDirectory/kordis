// G2 Te ondertekenen, /ondertekenen (G2, ARCHITECTUUR 3.73): what waits on you, what waits on someone you
// asked, and what you signed, for the company you work for now. Opens on Wacht op mij when something waits
// there. Says it when something waits on you at another company.
import "~/core/i18n/signing";
import { useQuery } from "@tanstack/react-query";
import { PenLine } from "lucide-react";
import { useState } from "react";
import { useActiveParty } from "~/core/auth/activeParty";
import { formatMomentDate } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { href } from "~/core/routing/paths";
import {
  Card,
  EmptyState,
  ErrorState,
  InlineNotice,
  List,
  ListRow,
  Skeleton,
  Tabs,
  tabPanelProps,
} from "~/core/ui";
import {
  fetchMySigning,
  kindKey,
  type SigningRow,
} from "~/modules/signing/signing";

type Tab = "mine" | "others" | "signed";
const tabs: Tab[] = ["mine", "others", "signed"];

export default function SigningPage() {
  const text = useText();
  const party = useActiveParty();
  const orgId = party.status === "ready" ? party.party.orgId : null;
  const list = useQuery({
    queryKey: ["mySigning", orgId],
    queryFn: () => fetchMySigning(orgId!),
    enabled: orgId !== null,
  });
  const [chosen, setChosen] = useState<Tab | null>(null);

  if (list.isError) {
    return (
      <PageShell title={text("signing.title")} primaryAction={null}>
        <ErrorState
          title={text("common.state.failed.title")}
          body={text("common.state.failed.body")}
          onRetry={() => void list.refetch()}
        />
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
  const waiting = data.mine.filter(
    (r) => r.status === "awaiting_signature",
  ).length;
  const active =
    chosen ?? (waiting > 0 || data.others.length === 0 ? "mine" : "others");
  const rows = data[active];

  return (
    <PageShell
      title={text("signing.title")}
      subtitle={
        waiting > 0 ? text("signing.count", { count: waiting }) : undefined
      }
      primaryAction={null}
      notice={
        data.otherOrg ? (
          <InlineNotice
            title={text("signing.otherOrg", { orgName: data.otherOrg })}
          />
        ) : undefined
      }
      tabs={
        <Tabs
          tabs={tabs.map((t) => ({
            key: t,
            label: text(`signing.tab.${t}` as const),
            count: data[t].length || undefined,
          }))}
          active={active}
          onChange={(key) => setChosen(key as Tab)}
        />
      }
    >
      <div data-page-signing="" {...tabPanelProps(active)}>
        {/* One shape for every tab: the rows, or the line that says there are none, in the same card. */}
        <Card flush>
          {rows.length === 0 ? (
            <EmptyState
              icon={<PenLine className="size-5" />}
              title={text(emptyKey[active])}
            />
          ) : (
            <List
              bare
              columns={[
                "minmax(0,1.5fr)",
                "minmax(0,1fr)",
                "minmax(0,1.2fr)",
                "auto",
              ]}
            >
              {rows.map((r) => (
                <SigningListRow key={r.requestId} row={r} tab={active} />
              ))}
            </List>
          )}
        </Card>
      </div>
    </PageShell>
  );
}

const emptyKey = {
  mine: "signing.empty",
  others: "signing.empty.others",
  signed: "signing.empty.signed",
} as const;

/** The word on the right of a line: a handling looks like a small button, a state is plain text. */
function Trailing({ label, action }: { label: string; action: boolean }) {
  return action ? (
    <span className="inline-flex h-7 items-center rounded-sm border border-border-default bg-surface px-2.5 text-[12px] font-medium whitespace-nowrap text-text-primary">
      {label}
    </span>
  ) : (
    <span className="text-[13px] leading-5 text-text-secondary">{label}</span>
  );
}

function SigningListRow({ row, tab }: { row: SigningRow; tab: Tab }) {
  const text = useText();
  let trailing: { label: string; action: boolean };
  if (tab === "signed")
    trailing = row.withdrawn
      ? { label: text("signing.row.withdrawn"), action: false }
      : { label: text("signing.row.view"), action: true };
  else if (row.status === "expired")
    trailing = { label: text("signing.row.expired"), action: false };
  else if (tab === "others")
    trailing = {
      label: row.declinedAt
        ? text("signing.row.declined")
        : text("signing.row.waitingOn", { name: row.from }),
      action: false,
    };
  else trailing = { label: text("signing.row.read"), action: true };
  const when =
    tab === "signed" && row.signedAt
      ? text("signing.row.signed", { date: formatMomentDate(row.signedAt) })
      : text("signing.row.asked", {
          date: formatMomentDate(row.askedAt),
          until: formatMomentDate(row.expiresAt),
        });
  return (
    <ListRow
      href={href("signingDocument", { id: row.requestId })}
      primary={row.title}
      secondary={[tab === "others" ? text(kindKey(row.kind)) : row.from, when]}
      trailing={<Trailing {...trailing} />}
      stackOnPhone
    />
  );
}
