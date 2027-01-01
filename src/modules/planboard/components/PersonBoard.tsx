// Per persoon (J5 3.5, proef planbord.html), the default: one table, with a band per group (Eigen medewerkers,
// Zzp'ers, Via {leverancier}). A row is a person with his avatar and what he is; a cell has the project, the times
// and the role, filled for vast and dashed for voorlopig. A clash has a dark outline and a mark, never at crew of a
// supplier. An own member on a free day says kan, unless his own agenda is busy. A cell opens Inplannen.
import { Clock3 } from "lucide-react";
import { Link } from "react-router";
import { useText } from "~/core/i18n/useText";
import { DayGrid, DayGridEntry, GridMark } from "~/core/patterns";
import { HelpTip } from "~/core/content/HelpTip";
import { Avatar, cx, focusRing } from "~/core/ui";
import { awaitsAnswer, type PersonGroup, type PersonRow, personClash, placeForm, teamHref } from "~/modules/planboard/board";
import { cellTitle, timeText } from "~/modules/planboard/components/words";

export interface PersonBoardProps {
  groups: PersonGroup[];
  days: string[];
  projectName: (id: string) => string;
  roleName: (id: string) => string;
}

export const entryLink = cx(focusRing, "mb-1 block rounded-[7px] last:mb-0 hover:[&>[data-day-grid-entry]]:border-interactive");

export function PersonBoard({ groups, days, projectName, roleName }: PersonBoardProps) {
  const text = useText();
  const sub = (row: PersonRow) =>
    row.sub.kind === "role"
      ? text(`common.role.${row.sub.role}` as "common.role.employee")
      : row.sub.kind === "worker"
        ? text("planBoard.row.worker")
        : row.sub.kind === "supplier"
          ? text("planBoard.row.supplier")
          : text("planBoard.row.via", { name: row.sub.name });
  return (
    <div data-board="person">
      <DayGrid
        label={text("planBoard.view.person")}
        corner={text("planBoard.grid.person")}
        days={days}
        sections={groups.map((g) => ({
          key: g.key,
          label:
            g.who === "crew"
              ? text("planBoard.group.supplier", { name: g.supplier ?? "" })
              : text(g.who === "staff" ? "planBoard.group.staff" : "planBoard.group.workers"),
          rows: g.rows,
        }))}
        rowKey={(row) => row.key}
        rowLabel={(row) => (
          <span className="flex min-w-0 items-center gap-2">
            <Avatar name={row.name} size="md" />
            <span className="flex min-w-0 flex-col">
              <span className="truncate text-[13px] leading-[18px] font-medium">{row.name}</span>
              <span className="truncate text-[12px] leading-4 text-text-secondary">{sub(row)}</span>
            </span>
          </span>
        )}
        cell={(row, day) => {
          const entries = row.cells.get(day) ?? [];
          if (entries.length === 0)
            return row.canBeFree && !row.busy.has(day) ? (
              <span data-cell-free="" className="block px-0.5 py-[5px] text-[11px] leading-[15px] text-text-muted">
                {text("planBoard.cell.free")}
              </span>
            ) : null;
          return entries.map(({ shift, person }) => {
            const clash = personClash(person);
            const project = projectName(shift.projectId);
            return (
              <Link key={person.id} to={teamHref(shift.projectId, shift.id)} className={entryLink} data-entry={person.id}>
                <DayGridEntry
                  name={project}
                  time={timeText(text, shift)}
                  detail={roleName(person.roleId)}
                  title={cellTitle(text, shift, person, project, roleName(person.roleId))}
                  form={placeForm(person)}
                  clash={clash ? <GridMark label={text("planBoard.cell.clash")}>!</GridMark> : undefined}
                  mark={awaitsAnswer(person) ? <ChangedMark /> : undefined}
                />
              </Link>
            );
          });
        }}
        footer={<Legend kind="person" />}
      />
    </div>
  );
}

/** A change that waits for an answer from the zzp'er or the supplier: a quiet ring with a clock. */
export function ChangedMark() {
  const text = useText();
  return (
    <GridMark quiet label={text("planBoard.cell.changed")}>
      <Clock3 className="size-[9px]" strokeWidth={2.5} />
    </GridMark>
  );
}

/** What the shapes mean, under the grid inside its card: a shape with a word, never only a colour. */
export function Legend({ kind }: { kind: "person" | "project" }) {
  const text = useText();
  const item = "inline-flex items-center gap-1.5";
  const swatch = "inline-block h-2.5 w-3.5 flex-none rounded-[3px] border";
  return (
    <p data-legend={kind} className="m-0 flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[12px] leading-[18px] text-text-secondary">
      {kind === "person" ? (
        <>
          <span className={item}>
            <span aria-hidden="true" className={cx(swatch, "border-border-tint bg-interactive-subtle")} />
            {text("planBoard.legend.firm")}
          </span>
          <span className={item}>
            <span aria-hidden="true" className={cx(swatch, "border-dashed border-border-tint")} />
            {text("planBoard.legend.provisional")}
            <HelpTip text={text("planBoard.legend.help")} article="standen" />
          </span>
          <span className={item}>
            <GridMark>!</GridMark>
            {text("planBoard.legend.clash")}
          </span>
          <span className={item}>
            <ChangedMark />
            {text("planBoard.legend.changed")}
          </span>
          <span>{text("planBoard.legend.free")}</span>
        </>
      ) : (
        <>
          <span>{text("planBoard.legend.filled")}</span>
          <span className={item}>
            <GridMark>!</GridMark>
            {text("planBoard.legend.open")}
          </span>
        </>
      )}
    </p>
  );
}
