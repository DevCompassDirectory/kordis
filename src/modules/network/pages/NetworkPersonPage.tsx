// E12 Persoon in het netwerk (ARCHITECTUUR 3.64): who he is and how to reach him, his passport if he
// shares it, the jobs at this company and the groups. An open invitation is reminded or revoked here.
// The standing agreements are in AgreementsBlock (2.5, ARCHITECTUUR 3.66), only for who manages the
// network. Inhuren opens HireStartDialog and then E6 (2.6). Uitvragen comes with 2.14, availability with 3.1.
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useParams } from "react-router";
import { useActiveParty } from "~/core/auth/activeParty";
import { hasPermission } from "~/core/auth/permissions";
import { formatMomentDate } from "~/core/i18n/format";
import "~/core/i18n/network";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { href } from "~/core/routing/paths";
import { Button, Card, DefinitionRow, EmptyState, ErrorState, InlineNotice, Skeleton, useToast } from "~/core/ui";
import { AgreementsBlock } from "~/modules/network/components/agreements/AgreementsBlock";
import { AvailabilityBlock } from "~/modules/network/components/AvailabilityBlock";
import { EndConnection } from "~/modules/network/components/EndConnection";
import { GroupsPicker } from "~/modules/network/components/GroupsPicker";
import { JobList } from "~/modules/network/components/JobList";
import { PassportBlock } from "~/modules/network/components/PassportBlock";
import { fetchGroups, fetchPerson, remindInvite, revokeInvite, rowName } from "~/modules/network/network";
import { HireStartDialog } from "~/modules/projects";

export default function NetworkPersonPage() {
  const { id } = useParams();
  const text = useText();
  const toast = useToast();
  const party = useActiveParty();
  const orgId = party.status === "ready" ? party.party.orgId : null;
  const role = party.status === "ready" ? party.party.role : null;
  const manage = role !== null && hasPermission(role, "network.manage");
  const person = useQuery({ queryKey: ["networkPerson", id], queryFn: () => fetchPerson(id!), enabled: Boolean(id) });
  const groups = useQuery({ queryKey: ["networkGroups", orgId], queryFn: () => fetchGroups(orgId!), enabled: orgId !== null && manage });
  const [busy, setBusy] = useState<"remind" | "revoke" | null>(null);
  const [hiring, setHiring] = useState(false);
  const back = { label: text("network.title"), href: href("network") };

  if (person.isError) {
    return (
      <PageShell title={text("network.title")} primaryAction={null} back={back}>
        <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={() => void person.refetch()} />
      </PageShell>
    );
  }
  if (person.isPending) {
    return (
      <PageShell title={null} primaryAction={null} back={back}>
        <div aria-hidden="true" className="flex flex-col gap-3">
          <Skeleton shape="row" />
          <Skeleton shape="row" />
        </div>
      </PageShell>
    );
  }
  const p = person.data;
  if (!p) {
    return (
      <PageShell title={text("network.title")} primaryAction={null} back={back}>
        <EmptyState title={text("common.error.notFound")} />
      </PageShell>
    );
  }
  const name = rowName(p);
  const refresh = () => void person.refetch();

  async function remind() {
    setBusy("remind");
    const result = await remindInvite(p!.id);
    setBusy(null);
    if (!result.ok) return toast.problem(text("common.error.generic"));
    toast.confirm(text("person.pending.reminded", { email: result.data.email }));
    refresh();
  }

  async function revoke() {
    setBusy("revoke");
    try {
      await revokeInvite(p!.id);
      toast.confirm(text("person.pending.revoked"));
      refresh();
    } catch {
      toast.problem(text("common.error.generic"));
    } finally {
      setBusy(null);
    }
  }

  return (
    <div data-page="network-person">
      <PageShell
        title={name}
        subtitle={[p.businessName, p.city].filter(Boolean).join(" · ") || undefined}
        primaryAction={manage && p.state !== "invited" ? { label: text("person.hire"), onClick: () => setHiring(true) } : null}
        back={back}
        status={p.acceptedAt && p.state === "active" ? <span className="text-[14px] text-text-muted">{text("person.since", { date: formatMomentDate(p.acceptedAt) })}</span> : undefined}
      >
        <div className="flex flex-col gap-6">
          {p.state === "ended" && (
            <InlineNotice title={text("person.ended.notice", { name: p.endedBy ?? "", date: p.endedAt ? formatMomentDate(p.endedAt) : "" })} />
          )}
          {p.state === "invited" && (
            <Card>
              <div data-pending className="flex flex-col gap-4">
                <p className="m-0 text-[15px]">{text("person.pending.body", { name })}</p>
                {manage && p.initiatedBy === "hiring_org" && (
                  <div className="flex flex-wrap gap-2">
                    <Button variant="primary" loading={busy === "remind"} disabled={busy !== null} onClick={() => void remind()}>
                      {text("person.pending.remind")}
                    </Button>
                    <Button variant="ghost" loading={busy === "revoke"} disabled={busy !== null} onClick={() => void revoke()}>
                      {text("person.pending.revoke")}
                    </Button>
                  </div>
                )}
              </div>
            </Card>
          )}
          {p.state === "active" && (p.email || p.phone) && (
            <Card>
              <div data-contact className="flex flex-col gap-2">
                {p.email && (
                  <DefinitionRow label={text("person.email")}>
                    <a href={`mailto:${p.email}`}>{p.email}</a>
                  </DefinitionRow>
                )}
                {p.phone && (
                  <DefinitionRow label={text("person.phone")}>
                    <a href={`tel:${p.phone}`}>{p.phone}</a>
                  </DefinitionRow>
                )}
              </div>
            </Card>
          )}
          {manage && p.state !== "invited" && (
            <AgreementsBlock connectionId={p.id} side="hiring_org" otherName={name} active={p.state === "active"} />
          )}
          {p.state === "active" && <PassportBlock person={p} name={name} />}
          {p.state === "active" && <AvailabilityBlock connectionId={p.id} name={name} />}
          {p.state !== "invited" && (
            <Card title={text("person.jobs.title")}>
              <JobList jobs={p.jobs} empty={text("person.jobs.empty")} linked />
            </Card>
          )}
          {manage && p.state === "active" && (
            <GroupsPicker connectionId={p.id} groups={groups.data ?? []} current={p.groups} onSaved={refresh} />
          )}
          {manage && p.state === "active" && (
            <div>
              <EndConnection
                connectionId={p.id}
                label={text("person.end")}
                title={text("person.end.title", { name })}
                body={text("person.end.body", { name })}
                done={text("person.end.done", { name })}
                onEnded={refresh}
              />
            </div>
          )}
        </div>
      </PageShell>
      {orgId && hiring && <HireStartDialog open onClose={() => setHiring(false)} orgId={orgId} connectionId={p.id} personName={name} />}
    </div>
  );
}
