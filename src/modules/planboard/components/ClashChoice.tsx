// Een botsing openen (J5 4): both places stand at the own company, so the planner chooses which of the two he
// opens. Each choice is Inhuur of that project with the shift chosen; nothing changes here.
import { useText } from "~/core/i18n/useText";
import { useShiftText } from "~/core/patterns";
import { Button, Modal } from "~/core/ui";
import { type ClashLine, teamHref } from "~/modules/planboard/board";

export interface ClashChoiceProps {
  line: (ClashLine & { other: NonNullable<ClashLine["other"]> }) | null;
  projectName: (id: string) => string;
  onClose: () => void;
}

export function ClashChoice({ line, projectName, onClose }: ClashChoiceProps) {
  const text = useText();
  const shiftText = useShiftText();
  if (!line) return null;
  const places = [line.shift, line.other.shift];
  return (
    <Modal
      open
      onClose={onClose}
      title={text("planBoard.clash.title")}
      footer={
        <Button variant="secondary" onClick={onClose}>
          {text("common.cancel")}
        </Button>
      }
    >
      <div className="flex flex-col gap-4" data-clash-choice="">
        <p className="m-0 text-[14px] leading-[22px]">
          {text("planBoard.clash.body", { name: line.person.name ?? "" })}
        </p>
        <ul className="m-0 flex list-none flex-col gap-2 p-0">
          {places.map((shift) => (
            <li key={shift.id}>
              <Button
                variant="secondary"
                size="lg"
                block
                href={teamHref(shift.projectId, shift.id)}
                className="h-auto min-h-10 justify-start py-2 text-left whitespace-normal"
              >
                {text("planBoard.clash.option", {
                  project: projectName(shift.projectId),
                  shift: shiftText(shift),
                })}
              </Button>
            </li>
          ))}
        </ul>
      </div>
    </Modal>
  );
}
