// The panel of a medewerker (J6 3): his roles, his certificates when he shares his passport, his shifts in the
// coming four weeks, and for the owner alone the internal hourly rate. Bericht sturen comes with Berichten (P.14);
// until Inhuur is there (P.9) a shift leads to its project.
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { DeadlineRow, ShiftLine } from "~/core/patterns";
import "~/core/i18n/network";
import "~/core/i18n/planning";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Button, Card, ErrorState, Skeleton } from "~/core/ui";
import { StaffRate } from "~/modules/network/components/staff/StaffRate";
import { StaffRoles } from "~/modules/network/components/staff/StaffRoles";
import { fetchStaffMember, missingFor } from "~/modules/network/staff";

export function StaffPanel({ memberId, orgId, onClose }: { memberId: string; orgId: string; onClose: () => void }) {
  const text = useText();
  const member = useQuery({ queryKey: ["staffMember", memberId], queryFn: () => fetchStaffMember(memberId) });
  const m = member.data;
  const close = (
    <Button variant="ghost" onClick={onClose}>
      {text("common.close")}
    </Button>
  );
  if (member.isError) {
    return (
      <Card title={text("staff.title")} action={close}>
        <ErrorState
          title={text("common.state.failed.title")}
          body={text("common.state.failed.body")}
          onRetry={() => void member.refetch()}
        />
      </Card>
    );
  }
  if (!m) {
    return (
      <Card title={text("staff.title")} action={close}>
        <div aria-hidden="true" className="flex flex-col gap-3">
          <Skeleton shape="text" />
          <Skeleton shape="row" />
        </div>
      </Card>
    );
  }
  const missing = missingFor(m);
  return (
    <aside data-staff-panel={m.id} aria-label={m.name} className="lg:sticky lg:top-4 lg:self-start">
      <Card title={m.name} action={close}>
        <div className="flex flex-col gap-6">
          <StaffRoles member={m} orgId={orgId} />
          <section className="flex flex-col gap-2">
            <h3 className="m-0 text-[15px] font-semibold">{text("staff.panel.certificates")}</h3>
            {m.certificates === null ? (
              <p data-certificates="hidden" className="m-0 text-[14px] text-text-secondary">
                {text("staff.panel.certificates.notShared", { name: m.name })}
              </p>
            ) : (
              <>
                {m.certificates.length === 0 && (
                  <p className="m-0 text-[14px] text-text-secondary">{text("staff.panel.certificates.none")}</p>
                )}
                {m.certificates.map((c) => (
                  <DeadlineRow key={`${c.typeKey}-${c.name}`} title={c.name} kind="certificate" held date={c.validUntil} />
                ))}
                {missing.map((x) => (
                  <p key={`${x.role}-${x.certificate}`} className="m-0 text-[14px] text-text-secondary">
                    {text("staff.panel.certificates.missing", { role: x.role, certificate: x.certificate })}
                  </p>
                ))}
              </>
            )}
          </section>
          <section className="flex flex-col gap-2">
            <h3 className="m-0 text-[15px] font-semibold">{text("staff.panel.shifts")}</h3>
            {m.shifts.length === 0 ? (
              <p className="m-0 text-[14px] text-text-secondary">{text("staff.panel.shifts.none")}</p>
            ) : (
              <ul className="m-0 flex list-none flex-col gap-3 p-0">
                {m.shifts.map((s) => (
                  <li key={s.shiftId} className="flex flex-col gap-0.5">
                    <ShiftLine day={s.day} startsAt={s.startsAt} endsAt={s.endsAt} name={s.name} roleName={s.roleName} />
                    <Link className="w-fit text-[13px]" to={href("projectRoles", { id: s.projectId })}>
                      {s.projectName}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
          {m.isOwner && m.rates !== null && <StaffRate member={m} orgId={orgId} />}
          <p className="m-0 text-[13px] leading-5 text-text-secondary">
            {text("staff.panel.access")} {m.isOwner && <Link to={href("settingsTeam")}>{text("staff.panel.access.link")}</Link>}
          </p>
        </div>
      </Card>
    </aside>
  );
}
