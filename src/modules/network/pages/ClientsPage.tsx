// F9 Opdrachtgevers: the companies a zzp'er works for (ARCHITECTUUR 3.64). An invitation from a company
// is accepted here; the zzp'er invites a company himself, during the pilot one that works with Kordis.
// The terms that go along are chosen in InviteDialog (2.5, ARCHITECTUUR 3.66).
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useActiveParty } from "~/core/auth/activeParty";
import { formatMomentDate } from "~/core/i18n/format";
import "~/core/i18n/network";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { href } from "~/core/routing/paths";
import {
  Accordion,
  AccordionCount,
  AccordionItem,
  Card,
  EmptyState,
  ErrorState,
  List,
  ListRow,
  Skeleton,
} from "~/core/ui";
import { fetchAgreementStates } from "~/modules/network/agreements";
import { InviteDialog } from "~/modules/network/components/InviteDialog";
import { agreementLine } from "~/modules/network/components/NetworkRow";
import { PendingInvites } from "~/modules/network/components/PendingInvites";
import { fetchClients } from "~/modules/network/network";

export default function ClientsPage() {
  const text = useText();
  const party = useActiveParty();
  const orgId = party.status === "ready" ? party.party.orgId : null;
  const clients = useQuery({
    queryKey: ["clients", orgId],
    queryFn: () => fetchClients(orgId!),
    enabled: orgId !== null,
  });
  const agreements = useQuery({
    queryKey: ["agreementStates", orgId],
    queryFn: () => fetchAgreementStates(orgId!),
    enabled: orgId !== null,
  });
  const [inviting, setInviting] = useState(false);
  const rows = clients.data ?? [];
  const active = rows
    .filter((r) => r.state === "active")
    .sort((a, b) => (a.orgName ?? "").localeCompare(b.orgName ?? "", "nl"));
  const ended = rows.filter((r) => r.state === "ended");
  const pending = rows
    .filter((r) => r.state === "invited")
    .map((r) => ({
      id: r.id,
      initiatedBy: r.initiatedBy,
      name: r.orgName ?? r.inviteEmail ?? "",
      email: r.inviteEmail,
      createdAt: r.createdAt,
    }));
  const refresh = () => void clients.refetch();

  return (
    <div data-page="clients">
      <PageShell
        title={text("clients.title")}
        primaryAction={{
          label: text("clients.invite"),
          onClick: () => setInviting(true),
        }}
        width="wide"
      >
        {clients.isError ? (
          <ErrorState
            title={text("common.state.failed.title")}
            body={text("common.state.failed.body")}
            onRetry={refresh}
          />
        ) : !clients.data ? (
          <div aria-hidden="true" className="flex flex-col gap-3">
            <Skeleton shape="row" />
            <Skeleton shape="row" />
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {orgId && (
              <PendingInvites
                side="worker"
                orgId={orgId}
                items={pending}
                onChange={refresh}
              />
            )}
            {active.length === 0 ? (
              <Card>
                <EmptyState
                  title={text("clients.empty.title")}
                  body={text("clients.empty.body")}
                />
              </Card>
            ) : (
              <List columns={["minmax(0,1fr)", "auto", "auto", "auto", "auto"]}>
                {active.map((row) => (
                  <ListRow
                    key={row.id}
                    href={href("client", { id: row.id })}
                    stackOnPhone
                    primary={<span data-client={row.id}>{row.orgName}</span>}
                    secondary={[
                      [
                        row.city,
                        row.acceptedAt
                          ? text("clients.row.since", {
                              date: formatMomentDate(row.acceptedAt),
                            })
                          : "",
                      ]
                        .filter(Boolean)
                        .join(" · "),
                      agreements.data?.get(row.id)
                        ? agreementLine(agreements.data.get(row.id)!, text)
                        : "",
                      text("clients.row.jobs", { count: row.jobs }),
                      text(
                        row.sharesPassport
                          ? "clients.row.shares"
                          : "clients.row.noShare",
                      ),
                    ]}
                  />
                ))}
              </List>
            )}
            {ended.length > 0 && (
              // A list folds with an accordion, with its count (redesign rule 9).
              <Accordion separate>
                <AccordionItem
                  title={text("clients.earlier")}
                  aside={<AccordionCount>{ended.length}</AccordionCount>}
                  flush
                >
                  <List bare columns={["minmax(0,1fr)", "auto"]}>
                    {ended.map((row) => (
                      <ListRow
                        key={row.id}
                        href={href("client", { id: row.id })}
                        primary={row.orgName}
                        secondary={[
                          row.endedAt
                            ? text("network.row.ended", {
                                date: formatMomentDate(row.endedAt),
                              })
                            : "",
                        ]}
                      />
                    ))}
                  </List>
                </AccordionItem>
              </Accordion>
            )}
          </div>
        )}
      </PageShell>
      {orgId && (
        <InviteDialog
          orgId={orgId}
          side="worker"
          open={inviting}
          onClose={() => setInviting(false)}
          onInvited={refresh}
        />
      )}
    </div>
  );
}
