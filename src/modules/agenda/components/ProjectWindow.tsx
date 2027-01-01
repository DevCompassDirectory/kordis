// The window at a project in the agenda (O.57, proef bedrijf/agenda.html, ARCHITECTUUR 3.206): who stands on it and
// the way to the project. First the own people, the project lead first with his role, then the zzp'ers, then each
// supplier with how many of his people. Five lines, the rest behind "{n} anderen". The open places link to Inplannen
// only for whoever may plan there. It replaces the Modal ProjectDialog.
import { ChevronDown } from "lucide-react";
import { useId, useState } from "react";
import { Link } from "react-router";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { cx, focusRing, Popover } from "~/core/ui";
import type { AgendaProject } from "~/modules/agenda/agenda";
import { personLabel } from "~/modules/agenda/agendaEvents";

/** The lines shown before "{n} anderen". */
export const FIRST_PEOPLE = 5;

const row =
  "m-0 min-w-0 px-3.5 py-1 text-[13px] leading-5 [overflow-wrap:anywhere]";
const link = cx(
  focusRing,
  "flex items-center gap-2 px-3.5 py-2 text-[13px] leading-5 font-medium text-interactive no-underline hover:bg-surface-sunken hover:underline",
);

export interface ProjectWindowProps {
  project: AgendaProject;
  anchor: HTMLElement;
  onClose: () => void;
}

export function ProjectWindow({
  project,
  anchor,
  onClose,
}: ProjectWindowProps) {
  const text = useText();
  const restId = useId();
  const [all, setAll] = useState(false);
  const lines = project.people.map((person) => ({
    key: person.key,
    label: personLabel(text, person),
  }));
  const rest = lines.slice(FIRST_PEOPLE);
  return (
    <Popover
      anchor={anchor}
      onClose={onClose}
      label={project.name}
      className="w-[300px]"
    >
      <p className="m-0 px-3.5 pt-2 pb-1 text-[14px] leading-5 font-semibold [overflow-wrap:anywhere]">
        {project.name}
      </p>
      {lines.length === 0 ? (
        <p className={cx(row, "text-text-secondary")}>
          {text("agenda.who.nobody")}
        </p>
      ) : (
        <ul data-project-people="" className="m-0 list-none p-0">
          {lines.slice(0, FIRST_PEOPLE).map((line) => (
            <li key={line.key} className={row}>
              {line.label}
            </li>
          ))}
        </ul>
      )}
      {rest.length > 0 && (
        <>
          <button
            type="button"
            aria-expanded={all}
            aria-controls={restId}
            onClick={() => setAll((open) => !open)}
            className={cx(
              focusRing,
              "flex items-center gap-1 px-3.5 py-1 text-left text-[13px] leading-5 font-medium text-interactive hover:underline",
            )}
          >
            {text("agenda.who.more", { count: rest.length })}
            <ChevronDown
              aria-hidden="true"
              className={cx(
                "size-3.5 transition-transform",
                all && "rotate-180",
              )}
            />
          </button>
          <ul
            id={restId}
            hidden={!all}
            className="m-0 mx-3.5 mb-1 max-h-[200px] list-none overflow-y-auto border-l-2 border-border-subtle p-0"
          >
            {rest.map((line) => (
              <li key={line.key} className={cx(row, "px-2.5")}>
                {line.label}
              </li>
            ))}
          </ul>
        </>
      )}
      {project.open > 0 && project.canPlan && (
        <Link
          to={href("projectTeam", { id: project.id })}
          data-open-places=""
          className={link}
        >
          <i
            aria-hidden="true"
            className="block size-2 flex-none rounded-full border-2 border-interactive bg-surface"
          />
          {text("agenda.who.open", { count: project.open })}
        </Link>
      )}
      <Link
        to={href("projectRoles", { id: project.id })}
        className={cx(link, "mt-1 border-t border-border-subtle")}
      >
        {text("agenda.project.open")}
      </Link>
    </Popover>
  );
}
