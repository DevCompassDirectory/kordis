// The grid of Beschikbaarheid (J15 3): the crewleden as rows on name, the days as columns, per cell Kan, Bezet,
// Onbekend or Ingezet, never why and never hours. Ingezet is a link: to the request (J12) with the company, or to
// Inhuur of the own project (J2). Under the grid per day and role how many can. On a phone per day three short
// lists: who can, who is deployed, who is busy. It must hold forty people and a month (J15 8): one table, no
// component per cell.
import { Link } from "react-router";
import { formatDay, formatShortDay } from "~/core/i18n/format";
import "~/core/i18n/crewSupply";
import "~/core/i18n/planning";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import type { CrewDay, DayAnswer } from "~/modules/crew/crewMembers";

/** The word of a day, the same in J14 and J15. */
export const answerWord: Record<DayAnswer, TextKey> = {
  can: "shift.availability.free",
  busy: "shift.availability.busy",
  unknown: "shift.availability.unknown",
  deployed: "crew.availability.deployed",
};

/** Busy has a dashed edge, so it reads without colour; never green or orange (CLAUDE.md). */
export function dayCellClass(answer: DayAnswer): string {
  switch (answer) {
    case "busy":
      return "border border-dashed border-border-default text-text-secondary";
    case "deployed":
      return "border border-border-strong bg-surface";
    case "unknown":
      return "border border-border-subtle text-text-muted";
    default:
      return "border border-border-subtle bg-surface-sunken";
  }
}

export interface GridRow {
  id: string;
  name: string;
  roleIds: string[];
  days: CrewDay[];
}

export interface AvailabilityGridProps {
  days: string[];
  rows: GridRow[];
  /** The roles to count under the grid, on name. */
  roles: Array<[string, string]>;
  /** The days of the request it opened from. */
  highlight: { from: string; to: string } | null;
  requestNames: Map<string, string>;
  projectNames: Map<string, string>;
}

function useDeployment(requestNames: Map<string, string>, projectNames: Map<string, string>) {
  const text = useText();
  return (d: CrewDay): { to: string; label: string } | null => {
    if (d.requestId) {
      const orgName = requestNames.get(d.requestId);
      return { to: href("crewRequest", { id: d.requestId }), label: orgName ? text("crew.availability.deployed.at", { orgName }) : text("crew.availability.deployed") };
    }
    if (d.projectId) {
      const project = projectNames.get(d.projectId);
      return { to: href("projectTeam", { id: d.projectId }), label: project ? text("crew.availability.deployed.own", { project }) : text("crew.availability.deployed") };
    }
    return null;
  };
}

export function AvailabilityGrid({ days, rows, roles, highlight, requestNames, projectNames }: AvailabilityGridProps) {
  const text = useText();
  const deployment = useDeployment(requestNames, projectNames);
  // Per member per day, so a cell is one lookup.
  const byRow = new Map(rows.map((r) => [r.id, new Map(r.days.map((d) => [d.day, d]))]));
  const answerOf = (rowId: string, day: string): CrewDay => byRow.get(rowId)?.get(day) ?? { day, answer: "unknown", requestId: null, projectId: null };
  const canCount = (roleId: string, day: string) => rows.filter((r) => r.roleIds.includes(roleId) && answerOf(r.id, day).answer === "can").length;
  const inRequest = (day: string) => highlight !== null && day >= highlight.from && day <= highlight.to;

  const cell = (row: GridRow, day: string) => {
    const d = answerOf(row.id, day);
    const link = d.answer === "deployed" ? deployment(d) : null;
    return (
      <td key={day} data-day={day} data-answer={d.answer} className="p-0.5 align-top">
        <span className={`flex min-h-9 items-center rounded-md px-1.5 py-1 text-[12px] leading-4 ${dayCellClass(d.answer)}`}>
          {link ? <Link to={link.to}>{link.label}</Link> : text(answerWord[d.answer])}
        </span>
      </td>
    );
  };

  return (
    <div data-block="availability-grid" className="flex flex-col gap-4">
      <div className="hidden overflow-x-auto md:block">
        <table className="w-max min-w-full border-separate border-spacing-0 text-[13px] leading-5">
          <thead>
            <tr>
              <th scope="col" className="sticky left-0 z-10 bg-surface px-2 py-2 text-left font-medium">
                {text("crew.availability.grid.person")}
              </th>
              {days.map((day) => (
                <th
                  key={day}
                  scope="col"
                  data-day={day}
                  {...(inRequest(day) ? { "data-request-day": "" } : {})}
                  className={`min-w-[92px] px-1 py-2 text-left font-medium whitespace-nowrap ${inRequest(day) ? "border-b-2 border-interactive" : ""}`}
                >
                  {formatShortDay(day)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} data-crew-row={row.id}>
                <th scope="row" className="sticky left-0 z-10 bg-surface px-2 py-1 text-left font-normal whitespace-nowrap">
                  <Link to={href("crewMember", { id: row.id })}>{row.name}</Link>
                </th>
                {days.map((day) => cell(row, day))}
              </tr>
            ))}
          </tbody>
          {roles.length > 0 && (
            <tfoot data-block="availability-totals">
              <tr>
                <th scope="colgroup" colSpan={days.length + 1} className="px-2 pt-4 pb-1 text-left font-semibold">
                  {text("crew.availability.total.title")}
                </th>
              </tr>
              {roles.map(([id, name]) => (
                <tr key={id} data-total-role={id}>
                  <th scope="row" className="sticky left-0 z-10 bg-surface px-2 py-1 text-left font-normal whitespace-nowrap">
                    {name}
                  </th>
                  {days.map((day) => (
                    <td key={day} data-day={day} className="px-1.5 py-1 tabular-nums">
                      {canCount(id, day)}
                    </td>
                  ))}
                </tr>
              ))}
            </tfoot>
          )}
        </table>
      </div>

      <div data-block="availability-phone" className="flex flex-col gap-4 md:hidden">
        {days.map((day) => {
          const lists: Array<{ answer: DayAnswer; key: TextKey }> = [
            { answer: "can", key: "shift.availability.free" },
            { answer: "deployed", key: "crew.availability.deployed" },
            { answer: "busy", key: "shift.availability.busy" },
          ];
          return (
            <section key={day} data-phone-day={day} className="flex flex-col gap-2 border-b border-border-subtle pb-3">
              <h3 className="m-0 text-[15px] font-semibold">{formatDay(day)}</h3>
              {lists.map(({ answer, key }) => {
                const who = rows.filter((r) => answerOf(r.id, day).answer === answer);
                return (
                  <div key={answer} data-list={answer}>
                    <h4 className="m-0 text-[13px] leading-5 font-medium text-text-secondary">{text(key)}</h4>
                    {who.length === 0 ? (
                      <p className="m-0 text-[14px] text-text-muted">{text("crew.availability.day.none")}</p>
                    ) : (
                      <ul className="m-0 list-none p-0 text-[14px] leading-[22px]">
                        {who.map((r) => {
                          const link = answer === "deployed" ? deployment(answerOf(r.id, day)) : null;
                          return (
                            <li key={r.id}>
                              <Link to={href("crewMember", { id: r.id })}>{r.name}</Link>
                              {link && (
                                <>
                                  {" · "}
                                  <Link to={link.to}>{link.label}</Link>
                                </>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                );
              })}
              {roles.length > 0 && <h4 className="m-0 text-[13px] leading-5 font-medium text-text-secondary">{text("crew.availability.total.title")}</h4>}
              {roles.length > 0 && (
                <ul className="m-0 list-none p-0 text-[13px] leading-5 text-text-secondary">
                  {roles.map(([id, name]) => (
                    <li key={id}>{text("crew.availability.total.row", { role: name, count: canCount(id, day) })}</li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
