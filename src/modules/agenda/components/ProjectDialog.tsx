// A project opened from the agenda: who stands on it, and the way to the project (G1 3: "Klikken toont
// wie"). Only who accepted a job counts; who is still invited is on the tab Mensen (ARCHITECTUUR 3.83).
import { formatShortDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Button, Modal } from "~/core/ui";
import type { AgendaItem } from "~/modules/agenda/agenda";

export interface ProjectDialogProps {
  project: AgendaItem | null;
  onClose: () => void;
}

export function ProjectDialog({ project, onClose }: ProjectDialogProps) {
  const text = useText();
  if (!project) return null;
  const people = project.people ?? [];
  return (
    <Modal
      open
      onClose={onClose}
      title={project.projectName ?? ""}
      footer={
        <Button variant="primary" href={href("project", { id: project.id! })}>
          {text("agenda.project.open")}
        </Button>
      }
    >
      <div className="flex flex-col gap-3">
        <p className="m-0 text-[14px] text-text-secondary">
          {project.startsOn === project.endsOn
            ? formatShortDay(project.startsOn)
            : text("agenda.period", { from: formatShortDay(project.startsOn), to: formatShortDay(project.endsOn) })}
        </p>
        <h3 className="m-0 text-[14px] font-semibold">{text("agenda.project.people")}</h3>
        {people.length === 0 ? (
          <p className="m-0 text-[14px] text-text-secondary">{text("agenda.project.nobody")}</p>
        ) : (
          <ul data-project-people="" className="m-0 flex list-disc flex-col gap-1 pl-5 text-[14px]">
            {people.map((name, i) => (
              <li key={`${name}-${i}`}>{name}</li>
            ))}
          </ul>
        )}
      </div>
    </Modal>
  );
}
