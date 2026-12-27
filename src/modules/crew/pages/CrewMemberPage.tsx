// J14 Crewlid (step P.13a, ARCHITECTUUR 3.108): one crewlid at the supplier. His roles with what each asks, his
// certificates when he shares, the coming weeks as kan, bezet, onbekend or ingezet bij jou (never why), and where he
// stood at this supplier, coming and past. Never where he works elsewhere or what he agreed with others. There is no
// primary action; Rollen kiezen in the header and Uit de crew halen at the bottom.
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { type ActiveParty, useActiveParty } from "~/core/auth/activeParty";
import { hasPermission } from "~/core/auth/permissions";
import { addDays, formatDay, formatShortDay, today } from "~/core/i18n/format";
import "~/core/i18n/crewAsk";
import "~/core/i18n/crewSupply";
import "~/core/i18n/network";
import "~/core/i18n/planning";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { ShiftLine } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import { Button, Card, DefinitionRow, EmptyState, ErrorState, InlineNotice, Skeleton } from "~/core/ui";
import { CrewRolesDialog } from "~/modules/crew/components/CrewRolesDialog";
import { RemoveCrewDialog } from "~/modules/crew/components/RemoveCrewDialog";
import { SupplyNotice } from "~/modules/crew/components/SupplyNotice";
import { useCertificateNames } from "~/modules/crew/components/useCertificateNames";
import { daysUntil } from "~/core/status/certificateStatus";
import { answerWord, dayCellClass } from "~/modules/crew/components/AvailabilityGrid";
import { type CrewDeployment, type CrewMemberDetail, crewAvailabilityKey, fetchCrew, fetchCrewAvailability, fetchCrewMember } from "~/modules/crew/crewMembers";
import { crewSupplyKeys } from "~/modules/crew/crewRequests";

/** The coming weeks of J14 4. */
const weeks = 4;

export default function CrewMemberPage() {
  const text = useText();
  const { id = "" } = useParams();
  const party = useActiveParty();
  const ready = party.status === "ready" ? party.party : null;
  const allowed = ready !== null && hasPermission(ready.role, "crew.supply");
  const member = useQuery({ queryKey: crewSupplyKeys.member(id), queryFn: () => fetchCrewMember(id), enabled: allowed && id !== "", retry: false });
  const missing = member.isError && member.error instanceof Error && member.error.message === "not_found";
  const [roles, setRoles] = useState(false);
  const open = useQuery({ queryKey: crewSupplyKeys.list(ready?.orgId ?? null), queryFn: () => fetchCrew(ready!.orgId), enabled: allowed });
  const data = member.data;
  const editable = open.data?.open === true && data !== undefined && data.removedAt === null;
  const subtitle = data ? [text(data.kind === "employee" ? "crew.kind.employee" : "crew.kind.worker"), data.businessName].filter(Boolean).join(" · ") : undefined;

  return (
    <div data-page="crew-member">
      <PageShell
        title={data?.name ?? null}
        subtitle={subtitle}
        primaryAction={null}
        secondaryAction={editable ? { label: text("crew.roles.choose"), onClick: () => setRoles(true) } : undefined}
        back={{ label: text("crew.title"), href: href("crew") }}
        width="wide"
      >
        {!allowed || missing ? (
          <EmptyState title={text("common.error.notFound")} />
        ) : member.isError ? (
          <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={() => void member.refetch()} />
        ) : !data || !ready ? (
          <div aria-hidden="true" className="flex flex-col gap-3">
            <Skeleton shape="row" />
            <Skeleton shape="row" />
          </div>
        ) : (
          <Loaded party={ready} member={data} open={open.data?.open ?? true} memberRole={open.data?.members.find((m) => m.id === data.id)?.memberRole ?? null} />
        )}
      </PageShell>
      {data && ready && (
        <CrewRolesDialog
          open={roles}
          orgId={ready.orgId}
          crewMemberId={data.id}
          name={data.name}
          kind={data.kind}
          roleIds={data.roles.map((r) => r.id)}
          onClose={() => setRoles(false)}
          onSaved={() => {
            setRoles(false);
            void member.refetch();
          }}
        />
      )}
    </div>
  );
}

function Loaded({ party, member, open, memberRole }: { party: ActiveParty; member: CrewMemberDetail; open: boolean; memberRole: string | null }) {
  const text = useText();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [removing, setRemoving] = useState(false);
  const day = today();
  const upcoming = member.deployments.filter((d) => d.day >= day).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const past = member.deployments.filter((d) => d.day < day);
  return (
    <div className="flex flex-col gap-6">
      <SupplyNotice supplies={party.canSupplyCrew === true} open={open} owner={party.role === "owner"} off="crew.off" closed="crew.closed" />
      {member.removedAt && <InlineNotice title={text("crew.member.left", { date: formatDay(member.removedAt.slice(0, 10)) })} />}
      {member.invited && <InlineNotice title={text("crew.member.pending", { name: member.name })} />}
      <Card>
        <dl className="m-0">
          {member.email && <DefinitionRow label={text("crew.member.email")}>{member.email}</DefinitionRow>}
          {member.phone && <DefinitionRow label={text("crew.member.phone")}>{member.phone}</DefinitionRow>}
        </dl>
        {member.addedAt && <p className="m-0 mt-2 text-[13px] leading-5 text-text-secondary">{text("crew.member.since", { date: formatDay(member.addedAt.slice(0, 10)) })}</p>}
        {!member.invited && !member.removedAt && (
          <p data-member-share="" className="m-0 mt-2 text-[13px] leading-5 text-text-secondary">
            {text(member.shared === null ? "crewAsk.member.share.employee" : member.shared ? "crewAsk.member.share.yes" : "crewAsk.member.share.no", { name: member.name })}
          </p>
        )}
      </Card>
      <Roles member={member} />
      <Certificates member={member} />
      {!member.invited && !member.removedAt && <Availability orgId={party.orgId} crewMemberId={member.id} name={member.name} />}
      <Deployments member={member} upcoming={upcoming} past={past} />
      {member.kind === "worker" && member.connectionId && (
        <Card title={text("crew.member.agreement.title")}>
          <div className="flex flex-col gap-2">
            <p className="m-0 text-[15px]">{text(member.hasAgreement ? "crew.member.agreement.yes" : "crew.member.agreement.none", { name: member.name })}</p>
            <Link to={href("networkPerson", { id: member.connectionId })}>{text("crew.member.agreement.link", { name: member.name })}</Link>
          </div>
        </Card>
      )}
      {!member.removedAt && (
        <div>
          <Button variant="danger" onClick={() => setRemoving(true)}>
            {text("crew.remove")}
          </Button>
        </div>
      )}
      <RemoveCrewDialog
        open={removing}
        crewMemberId={member.id}
        name={member.name}
        kind={member.kind}
        memberRole={memberRole}
        orgName={party.name}
        owner={party.role === "owner"}
        onClose={() => setRemoving(false)}
        onRemoved={() => {
          void queryClient.invalidateQueries({ queryKey: crewSupplyKeys.list(party.orgId) });
          void navigate(href("crew"));
        }}
      />
    </div>
  );
}

function Roles({ member }: { member: CrewMemberDetail }) {
  const text = useText();
  const names = useCertificateNames();
  return (
    <Card title={text("crew.member.roles.title")}>
      {member.roles.length === 0 ? (
        <p className="m-0 text-[15px] text-text-secondary">{text("crew.member.roles.empty")}</p>
      ) : (
        <dl className="m-0">
          {member.roles.map((r) => (
            <DefinitionRow key={r.id} label={r.name}>
              {r.certificates.length > 0 ? text("crew.member.roles.requires", { certificates: names.list(r.certificates) }) : text("crew.member.roles.requires.none")}
            </DefinitionRow>
          ))}
        </dl>
      )}
    </Card>
  );
}

function Certificates({ member }: { member: CrewMemberDetail }) {
  const text = useText();
  const names = useCertificateNames();
  if (member.certificates === null) {
    return (
      <Card title={text("crew.member.certificates.title")}>
        <p className="m-0 text-[15px] text-text-secondary">
          {member.kind === "worker" ? text("crew.member.certificates.notShared", { name: member.name }) : text("staff.panel.certificates.notShared", { name: member.name })}
        </p>
      </Card>
    );
  }
  const held = new Set(member.certificates.filter((c) => c.status !== "expired").map((c) => c.typeKey));
  const lacking = member.roles.flatMap((r) => r.certificates.filter((c) => c.typeKey !== "other" && !held.has(c.typeKey)).map((c) => ({ role: r.name, certificate: names.one(c.typeKey) })));
  const status = (c: NonNullable<CrewMemberDetail["certificates"]>[number]): string => {
    if (c.status === "no_expiry") return text("status.certificate.no_expiry");
    if (c.status === "expired" && c.validUntil) return text("status.certificate.expired", { date: formatDay(c.validUntil) });
    if (c.status === "expiring" && c.validUntil) return text("status.certificate.expiring", { days: daysUntil(c.validUntil) });
    return c.validUntil ? text("status.certificate.valid", { date: formatDay(c.validUntil) }) : text("status.certificate.no_expiry");
  };
  return (
    <Card title={text("crew.member.certificates.title")}>
      <div className="flex flex-col gap-3">
        {member.certificates.length === 0 ? (
          <p className="m-0 text-[15px] text-text-secondary">{text("crew.member.certificates.none")}</p>
        ) : (
          <dl className="m-0">
            {member.certificates.map((c) => (
              <DefinitionRow key={`${c.typeKey}-${c.customName ?? ""}`} label={names.one(c.typeKey, c.customName)}>
                {status(c)}
              </DefinitionRow>
            ))}
          </dl>
        )}
        {lacking.map((l) => (
          <p key={`${l.role}-${l.certificate}`} className="m-0 text-[14px] leading-[22px] text-text-secondary">
            {text("crew.member.certificates.missing", { role: l.role, certificate: l.certificate })}
          </p>
        ))}
      </div>
    </Card>
  );
}

/** The coming weeks (J14 4), from crew_availability: per day only the word, never why or for whom. */
function Availability({ orgId, crewMemberId, name }: { orgId: string; crewMemberId: string; name: string }) {
  const text = useText();
  const from = today();
  const to = addDays(from, weeks * 7 - 1);
  const days = useQuery({ queryKey: crewAvailabilityKey(orgId, from, to), queryFn: () => fetchCrewAvailability(orgId, from, to) });
  const list = days.data?.get(crewMemberId) ?? [];
  return (
    <Card title={text("crew.member.availability.title")}>
      <div data-block="crew-availability" className="flex flex-col gap-3">
        <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text("crew.member.availability.lead")}</p>
        {days.isPending ? (
          <Skeleton shape="row" />
        ) : days.isError ? (
          <p className="m-0 text-[15px] text-text-muted">{text("common.state.failed.body")}</p>
        ) : (
          <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(88px,1fr))] gap-1.5 p-0">
            {list.map((d) => (
              <li
                key={d.day}
                data-day={d.day}
                data-answer={d.answer}
                aria-label={text("crew.availability.cell", { name, date: formatShortDay(d.day), state: text(answerWord[d.answer]) })}
                className={`flex flex-col rounded-md px-2 py-1.5 text-[12px] leading-4 ${dayCellClass(d.answer)}`}
              >
                <span className="font-medium">{formatShortDay(d.day)}</span>
                <span className="text-text-secondary">{text(answerWord[d.answer])}</span>
              </li>
            ))}
          </ul>
        )}
        <ul className="m-0 flex list-none flex-col gap-0.5 p-0 text-[13px] leading-5 text-text-secondary">
          <li>{text("crew.availability.legend.free")}</li>
          <li>{text("crew.availability.legend.busy")}</li>
          <li>{text("crew.availability.legend.unknown")}</li>
          <li>{text("crew.availability.legend.deployed")}</li>
        </ul>
        <Link data-availability-all="" to={href("crewAvailability")} className="self-start text-[14px] leading-[22px] font-medium">
          {text("crew.member.availability.all")}
        </Link>
      </div>
    </Card>
  );
}

function deploymentState(d: CrewDeployment, text: (key: TextKey) => string): string {
  if (d.slotState === "unavailable") return text("crewRequests.slot.unavailable");
  if (d.bookingId) return d.bookingState === "declined" ? text("status.step.declined") : d.bookingState === "cancelled" ? text("status.step.cancelled") : text("crew.kind.worker");
  if (d.companyState === "signed_off") return text("status.slot.signed_off");
  if (d.companyState === "crew_change") return text("status.slot.crew_change");
  return text("status.slot.crew");
}

function Deployments({ member, upcoming, past }: { member: CrewMemberDetail; upcoming: CrewDeployment[]; past: CrewDeployment[] }) {
  const text = useText();
  const row = (d: CrewDeployment) => (
    <li key={d.slotId} data-deployment={d.slotId} className="flex flex-col gap-0.5 py-2">
      <Link to={href("crewRequest", { id: d.requestId })} className="text-[14px] font-medium">
        {text("crew.member.deployment.row", { orgName: d.clientName, project: d.projectName })}
      </Link>
      <ShiftLine day={d.day} startsAt={d.startsAt} endsAt={d.endsAt} roleName={d.roleName} />
      <span className="text-[13px] leading-5 text-text-secondary">{deploymentState(d, text)}</span>
    </li>
  );
  return (
    <Card title={text("crew.member.deployments.title")}>
      {member.deployments.length === 0 ? (
        <p className="m-0 text-[15px] text-text-secondary">{text("crew.member.deployments.empty", { name: member.name })}</p>
      ) : (
        <div className="flex flex-col gap-4">
          {upcoming.length > 0 && (
            <div>
              <h3 className="m-0 text-[14px] font-semibold">{text("crew.member.deployments.upcoming")}</h3>
              <ul className="m-0 list-none divide-y divide-border-subtle p-0">{upcoming.map(row)}</ul>
            </div>
          )}
          {past.length > 0 && (
            <div>
              <h3 className="m-0 text-[14px] font-semibold">{text("crew.member.deployments.past")}</h3>
              <ul className="m-0 list-none divide-y divide-border-subtle p-0">{past.map(row)}</ul>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
