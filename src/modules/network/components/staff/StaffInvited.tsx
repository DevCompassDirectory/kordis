// Uitgenodigd and Eerder in Eigen personeel (J6 3): who has not accepted yet, with the roles that hold after
// accepting, and who has no access any more. The invitation itself is managed in Team en rollen (H3), by the owner.
import { Link } from "react-router";
import { formatDay, formatMomentDate } from "~/core/i18n/format";
import "~/core/i18n/network";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Card, Disclosure } from "~/core/ui";
import type { StaffInvitation, StaffOverview } from "~/modules/network/staff";

export function StaffInvited({ invitations, owner }: { invitations: StaffInvitation[]; owner: boolean }) {
  const text = useText();
  if (invitations.length === 0) return null;
  return (
    <Card title={text("staff.invited.title")}>
      <div data-staff-invited="" className="flex flex-col gap-3">
        <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("staff.invited.note")}</p>
        <ul className="m-0 flex list-none flex-col gap-2 p-0">
          {invitations.map((i) => (
            <li key={i.tokenId} className="flex flex-col">
              <span className="font-medium">{i.email}</span>
              <span className="text-[13px] text-text-secondary">{text("staff.invited.since", { date: formatMomentDate(i.sentAt) })}</span>
              {i.roles.length > 0 && (
                <span className="text-[13px] text-text-secondary">
                  {text("staff.invited.roles", { roles: i.roles.map((r) => r.name).join(", ") })}
                </span>
              )}
            </li>
          ))}
        </ul>
        {owner && (
          <Link className="w-fit text-[14px]" to={href("settingsTeam")}>
            {text("staff.invited.manage")}
          </Link>
        )}
      </div>
    </Card>
  );
}

function Earlier({ earlier }: { earlier: StaffOverview["earlier"] }) {
  const text = useText();
  return (
    <Disclosure summary={text("network.filter.earlier")}>
      <ul data-staff-earlier="" className="m-0 flex list-none flex-col gap-1.5 p-0">
        {earlier.map((e) => (
          <li key={e.id}>
            <span className="font-medium">{e.name}</span>{" "}
            <span className="text-[13px] text-text-secondary">{text("staff.earlier.row", { date: formatDay(e.since.slice(0, 10)) })}</span>
          </li>
        ))}
      </ul>
    </Disclosure>
  );
}

StaffInvited.Earlier = Earlier;
