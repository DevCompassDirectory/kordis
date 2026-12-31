// Per dag (J2 3, D.7b): every day a card that folds open (ARCHITECTUUR 3.102). Closed: the date, the shifts, a bar
// of the filled places with 3/4, and one label: Bezet, {n} open or {n} gevraagd. Open: per shift and per role who
// stands, each a SlotRow, and the open places, each an OpenPlaceRow. Under them Kan (U.9e): who said yes and who a
// supplier named, on no place until the planner chooses. More people than needed: the count says it, with Kies wie
// blijft (J2 5). A role filter shows only that role.
import { useEffect, useRef, useState } from "react";
import { dayOfWeek, formatDay, weekdayName } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { ShiftLine, useShiftText } from "~/core/patterns";
import { Accordion, AccordionItem, Button, cx, Pill } from "~/core/ui";
import {
  type Planning,
  type PlanningShift,
  shiftCount,
} from "~/modules/projects/planning";
import {
  openPlaces,
  type Slot,
  slotKey,
  slotsOfRoleOnDay,
  slotsOnAllDays,
  type TeamPerson,
  teamPeople,
} from "~/modules/projects/team";
import { href } from "~/core/routing/paths";
import { askingOf, CanList, type CanEntry, canOf } from "~/modules/asks";
import { OpenPlaceRow, type OpenPlaceRowProps } from "./OpenPlaceRow";
import { SlotRow, type SlotRowProps } from "./SlotRow";

export interface DayViewProps {
  planning: Planning;
  projectId: string;
  roleNames: Map<string, string>;
  /** Only this role, or all roles. */
  roleFilter?: string | null;
  canEdit: boolean;
  selected: Set<string>;
  onToggle: (slots: Slot[], on: boolean) => void;
  /** Iemand kiezen: these places, and straight to the panel. */
  onChoose: (slots: Slot[]) => void;
  onClear: (person: TeamPerson, shift: PlanningShift) => void;
  onRole: (person: TeamPerson, shift: PlanningShift) => void;
  onOver: (shift: PlanningShift, roleId: string) => void;
  onRemind?: (person: TeamPerson) => void;
  /** A place of crew: its supplier and the withdraws (P.13a). */
  crewOf?: (person: TeamPerson) => SlotRowProps["crew"];
  /** ?shift= from the Planbord (J5 4): its day opens, and the shift scrolls into view with a short ring. */
  focusShift?: string | null;
  /** Kan (U.9e): who can on a place and waits for the choice of the planner. */
  approval?: DayApproval;
  /** The proposals of a replacement on an open place (3.139, R.4). */
  proposalsOf?: (shiftId: string, roleId: string) => NonNullable<OpenPlaceRowProps["proposals"]>;
}

export interface DayApproval {
  entries: CanEntry[];
  /** Who asks other terms and waits for an answer in Uitvragen (0120). */
  asking?: CanEntry[];
  /** Owner or planner, and the project can be changed. */
  manager: boolean;
  selected: Set<string>;
  onToggle: (entry: CanEntry, on: boolean) => void;
  onNotThisTime: (entry: CanEntry) => void;
  onLetKnow: (entries: CanEntry[]) => void;
  alsoOf?: (entry: CanEntry) => number;
  onAlso?: (entry: CanEntry) => void;
}

/** How long the ring stays around the shift that came from the address. */
const markFor = 2400;

/** The bar and the label of a closed day. */
function DayState({
  filled,
  total,
  asked,
  open,
}: {
  filled: number;
  total: number;
  asked: number;
  open: number;
}) {
  const text = useText();
  const share =
    total > 0 ? Math.min(100, Math.round((filled / total) * 100)) : 0;
  return (
    <span className="flex items-center gap-3" data-day-state="">
      <span
        aria-hidden="true"
        className="hidden h-1.5 w-24 overflow-hidden rounded-full bg-surface-sunken sm:block"
      >
        <span
          className="block h-full rounded-full bg-interactive"
          style={{ width: `${share}%` }}
        />
      </span>
      <span
        className="text-[13px] leading-5 font-medium tabular-nums"
        aria-label={text("team.day.places", { filled, total })}
      >
        {filled}/{total}
      </span>
      {open > 0 ? (
        <Pill tone="brand" dot>
          {text("team.day.open", { count: open })}
        </Pill>
      ) : asked > 0 ? (
        <Pill tone="neutral">{text("team.day.asked", { count: asked })}</Pill>
      ) : (
        <Pill tone="brand">{text("team.day.full")}</Pill>
      )}
    </span>
  );
}

export function DayView({
  planning,
  projectId,
  roleNames,
  roleFilter = null,
  canEdit,
  selected,
  onToggle,
  onChoose,
  onClear,
  onRole,
  onOver,
  onRemind,
  crewOf,
  focusShift = null,
  approval,
  proposalsOf,
}: DayViewProps) {
  const text = useText();
  const shiftText = useShiftText();
  const [openDays, setOpenDays] = useState<Set<string>>(new Set());
  const focusDay =
    planning.shifts.find((s) => s.id === focusShift)?.day ?? null;
  const [marked, setMarked] = useState<string | null>(null);
  const focused = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!focusShift || !focusDay) return;
    const el = focused.current;
    if (!el) return;
    el.scrollIntoView?.({ block: "center", behavior: "smooth" });
    el.focus({ preventScroll: true });
    setMarked(focusShift);
    const timer = setTimeout(() => setMarked(null), markFor);
    return () => clearTimeout(timer);
  }, [focusShift, focusDay]);
  const shiftsOf = (day: string) =>
    planning.shifts
      .filter((s) => s.day === day)
      .map((s) =>
        roleFilter
          ? { ...s, needs: s.needs.filter((n) => n.roleId === roleFilter) }
          : s,
      )
      .filter((s) => s.needs.length > 0);
  const days = [...new Set(planning.shifts.map((s) => s.day))]
    .sort()
    .filter((day) => shiftsOf(day).length > 0);
  const multiRole = roleNames.size > 1;
  return (
    <div data-view="day">
      <Accordion separate>
        {days.map((day) => {
          const shifts = shiftsOf(day);
          const total = shifts.reduce(
            (sum, s) => {
              const c = shiftCount(s);
              return {
                filled: sum.filled + c.filled - c.over,
                asked: sum.asked + c.asked,
                open: sum.open + c.open,
                total:
                  sum.total + s.needs.reduce((n, need) => n + need.count, 0),
              };
            },
            { filled: 0, asked: 0, open: 0, total: 0 },
          );
          // A day where the planner chose a place stays open, so the choice is not hidden.
          const chosen = shifts.some((s) =>
            s.needs.some((n) =>
              selected.has(slotKey({ shiftId: s.id, roleId: n.roleId })),
            ),
          );
          const isOpen = chosen || openDays.has(day) || day === focusDay;
          return (
            <AccordionItem
              key={day}
              defaultOpen={chosen || day === focusDay}
              onToggle={(now) =>
                setOpenDays((current) => {
                  const next = new Set(current);
                  if (now) next.add(day);
                  else next.delete(day);
                  return next;
                })
              }
              title={
                <span data-day={day} className="first-letter:uppercase">
                  {text("days.day.title", {
                    weekday: weekdayName(dayOfWeek(day)),
                    date: formatDay(day),
                  })}
                </span>
              }
              meta={shifts.map((s) => shiftText(s)).join(" · ")}
              aside={<DayState {...total} />}
              flush
            >
              {/* As the mockup of U.9a: the places start under the chevron, not under the title. */}
              <div className="flex flex-col gap-3 px-4 pt-3 pb-4">
                {shifts.map((shift) => (
                  <section
                    key={shift.id}
                    data-shift={shift.id}
                    ref={shift.id === focusShift ? focused : undefined}
                    tabIndex={shift.id === focusShift ? -1 : undefined}
                    data-focused={shift.id === marked ? "" : undefined}
                    className={cx(
                      "flex flex-col gap-1 rounded-sm outline-offset-4 focus:outline-none",
                      shift.id === marked &&
                        "outline-2 outline-solid outline-focus-ring focus:outline-2 focus:outline-solid",
                    )}
                  >
                    {shifts.length > 1 && (
                      <ShiftLine
                        day={shift.day}
                        startsAt={shift.startsAt}
                        endsAt={shift.endsAt}
                        name={shift.name}
                      />
                    )}
                    {shift.needs.map((need) => {
                      const role = roleNames.get(need.roleId) ?? "";
                      const count = shiftCount({ ...shift, needs: [need] });
                      const people = teamPeople(shift).filter(
                        (p) => p.roleId === need.roleId,
                      );
                      const open = openPlaces(shift, need.roleId);
                      const slot = { shiftId: shift.id, roleId: need.roleId };
                      const can = approval
                        ? canOf(approval.entries, shift.id, need.roleId)
                        : null;
                      return (
                        <div
                          key={need.roleId}
                          data-need={need.roleId}
                          className="border-b border-border-subtle pb-2 last:border-b-0 last:pb-0"
                        >
                          <h4 className="m-0 flex flex-wrap items-baseline gap-x-2 pt-2 text-[14px] leading-5 font-semibold">
                            {role}
                            <span className="text-[12px] font-normal text-text-muted">
                              {text("team.role.needed", { count: need.count })}
                              {" · "}
                              {text("ask.can.filled", { count: Math.max(0, count.filled - count.over) })}
                              {open > 0 && (
                                <>
                                  {" · "}
                                  {text("team.day.open", { count: open })}
                                </>
                              )}
                            </span>
                            {count.over > 0 && (
                              <span className="text-[12px] font-normal text-text-secondary">
                                ·{" "}
                                {text("status.slot.over", {
                                  count: count.over,
                                })}
                              </span>
                            )}
                          </h4>
                          <ul className="m-0 list-none p-0">
                            {people.map((p) => (
                              <SlotRow
                                key={p.id}
                                person={p}
                                canEdit={canEdit}
                                canChooseRole={
                                  multiRole && p.kind === "booking"
                                }
                                onClear={() => onClear(p, shift)}
                                onRole={() => onRole(p, shift)}
                                onRemind={
                                  onRemind ? () => onRemind(p) : undefined
                                }
                                crew={
                                  p.kind === "crew" ? crewOf?.(p) : undefined
                                }
                              />
                            ))}
                            {open > 0 && (
                              <OpenPlaceRow
                                projectId={projectId}
                                role={role}
                                open={open}
                                slot={slot}
                                daySlots={slotsOfRoleOnDay(
                                  planning,
                                  day,
                                  need.roleId,
                                )}
                                allDaysSlots={slotsOnAllDays(
                                  planning,
                                  shift.id,
                                  need.roleId,
                                )}
                                selected={selected.has(slotKey(slot))}
                                dayOpen={isOpen}
                                canEdit={canEdit}
                                kan={Boolean(approval?.manager && can && can.live.length > 0)}
                                onToggle={onToggle}
                                onChoose={onChoose}
                                proposals={proposalsOf?.(shift.id, need.roleId)}
                              />
                            )}
                          </ul>
                          {approval && can && (
                            <CanList
                              live={can.live}
                              lapsed={can.lapsed}
                              asking={askingOf(approval.asking ?? [], shift.id, need.roleId)}
                              answerHref={(e) => `${href("projectAsk", { id: projectId })}?persoon=${e.recipientId}`}
                              open={open}
                              manager={approval.manager}
                              shiftName={shift.name}
                              selected={approval.selected}
                              onToggle={approval.onToggle}
                              onNotThisTime={approval.onNotThisTime}
                              onLetKnow={approval.onLetKnow}
                              alsoOf={approval.alsoOf}
                              onAlso={approval.onAlso}
                            />
                          )}
                          {count.over > 0 && canEdit && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => onOver(shift, need.roleId)}
                            >
                              {text("team.over.title", { shift: shift.name })}
                            </Button>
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
