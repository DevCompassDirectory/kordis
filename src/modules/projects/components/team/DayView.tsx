// Per dag (J2 3), as an accordion (ARCHITECTUUR 3.102): closed a day shows its shifts and how many places are
// filled, asked and open; open it shows per shift the roles with their places. Per day the shifts, per shift the roles with their places. An open place is a choice; whoever
// stands is a SlotRow. The planner can choose one place, all open places of a role on the day, or the same place
// on all days. More people than needed: the count says it, with Kies wie blijft (J2 5).
import { dayOfWeek, formatDay, weekdayName } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { ShiftLine, useShiftText } from "~/core/patterns";
import { Accordion, AccordionCount, AccordionItem, Button, Checkbox } from "~/core/ui";
import { type Planning, type PlanningShift, shiftCount } from "~/modules/projects/planning";
import { openPlaces, type Slot, slotKey, slotsOfRoleOnDay, slotsOnAllDays, type TeamPerson, teamPeople } from "~/modules/projects/team";
import { SlotRow, type SlotRowProps } from "./SlotRow";

export interface DayViewProps {
  planning: Planning;
  roleNames: Map<string, string>;
  canEdit: boolean;
  selected: Set<string>;
  onToggle: (slots: Slot[], on: boolean) => void;
  onClear: (person: TeamPerson, shift: PlanningShift) => void;
  onRole: (person: TeamPerson, shift: PlanningShift) => void;
  onOver: (shift: PlanningShift, roleId: string) => void;
  /** A place of crew: its supplier and the withdraws (P.13a). */
  crewOf?: (person: TeamPerson) => SlotRowProps["crew"];
}

export function DayView({ planning, roleNames, canEdit, selected, onToggle, onClear, onRole, onOver, crewOf }: DayViewProps) {
  const text = useText();
  const days = [...new Set(planning.shifts.map((s) => s.day))].sort();
  const multiRole = roleNames.size > 1;
  const shiftText = useShiftText();
  return (
    <div data-view="day">
      <Accordion>
        {days.map((day) => {
          const shifts = planning.shifts.filter((s) => s.day === day);
          const total = shifts.reduce(
            (sum, s) => {
              const c = shiftCount(s);
              return { filled: sum.filled + c.filled, asked: sum.asked + c.asked, open: sum.open + c.open };
            },
            { filled: 0, asked: 0, open: 0 },
          );
          // A day where the planner chose a place stays open, so the choice is not hidden.
          const chosen = shifts.some((s) => s.needs.some((n) => selected.has(slotKey({ shiftId: s.id, roleId: n.roleId }))));
          return (
            <AccordionItem
              key={day}
              defaultOpen={chosen}
              title={<span data-day={day}>{text("days.day.title", { weekday: weekdayName(dayOfWeek(day)), date: formatDay(day) })}</span>}
              meta={shifts.map((s) => shiftText(s)).join(" · ")}
              aside={<AccordionCount>{text("status.slot.count", total)}</AccordionCount>}
            >
              <div className="flex flex-col gap-4 pt-2">
                {shifts.map((shift) => (
                  <section key={shift.id} data-shift={shift.id} className="flex flex-col gap-2">
                    <ShiftLine day={shift.day} startsAt={shift.startsAt} endsAt={shift.endsAt} name={shift.name} />
                    {shift.needs.map((need) => {
                      const role = roleNames.get(need.roleId) ?? "";
                      const count = shiftCount({ ...shift, needs: [need] });
                      const people = teamPeople(shift).filter((p) => p.roleId === need.roleId);
                      const open = openPlaces(shift, need.roleId);
                      const slot = { shiftId: shift.id, roleId: need.roleId };
                      return (
                        <div key={need.roleId} data-need={need.roleId} className="rounded-md border border-border-subtle px-3 py-2">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <span className="text-[14px] leading-5 font-medium">{role}</span>
                            <span className="text-[13px] leading-5 text-text-secondary">
                              {text("status.slot.count", { filled: count.filled, asked: count.asked, open: count.open })}
                              {count.over > 0 && <> · {text("status.slot.over", { count: count.over })}</>}
                            </span>
                          </div>
                          {people.length > 0 && (
                            <ul className="m-0 list-none p-0">
                              {people.map((p) => (
                                <SlotRow
                                  key={p.id}
                                  person={p}
                                  canEdit={canEdit}
                                  canChooseRole={multiRole && p.kind === "booking"}
                                  onClear={() => onClear(p, shift)}
                                  onRole={() => onRole(p, shift)}
                                  crew={p.kind === "crew" ? crewOf?.(p) : undefined}
                                />
                              ))}
                            </ul>
                          )}
                          {count.over > 0 && canEdit && (
                            <Button size="sm" variant="ghost" onClick={() => onOver(shift, need.roleId)}>
                              {text("team.over.title", { shift: shift.name })}
                            </Button>
                          )}
                          {open > 0 && canEdit && (
                            <div className="mt-1 flex flex-col gap-1">
                              <Checkbox name={`slot-${slotKey(slot)}`} checked={selected.has(slotKey(slot))} onChange={(on) => onToggle([slot], on)}>
                                {text("team.slot.open", { role })}
                              </Checkbox>
                              <div className="flex flex-wrap gap-2">
                                <Button size="sm" variant="ghost" onClick={() => onToggle(slotsOfRoleOnDay(planning, day, need.roleId), true)}>
                                  {text("team.select.role", { role })}
                                </Button>
                                <Button size="sm" variant="ghost" onClick={() => onToggle(slotsOnAllDays(planning, shift.id, need.roleId), true)}>
                                  {text("team.select.allDays")}
                                </Button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </section>
                ))}
              </div>
            </AccordionItem>
          );
        })}
      </Accordion>
    </div>
  );
}
