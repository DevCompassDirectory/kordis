// The panel of a medewerker (J6 4), a SidePanel over the list (redesign rule 7): his roles, his certificates when he
// shares his passport, his shifts in the coming four weeks, and for the owner alone the internal hourly rate.
// Bericht sturen stands in the foot and opens a conversation between colleagues in Berichten (J8, P.14). A shift
// leads to its project.
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { DeadlineRow, ShiftLine } from "~/core/patterns";
import "~/core/i18n/network";
import "~/core/i18n/planning";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { ErrorState, SidePanel, Skeleton } from "~/core/ui";
import { PanelPart } from "~/modules/network/components/staff/PanelPart";
import { StaffRate } from "~/modules/network/components/staff/StaffRate";
import { StaffRoles } from "~/modules/network/components/staff/StaffRoles";
import { fetchStaffMember, missingFor } from "~/modules/network/staff";
import { useSession } from "~/core/auth/session";
import { MessageButton } from "~/modules/messages";

export function StaffPanel({
  memberId,
  orgId,
  name,
  onClose,
}: {
  memberId: string;
  orgId: string;
  /** The name from the list, for the title while the panel loads. */
  name: string;
  onClose: () => void;
}) {
  const text = useText();
  const member = useQuery({
    queryKey: ["staffMember", memberId],
    queryFn: () => fetchStaffMember(memberId),
  });
  const session = useSession();
  const me = session.status === "signed_in" ? session.userId : null;
  const m = member.data;
  const message =
    m && m.active && m.profileId && m.profileId !== me ? (
      <span data-message-start="">
        <MessageButton
          label={text("staff.panel.message")}
          kind="colleague"
          name={m.name}
          withId={m.profileId}
        />
      </span>
    ) : undefined;

  let body;
  if (member.isError) {
    body = (
      <ErrorState
        title={text("common.state.failed.title")}
        body={text("common.state.failed.body")}
        onRetry={() => void member.refetch()}
      />
    );
  } else if (!m) {
    body = (
      <div aria-hidden="true" className="flex flex-col gap-3">
        <Skeleton shape="text" />
        <Skeleton shape="row" />
      </div>
    );
  } else {
    const missing = missingFor(m);
    body = (
      <div data-staff-panel={m.id} className="flex flex-col gap-6 pt-2">
        <StaffRoles member={m} orgId={orgId} />
        <PanelPart title={text("staff.panel.certificates")}>
          {m.certificates === null ? (
            <p data-certificates="hidden" className="m-0">
              {text("staff.panel.certificates.notShared", { name: m.name })}
            </p>
          ) : (
            <>
              {m.certificates.length === 0 && (
                <p className="m-0">{text("staff.panel.certificates.none")}</p>
              )}
              {m.certificates.map((c) => (
                <DeadlineRow
                  key={`${c.typeKey}-${c.name}`}
                  title={c.name}
                  kind="certificate"
                  held
                  date={c.validUntil}
                />
              ))}
              {missing.map((x) => (
                <p key={`${x.role}-${x.certificate}`} className="m-0">
                  {text("staff.panel.certificates.missing", {
                    role: x.role,
                    certificate: x.certificate,
                  })}
                </p>
              ))}
            </>
          )}
        </PanelPart>
        <PanelPart title={text("staff.panel.shifts")}>
          {m.shifts.length === 0 ? (
            <p className="m-0">{text("staff.panel.shifts.none")}</p>
          ) : (
            <ul className="m-0 flex list-none flex-col gap-3 p-0 text-text-primary">
              {m.shifts.map((s) => (
                <li key={s.shiftId} className="flex flex-col gap-0.5">
                  <ShiftLine
                    day={s.day}
                    startsAt={s.startsAt}
                    endsAt={s.endsAt}
                    name={s.name}
                    roleName={s.roleName}
                  />
                  <Link
                    className="w-fit text-[13px] leading-5"
                    to={href("projectTeam", { id: s.projectId })}
                  >
                    {s.projectName}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </PanelPart>
        {m.isOwner && m.rates !== null && (
          <StaffRate member={m} orgId={orgId} />
        )}
        <p className="m-0 border-t border-border-subtle pt-4 text-[13px] leading-5">
          {text("staff.panel.access")}{" "}
          {m.isOwner && (
            <Link to={href("settingsTeam")}>
              {text("staff.panel.access.link")}
            </Link>
          )}
        </p>
      </div>
    );
  }

  return (
    <SidePanel open onClose={onClose} title={m?.name ?? name} footer={message}>
      {body}
    </SidePanel>
  );
}
