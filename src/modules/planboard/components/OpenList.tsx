// Wat open is (J5 3.3): only when there is something, at the top. A line per open place, clash or overbooking, with
// the project, the day, the shift and the role, and Naar Inhuur. On date. A card of the Startpunt: the title in its
// header band with the number, the lines from edge to edge, the first five and Alle tonen in the footer.
import { useState } from "react";
import { useText } from "~/core/i18n/useText";
import { Button, Card } from "~/core/ui";
import {
  type ClashLine,
  type OpenLine,
  teamHref,
} from "~/modules/planboard/board";
import { OpenMark, useWhere } from "~/modules/planboard/components/words";

const shown = 5;

export interface OpenListProps {
  lines: OpenLine[];
  projectName: (id: string) => string;
  roleName: (id: string) => string;
  /** A clash between two own places: the planner chooses which he opens. */
  onClash: (
    line: ClashLine & { other: NonNullable<ClashLine["other"]> },
  ) => void;
}

export function OpenList({
  lines,
  projectName,
  roleName,
  onClash,
}: OpenListProps) {
  const text = useText();
  const where = useWhere();
  const [all, setAll] = useState(false);
  if (lines.length === 0) return null;
  const visible = all ? lines : lines.slice(0, shown);
  return (
    <Card
      title={text("planBoard.open.title")}
      count={lines.length}
      as="h2"
      region
      flush
      footer={
        !all && lines.length > shown ? (
          <Button variant="ghost" size="sm" onClick={() => setAll(true)}>
            {text("planBoard.open.showAll", { count: lines.length })}
          </Button>
        ) : undefined
      }
    >
      <ul
        data-open-list=""
        className="m-0 flex list-none flex-col divide-y divide-border-subtle p-0"
      >
        {visible.map((line) => {
          const clash = line.kind === "clash" ? line : null;
          const role = roleName(
            clash ? clash.person.roleId : (line as { roleId: string }).roleId,
          );
          const words = clash
            ? text("planBoard.open.clash", {
                name: clash.person.name ?? "",
                role,
              })
            : line.kind !== "clash" &&
              text(
                line.kind === "open"
                  ? "planBoard.open.slot"
                  : "planBoard.open.over",
                { count: line.count, role },
              );
          const other = clash?.other ?? null;
          return (
            <li
              key={line.key}
              data-open-line={line.kind}
              className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2.5"
            >
              <div className="flex min-w-0 flex-1 basis-[16rem] items-start gap-2.5">
                <span className="mt-[3px] flex">
                  {line.kind === "clash" ? <ClashIcon /> : <OpenMark />}
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="text-[14px] leading-[22px] text-text-primary">
                    {words}
                  </span>
                  <span className="text-[13px] leading-5 text-text-secondary [overflow-wrap:anywhere]">
                    {where(line.shift, projectName(line.shift.projectId))}
                  </span>
                  {clash?.person.clash && (
                    <span className="text-[13px] leading-5 text-text-secondary">
                      {clash.person.clash.kind === "own_project"
                        ? text("status.slot.clash.ownProject", {
                            project: clash.person.clash.projectName,
                          })
                        : text("status.slot.clash.busy")}
                    </span>
                  )}
                </span>
              </div>
              {other ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => clash && onClash({ ...clash, other })}
                >
                  {text("planBoard.open.toTeam")}
                </Button>
              ) : (
                <Button
                  variant="secondary"
                  size="sm"
                  href={teamHref(line.shift.projectId, line.shift.id)}
                >
                  {text("planBoard.open.toTeam")}
                </Button>
              )}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

/** The sign of a clash in the list, as ClashMark draws it; the word stands in the line itself. */
function ClashIcon() {
  return (
    <svg
      aria-hidden="true"
      data-clash-icon=""
      viewBox="0 0 16 16"
      className="size-3.5 text-text-secondary"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path
        d="M5.5 2.5 2.5 5.5M2.5 2.5l3 3M8 3.5h5.5M8 8h5.5M2.5 12.5h11"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
