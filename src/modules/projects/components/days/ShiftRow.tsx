// One shift in Opzet (J1 3, OMBOUWPLAN C.14): its name and times, per role a stepper that saves by itself, how many
// stand, and the pencil. More places save after a short pause. Fewer than who stands or said yes asks first; nobody
// falls off and nobody gets a mail by it. Several clicks are one change (NumberInput waits a moment).
import { Pencil, Plus } from "lucide-react";
import { useRef, useState } from "react";
import { useNavigate } from "react-router";
import { useText } from "~/core/i18n/useText";
import { FillTrack } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import { ConfirmDialog, cx, Field, focusRing, NumberInput } from "~/core/ui";
import { longDay, useShiftTimes } from "~/modules/projects/components/days/shiftText";
import { type PlanningShift, roleHeld, shiftCount } from "~/modules/projects/planning";

export interface ShiftRole {
  id: string;
  name: string;
  /** How many the role asks per shift: where a shift starts. */
  headcount: number;
}

export interface ShiftRowProps {
  projectId: string;
  shift: PlanningShift;
  roles: ShiftRole[];
  canEdit: boolean;
  /** It was just added, or someone was sent here: it lights up once. */
  lit?: boolean;
  /** Saves the number of one role and reads the planning again. It says itself when that did not work. */
  onCount: (shift: PlanningShift, roleId: string, count: number) => Promise<void>;
  onAddRole: () => void;
  onEdit: () => void;
}

export function ShiftRow({ projectId, shift, roles, canEdit, lit = false, onCount, onAddRole, onEdit }: ShiftRowProps) {
  const text = useText();
  const navigate = useNavigate();
  const times = useShiftTimes()(shift);
  // What the steppers show while a change waits or is on its way.
  const [shown, setShown] = useState<Record<string, number | null>>({});
  const [asking, setAsking] = useState<{ roleId: string; count: number } | null>(null);
  // The last number sent per role, until its answer is there.
  const sent = useRef<Record<string, number>>({});

  const forget = (roleId: string) =>
    setShown((now) => {
      const next = { ...now };
      delete next[roleId];
      return next;
    });

  function save(roleId: string, count: number) {
    sent.current[roleId] = count;
    // Saved or not, the stepper shows what stands in the planning again, unless a later change is on its way.
    void onCount(shift, roleId, count).finally(() => {
      if (sent.current[roleId] !== count) return;
      delete sent.current[roleId];
      forget(roleId);
    });
  }

  function commit(roleId: string, count: number | null) {
    const need = shift.needs.find((n) => n.roleId === roleId);
    // Emptied to type another number: nothing yet.
    if (!need || count === null) return;
    const before = sent.current[roleId] ?? need.count;
    if (count === before) {
      if (sent.current[roleId] === undefined) forget(roleId);
    } else if (count < before && count < roleHeld(shift, roleId) + (need.yes ?? 0)) setAsking({ roleId, count });
    else save(roleId, count);
  }

  const nameOf = (roleId: string) => roles.find((r) => r.id === roleId)?.name ?? "";
  const count = shiftCount(shift);
  const total = shift.needs.reduce((n, need) => n + need.count, 0);
  const held = asking ? roleHeld(shift, asking.roleId) : 0;
  const counting = asking ? held + (shift.needs.find((n) => n.roleId === asking.roleId)?.yes ?? 0) : 0;
  const what = asking ? { role: nameOf(asking.roleId), shift: shift.name } : { role: "", shift: "" };

  return (
    <li
      data-shift={shift.id}
      data-lit={lit ? "" : undefined}
      className="grid scroll-mt-24 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2.5 border-l-[3px] border-interactive bg-surface-sunken px-3.5 py-3 sm:grid-cols-[minmax(0,1fr)_140px_auto]"
    >
      <p className="m-0 flex min-w-0 flex-wrap items-baseline gap-x-2.5 text-[14.5px] leading-[22px]">
        <span className="font-semibold [overflow-wrap:anywhere]">{shift.name}</span>
        <span className="text-[13px] whitespace-nowrap text-text-secondary tabular-nums">{times}</span>
      </p>
      <div data-shift-count="" className="max-sm:order-last max-sm:col-span-2">
        {total > 0 && <FillTrack firm={count.filled} total={total} label={text("days.shift.filled", { filled: count.filled, total })} />}
      </div>
      {canEdit ? (
        <button
          type="button"
          onClick={onEdit}
          title={text("days.shift.edit")}
          aria-label={text("days.shift.edit.label", { shift: shift.name, day: longDay(shift.day) })}
          className={cx("grid size-8 cursor-pointer place-items-center rounded-md text-text-secondary hover:bg-surface hover:text-text-primary", focusRing)}
        >
          <Pencil aria-hidden="true" className="size-4" />
        </button>
      ) : (
        <span />
      )}
      <div className="order-last col-span-full flex flex-col gap-2 border-t border-border-subtle pt-2.5">
        {shift.needs.map((need) => (
          <div
            key={need.roleId}
            data-need={need.roleId}
            className="flex flex-wrap items-center gap-x-3 gap-y-1"
            onBlur={() => {
              if (shown[need.roleId] === null) forget(need.roleId);
            }}
          >
            {canEdit ? (
              <>
                <span aria-hidden="true" className="min-w-0 basis-full text-[13.5px] leading-5 [overflow-wrap:anywhere] sm:basis-[150px]">
                  {nameOf(need.roleId)}
                </span>
                <Field label={text("days.shift.role.count", { role: nameOf(need.roleId) })} hideLabel>
                  <NumberInput
                    name={`count-${shift.id}-${need.roleId}`}
                    look="stepper"
                    stepperSize="row"
                    min={0}
                    max={500}
                    value={need.roleId in shown ? (shown[need.roleId] ?? null) : need.count}
                    onChange={(next) => setShown((now) => ({ ...now, [need.roleId]: next }))}
                    onCommit={(next) => commit(need.roleId, next)}
                  />
                </Field>
                <span className="text-[12.5px] leading-5 whitespace-nowrap text-text-muted tabular-nums">
                  {text("days.shift.role.from", { count: roles.find((r) => r.id === need.roleId)?.headcount ?? need.count })}
                </span>
              </>
            ) : (
              <span className="text-[13.5px] leading-5 tabular-nums">{`${need.count} × ${nameOf(need.roleId)}`}</span>
            )}
          </div>
        ))}
        {shift.needs.length === 0 && <p className="m-0 text-[13px] leading-5 text-text-muted">{text("days.shift.needs.none")}</p>}
        {count.over > 0 && <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("days.over")}</p>}
        {canEdit && (
          <button
            type="button"
            onClick={onAddRole}
            aria-label={text("days.shift.role.title")}
            className={cx("inline-flex cursor-pointer items-center gap-1 self-start text-[13px] leading-5 font-medium text-interactive hover:text-interactive-hover", focusRing)}
          >
            <Plus aria-hidden="true" className="size-3.5" />
            {text("days.shift.role.add")}
          </button>
        )}
      </div>
      {asking && (
        <ConfirmDialog
          open
          onClose={() => {
            // Closed without a yes: the number that was there comes back.
            if (sent.current[asking.roleId] === undefined) forget(asking.roleId);
            setAsking(null);
          }}
          title={asking.count === 0 && held > 0 ? text("days.shift.held.title") : text("days.shift.low.title", what)}
          body={
            asking.count === 0 && held > 0 ? (
              <p className="m-0">{text("days.shift.held.body", what)}</p>
            ) : (
              <div className="flex flex-col gap-2">
                <p className="m-0">{text("days.shift.low.body", { ...what, count: counting })}</p>
                <p className="m-0">
                  {asking.count === 0 ? text("days.shift.low.next.none") : text("days.shift.low.next", { slots: text("days.count.slots", { count: asking.count }) })}
                </p>
              </div>
            )
          }
          confirmVerb={text(asking.count === 0 && held > 0 ? "days.shift.held.go" : "days.shift.low.confirm")}
          onConfirm={async () => {
            if (asking.count === 0 && held > 0) void navigate(href("projectTeam", { id: projectId }));
            else save(asking.roleId, asking.count);
          }}
        />
      )}
    </li>
  );
}
