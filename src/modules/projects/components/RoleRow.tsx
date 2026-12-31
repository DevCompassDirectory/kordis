// A role on the project (E4.6 3): its name, how many per shift and in how many shifts, what it asks for, and how far the
// eleven questions are. No price: that belongs with the agreement with a person. Deleting stays here until O.48 puts it
// on the page of the role.
import { Link, useNavigate } from "react-router";
import "~/core/i18n/projects";
import "~/core/i18n/roles";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Button, cx, Dropdown, focusRing, Pill } from "~/core/ui";
import { RoleCertificates } from "~/modules/projects/components/RoleCertificates";
import { type ProjectRole, questionsOpen } from "~/modules/projects/roles";

interface Props {
  projectId: string;
  role: ProjectRole;
  names: Map<string, string>;
  /** Not there on an archived project. */
  onRemove?: (role: ProjectRole) => void;
  /** The places of this role in the shifts. Null while the planning is not there. */
  places: { slots: number; shifts: number } | null;
}

export function RoleRow({ projectId, role, names, onRemove, places }: Props) {
  const text = useText();
  const navigate = useNavigate();
  const open = questionsOpen(role);
  const to = href("projectRole", { id: projectId, roleId: role.id });
  const facts = [
    text("roles.row.perShift", { count: role.headcount }),
    places &&
      (places.shifts === 0
        ? text("roles.row.unplaced")
        : text("roles.row.placed", { slots: text("days.count.slots", { count: places.slots }), shifts: text("shift.count", { count: places.shifts }) })),
  ].filter(Boolean);
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-border-faint px-4 py-3.5 last:border-b-0 sm:px-5">
      <div className="flex min-w-0 flex-[1_1_14rem] flex-col gap-1.5">
        <div>
          <Link
            to={to}
            data-role={role.id}
            className={cx("text-[14.5px] leading-[22px] font-[550] text-text-primary no-underline [overflow-wrap:anywhere] hover:text-interactive", focusRing)}
          >
            {role.name}
          </Link>
          <p className="m-0 text-[13px] leading-5 text-text-secondary tabular-nums">{facts.join(" · ")}</p>
        </div>
        <RoleCertificates certificates={role.certificates} names={names} showNone={false} />
      </div>
      <div className="flex flex-wrap items-center gap-3 max-sm:w-full">
        <span data-questions={open === 0 ? "done" : "open"} className="max-sm:mr-auto">
          <Pill tone="brand">{open === 0 ? text("roles.row.questions.done", { count: role.questions }) : text("roles.row.questions.open", { count: open })}</Pill>
        </span>
        <span className="flex items-center gap-2">
          <Button size="sm" onClick={() => void navigate(to)}>
            {text("roles.row.open")}
          </Button>
          {onRemove && (
            <Dropdown
              align="end"
              size="sm"
              trigger={text("common.more")}
              items={[{ label: text("roles.delete"), danger: true, onSelect: () => onRemove(role) }]}
            />
          )}
        </span>
      </div>
    </li>
  );
}
