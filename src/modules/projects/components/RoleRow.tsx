// A role on the project (E4.6 3): name, period and country, how many people, the requirements, and the
// eleven questions answered or how many are open. No price: that belongs with the agreement with a person.
import { Link, useNavigate } from "react-router";
import { formatDay } from "~/core/i18n/format";
import "~/core/i18n/projects";
import "~/core/i18n/roles";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { cx, Dropdown, focusRing, ListRow } from "~/core/ui";
import { RoleCertificates } from "~/modules/projects/components/RoleCertificates";
import { countryKey, isWorkCountry } from "~/modules/projects/projects";
import { type ProjectRole, questionsOpen } from "~/modules/projects/roles";

interface Props {
  projectId: string;
  role: ProjectRole;
  names: Map<string, string>;
  onRemove: (role: ProjectRole) => void;
}

export function RoleRow({ projectId, role, names, onRemove }: Props) {
  const text = useText();
  const navigate = useNavigate();
  const open = questionsOpen(role);
  const to = href("projectRole", { id: projectId, roleId: role.id });
  const country = isWorkCountry(role.countryCode) ? text(countryKey(role.countryCode)) : role.countryCode;
  return (
    <ListRow
      stackOnPhone
      primary={
        <span className="flex flex-col gap-1.5">
          <Link to={to} data-role={role.id} className={cx("font-medium text-text-primary no-underline hover:underline", focusRing)}>
            {role.name}
          </Link>
          <RoleCertificates certificates={role.certificates} names={names} />
        </span>
      }
      secondary={[
        `${text("common.period", { from: formatDay(role.startsOn), to: formatDay(role.endsOn) })} · ${country}`,
        text("roles.row.count", { hired: role.hired, needed: role.headcount }),
        open === 0 ? text("roles.row.questions.done") : text("roles.row.questions.open", { count: open }),
      ]}
      trailing={
        <Dropdown
          align="end"
          trigger={text("common.more")}
          items={[
            { label: text("roles.row.open"), onSelect: () => void navigate(to) },
            { label: text("roles.delete"), danger: true, onSelect: () => onRemove(role) },
          ]}
        />
      }
    />
  );
}
