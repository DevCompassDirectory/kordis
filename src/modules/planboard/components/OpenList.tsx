// Wat open is (J5 3.3, proef planbord.html): only when there is something, at the top. First the clashes, then the
// open places bundled per project, shift and role over the week, then more people than needed. The button follows
// the state: a yes that stands nowhere goes to Inplannen, asked without an answer to Uitvragen, the rest to
// Uitvragen to ask someone. The first five, with Alle tonen. Dark grey for a clash, never red (J5 8).
import { type ReactNode, useState } from "react";
import { Link } from "react-router";
import { HelpTip } from "~/core/content/HelpTip";
import { formatShortDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Button, Card, cx, focusRing } from "~/core/ui";
import {
  askHref,
  type ClashLine,
  type OpenBundle,
  type OverLine,
  teamHref,
} from "~/modules/planboard/board";
import { daysText, shiftText } from "~/modules/planboard/components/words";

const shown = 5;

export interface OpenListProps {
  clashes: ClashLine[];
  bundles: OpenBundle[];
  over: OverLine[];
  projectName: (id: string) => string;
  roleName: (id: string) => string;
}

type Line =
  | { kind: "clash"; line: ClashLine }
  | { kind: "open"; line: OpenBundle }
  | { kind: "over"; line: OverLine };

function Sign({ strong }: { strong?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cx(
        "mt-px inline-grid size-[22px] flex-none place-items-center rounded-full text-[12px] font-bold",
        strong
          ? "bg-surface-sunken text-text-primary shadow-[inset_0_0_0_1.5px_var(--color-text-secondary)]"
          : "bg-interactive-subtle text-interactive",
      )}
    >
      !
    </span>
  );
}

export function OpenList({ clashes, bundles, over, projectName, roleName }: OpenListProps) {
  const text = useText();
  const [all, setAll] = useState(false);
  const lines: Line[] = [
    ...clashes.map((line) => ({ kind: "clash" as const, line })),
    ...bundles.map((line) => ({ kind: "open" as const, line })),
    ...over.map((line) => ({ kind: "over" as const, line })),
  ];
  const places = bundles.reduce((n, b) => n + b.open, 0);
  if (lines.length === 0) return null;
  const visible = all ? lines : lines.slice(0, shown);
  return (
    <Card
      title={text("planBoard.open.title")}
      count={text("planBoard.count.slots", { count: places })}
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
      <ul data-open-list="" className="m-0 flex list-none flex-col divide-y divide-border-subtle p-0">
        {visible.map((item) => {
          if (item.kind === "clash") {
            const { line } = item;
            const project = projectName(line.open.shift.projectId);
            const words = line.other
              ? text("planBoard.open.clash.line", {
                  name: line.name,
                  day: formatShortDay(line.day),
                  project,
                  shift: shiftText(text, line.open.shift),
                  other: projectName(line.other.shift.projectId),
                  otherShift: shiftText(text, line.other.shift),
                })
              : text("planBoard.open.clash.busy", {
                  name: line.name,
                  day: formatShortDay(line.day),
                  project,
                  shift: shiftText(text, line.open.shift),
                });
            return (
              <Row
                key={line.key}
                kind="clash"
                sign={<Sign strong />}
                title={
                  <span className="inline-flex items-center gap-1.5">
                    {text("planBoard.open.clash.title")}
                    <HelpTip text={text("planBoard.open.clash.help")} article="inplannen" />
                  </span>
                }
                meta={words}
                actions={
                  <>
                    <Button variant="secondary" size="sm" href={teamHref(line.open.shift.projectId, line.open.shift.id)}>
                      {text("planBoard.open.clash.solve", { project })}
                    </Button>
                    {line.other && (
                      <Link
                        to={teamHref(line.other.shift.projectId, line.other.shift.id)}
                        className={cx(focusRing, "rounded-sm text-[12.5px] leading-5 text-text-secondary hover:text-text-primary")}
                      >
                        {text("planBoard.open.clash.other", { project: projectName(line.other.shift.projectId) })}
                      </Link>
                    )}
                  </>
                }
              />
            );
          }
          if (item.kind === "open") {
            const { line } = item;
            const where = {
              project: projectName(line.projectId),
              days: daysText(line.days),
              shift: line.shiftName,
              role: roleName(line.roleId),
            };
            const state =
              line.next === "team"
                ? text("planBoard.open.yes")
                : line.next === "ask"
                  ? text("planBoard.open.asked", { count: line.asked })
                  : null;
            return (
              <Row
                key={line.key}
                kind="open"
                sign={<Sign />}
                title={text("planBoard.open.slot", { count: line.open })}
                meta={state ? text("planBoard.open.whereState", { ...where, state }) : text("planBoard.open.where", where)}
                actions={
                  <Button
                    variant="secondary"
                    size="sm"
                    href={line.next === "team" ? teamHref(line.projectId, line.first.id) : askHref(line.projectId)}
                  >
                    {text(
                      line.next === "team"
                        ? "planBoard.open.toTeam"
                        : line.next === "ask"
                          ? "planBoard.open.toAsk"
                          : "planBoard.open.askNew",
                    )}
                  </Button>
                }
              />
            );
          }
          const { line } = item;
          return (
            <Row
              key={line.key}
              kind="over"
              sign={<Sign />}
              title={text("planBoard.open.over", { count: line.count })}
              meta={text("planBoard.open.where", {
                project: projectName(line.shift.projectId),
                days: formatShortDay(line.shift.day),
                shift: line.shift.name,
                role: roleName(line.roleId),
              })}
              actions={
                <Button variant="secondary" size="sm" href={teamHref(line.shift.projectId, line.shift.id)}>
                  {text("planBoard.open.toTeam")}
                </Button>
              }
            />
          );
        })}
      </ul>
    </Card>
  );
}

function Row({
  kind,
  sign,
  title,
  meta,
  actions,
}: {
  kind: Line["kind"];
  sign: ReactNode;
  title: ReactNode;
  meta: string;
  actions: ReactNode;
}) {
  return (
    <li
      data-open-line={kind}
      className="flex items-start gap-3 px-4 py-3 max-[700px]:flex-wrap"
    >
      {sign}
      <div className="flex min-w-0 flex-1 flex-col max-[700px]:basis-[calc(100%-50px)]">
        <span className="text-[14px] leading-[22px] font-semibold text-text-primary">{title}</span>
        <span className="text-[13px] leading-5 text-text-secondary [overflow-wrap:anywhere]">{meta}</span>
      </div>
      <div className="flex flex-none flex-col items-end gap-1 max-[700px]:flex-1 max-[700px]:basis-full">
        {actions}
      </div>
    </li>
  );
}
