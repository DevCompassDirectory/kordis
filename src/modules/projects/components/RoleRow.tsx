// A role on the project (E4.6 3): name, period and country, how many people, the requirements, and the
// eleven questions answered or how many are open. No price: that belongs with the agreement with a person.
// Three lines: the name with the questions as a label, then period, country and hired, then the requirements.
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
  /** The places of this role in the shifts. Null while the project has no shifts: then the number on the role. */
  places?: number | null;
}

export function RoleRow({
  projectId,
  role,
  names,
  onRemove,
  places = null,
}: Props) {
  const text = useText();
  const navigate = useNavigate();
  const open = questionsOpen(role);
  const to = href("projectRole", { id: projectId, roleId: role.id });
  const country = isWorkCountry(role.countryCode)
    ? text(countryKey(role.countryCode))
    : role.countryCode;
  return (
    <ListRow
      primary={
        <span className="flex flex-col gap-1.5">
          <span className="flex flex-wrap items-center gap-2.5">
            <Link
              to={to}
              data-role={role.id}
              className={cx(
                "text-[14px] leading-[22px] font-medium text-text-primary no-underline hover:underline",
                focusRing,
              )}
            >
              {role.name}
            </Link>
            <span
              data-questions={open === 0 ? "done" : "open"}
              className="inline-flex h-[22px] items-center rounded-sm border border-border-subtle bg-surface-sunken px-2 text-[12px] leading-none font-normal text-text-secondary"
            >
              {open === 0
                ? text("roles.row.questions.done")
                : text("roles.row.questions.open", { count: open })}
            </span>
          </span>
          <span className="text-[13px] leading-5 font-normal text-text-secondary tabular-nums">
            {`${text("common.period", { from: formatDay(role.startsOn), to: formatDay(role.endsOn) })} · ${country} · ${places === null ? text("roles.row.needed", { count: role.headcount }) : places === 0 ? text("project.count.slots.none") : text("days.count.slots", { count: places })}`}
          </span>
          <RoleCertificates
            certificates={role.certificates}
            names={names}
            showNone={false}
          />
        </span>
      }
      trailing={
        <Dropdown
          align="end"
          trigger={text("common.more")}
          items={[
            {
              label: text("roles.row.open"),
              onSelect: () => void navigate(to),
            },
            {
              label: text("roles.delete"),
              danger: true,
              onSelect: () => onRemove(role),
            },
          ]}
        />
      }
    />
  );
}
