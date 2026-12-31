// J1 Dagen en shifts, a card of Opzet (ARCHITECTUUR 3.98, 3.184): every day of the period as a row that folds open, with
// its shifts and per shift how many people per role. Numbers change on the shift itself; a new shift goes on one or more
// days at once. Changes go through save-shift, copy-shifts and remove-shift, which notify whoever stands on a shift
// (3.94). Archived or without a subscription: everything readable, nothing changeable. A shift has no price (J1 8).
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { useActiveParty } from "~/core/auth/activeParty";
import type { FunctionError } from "~/core/data/callFunction";
import { formatDay, formatList } from "~/core/i18n/format";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Accordion, Button, Card, ConfirmDialog, ErrorState, InfoTip, InlineNotice, Skeleton, useToast } from "~/core/ui";
import { ChangeTimesDialog } from "~/modules/projects/components/days/ChangeTimesDialog";
import { CopyShiftsDialog } from "~/modules/projects/components/days/CopyShiftsDialog";
import { DayRow } from "~/modules/projects/components/days/DayRow";
import { RemoveShiftDialog } from "~/modules/projects/components/days/RemoveShiftDialog";
import { ShiftForm } from "~/modules/projects/components/days/ShiftForm";
import { ShiftRoleDialog } from "~/modules/projects/components/days/ShiftRoleDialog";
import { shortDay } from "~/modules/projects/components/days/shiftText";
import { useProjectOutlet } from "~/modules/projects/pages/ProjectPage";
import {
  addShifts,
  copyShifts,
  fetchShiftNames,
  periodDays,
  type Planning,
  type PlanningShift,
  removeShift,
  saveNeeds,
  saveShift,
  type ShiftNeed,
} from "~/modules/projects/planning";
import type { ShiftValues } from "~/modules/projects/shiftSchema";
import { projectKey } from "~/modules/projects/useProject";
import { planningKey, usePlanning } from "~/modules/projects/usePlanning";
import { useProjectRoles } from "~/modules/projects/useRoles";

/** Up to this many days a project shows its days with shifts open. */
const openDaysMax = 5;

function problemOf(error: FunctionError): TextKey {
  if (error.code === "rate_limited") return "common.error.tooMany";
  if (error.code === "locked") return "days.closed";
  return "common.error.generic";
}

/** The needs of a shift with other numbers for some roles; 0 takes a role off, a new one comes last. */
function withCounts(needs: ShiftNeed[], changes: ShiftNeed[]): ShiftNeed[] {
  const next = new Map([...needs, ...changes].map((n) => [n.roleId, n.count]));
  return [...next].map(([roleId, count]) => ({ roleId, count })).filter((n) => n.count > 0);
}

export default function ProjectDaysTab() {
  const text = useText();
  const toast = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { project } = useProjectOutlet();
  const party = useActiveParty();
  const orgId = party.status === "ready" ? party.party.orgId : null;
  const planning = usePlanning(project.id);
  const roles = useProjectRoles(project.id, orgId);
  // Only a shortcut in the form: without an answer there are no names to pick from.
  const names = useQuery({ queryKey: ["shiftNames", orgId], queryFn: () => fetchShiftNames(orgId!), enabled: orgId !== null });
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [lit, setLit] = useState<{ id: string; focus: boolean } | null>(null);
  const [form, setForm] = useState<{ shift: PlanningShift | null; day?: string } | null>(null);
  const [pending, setPending] = useState<{ shift: PlanningShift; values: ShiftValues } | null>(null);
  const [addingRole, setAddingRole] = useState<PlanningShift | null>(null);
  const [copying, setCopying] = useState<string | null>(null);
  const [removing, setRemoving] = useState<PlanningShift | null>(null);
  const [outside, setOutside] = useState(false);

  // Someone was sent to a shift, or it was just added: bring it on the screen.
  useEffect(() => {
    if (!lit) return;
    const row = document.querySelector(`[data-shift="${lit.id}"]`);
    row?.scrollIntoView?.({ block: "nearest" });
    if (lit.focus) row?.querySelector("input")?.focus({ preventScroll: true });
    const timer = setTimeout(() => setLit(null), 2000);
    return () => clearTimeout(timer);
  }, [lit]);

  // One change of the numbers at a time: each sends the whole shift, so it has to start from what the last one left.
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  const refresh = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: planningKey(project.id) }),
      queryClient.invalidateQueries({ queryKey: projectKey(project.id) }),
      queryClient.invalidateQueries({ queryKey: ["shiftNames", orgId] }),
    ]);
  };

  if (planning.isError || roles.isError) {
    return (
      <Card title={text("project.section.days")} as="h2" region>
        <ErrorState
          title={text("common.state.failed.title")}
          body={text("common.state.failed.body")}
          onRetry={() => void Promise.all([planning.refetch(), roles.refetch()])}
        />
      </Card>
    );
  }
  if (!planning.data || !roles.data || !orgId) {
    return (
      <Card title={text("project.section.days")} as="h2" region>
        <div aria-hidden="true" className="flex flex-col gap-3">
          <Skeleton shape="row" />
          <Skeleton shape="row" />
        </div>
      </Card>
    );
  }

  const plan = planning.data;
  const roleList = roles.data;
  const roleName = (id: string) => roleList.find((r) => r.id === id)?.name ?? "";
  const canEdit = plan.open;
  const canAdd = canEdit && roleList.length > 0;
  const days = periodDays(plan.startsOn, plan.endsOn);
  const shiftsOn = (day: string) => plan.shifts.filter((s) => s.day === day);
  const openDays = (list: string[]) => setOpen((now) => ({ ...now, ...Object.fromEntries(list.map((d) => [d, true])) }));

  /** Saves other numbers on a shift, after whatever change is still on its way. */
  const changeNeeds = (shiftId: string, changes: ShiftNeed[]): Promise<boolean> => {
    const run = async () => {
      const shift = queryClient.getQueryData<Planning | null>(planningKey(project.id))?.shifts.find((s) => s.id === shiftId);
      if (!shift) return false;
      const needs = withCounts(shift.needs, changes);
      const result = await saveNeeds(project.id, shift, needs);
      if (!result.ok) return false;
      // Known at once, so the next change starts from it also when reading again fails.
      queryClient.setQueryData<Planning | null>(planningKey(project.id), (now) =>
        now
          ? {
              ...now,
              shifts: now.shifts.map((s) =>
                s.id === shiftId ? { ...s, needs: needs.map((n) => ({ ...s.needs.find((old) => old.roleId === n.roleId), ...n })) } : s,
              ),
            }
          : now,
      );
      await refresh();
      return true;
    };
    const saved = queue.current.then(run).catch(() => false);
    queue.current = saved;
    return saved;
  };

  const failed = (error: FunctionError): TextKey | null => {
    if (error.reason !== "outside_period") return problemOf(error);
    setForm(null);
    setOutside(true);
    return null;
  };

  const add = async (values: ShiftValues, needs: ShiftNeed[], on: string[]): Promise<TextKey | null> => {
    const result = await addShifts({ projectId: project.id, days: on, ...values, needs });
    if (!result.ok) {
      // Someone else was just before us: read again, then the form says where it stands.
      if (result.error.reason === "exists") await refresh();
      return failed(result.error);
    }
    await refresh();
    setForm(null);
    openDays(on);
    const first = result.data.shiftIds[0];
    if (first) setLit({ id: first, focus: false });
    toast.confirm(text("days.shift.add.done", { count: on.length }));
    return null;
  };

  const change = async (shift: PlanningShift, values: ShiftValues): Promise<TextKey | null> => {
    const result = await saveShift({
      projectId: project.id,
      shiftId: shift.id,
      day: shift.day,
      ...values,
      needs: shift.needs.map((n) => ({ roleId: n.roleId, count: n.count })),
    });
    if (!result.ok) {
      if (result.error.reason === "exists") await refresh();
      return problemOf(result.error);
    }
    await refresh();
    return null;
  };

  return (
    <Card
      title={text("project.section.days")}
      tip={<InfoTip text={text("days.tip")} />}
      as="h2"
      region
      flush
      action={
        canAdd ? (
          <Button size="sm" onClick={() => setForm({ shift: null })}>
            {text("days.shift.add")}
          </Button>
        ) : undefined
      }
    >
      <div data-tab="days">
        {(project.archivedAt || !plan.open || plan.confirmedAt || (canEdit && !canAdd)) && (
          <div className="flex flex-col gap-3 border-b border-border-faint p-4 sm:px-5">
            {project.archivedAt ? (
              <InlineNotice variant="neutral" title={text("days.archived")} />
            ) : !plan.open ? (
              <InlineNotice
                variant="neutral"
                title={text("days.closed")}
                action={
                  <Button size="sm" href={href("settingsModules")}>
                    {text("days.closed.link")}
                  </Button>
                }
              />
            ) : null}
            {plan.confirmedAt && <InlineNotice variant="neutral" title={text("days.confirmedChange")} />}
            {canEdit && !canAdd && <InlineNotice variant="neutral" title={text("days.noRoles")} />}
          </div>
        )}
        <Accordion bare>
          {days.map((day) => {
            const shifts = shiftsOn(day);
            return (
              <DayRow
                key={day}
                projectId={project.id}
                day={day}
                shifts={shifts}
                roles={roleList}
                canEdit={canEdit}
                open={open[day] ?? (days.length <= openDaysMax && shifts.length > 0)}
                onToggle={(is) => setOpen((now) => ({ ...now, [day]: is }))}
                lit={lit?.id ?? null}
                onAdd={canAdd ? () => setForm({ shift: null, day }) : undefined}
                onCopy={days.length > 1 ? () => setCopying(day) : undefined}
                onAddRole={setAddingRole}
                onEdit={(shift) => setForm({ shift })}
                onCount={async (shift, roleId, count) => {
                  if (!(await changeNeeds(shift.id, [{ roleId, count }]))) toast.problem(text("days.shift.count.error"));
                }}
              />
            );
          })}
        </Accordion>
      </div>

      {form && (
        <ShiftForm
          key={form.shift?.id ?? form.day ?? "new"}
          shift={form.shift}
          day={form.day}
          days={days}
          roles={roleList}
          shifts={plan.shifts}
          names={names.data ?? []}
          onClose={() => setForm(null)}
          onAdd={add}
          onChange={async (shift, values, timesChanged) => {
            if (timesChanged && shift.people.length > 0) {
              setPending({ shift, values });
              setForm(null);
              return null;
            }
            const problem = await change(shift, values);
            if (problem) return problem;
            toast.confirm(text("days.shift.save.done"));
            setForm(null);
            return null;
          }}
          onRemove={(shift) => {
            setForm(null);
            setRemoving(shift);
          }}
          onGoTo={(shift) => {
            setForm(null);
            openDays([shift.day]);
            setLit({ id: shift.id, focus: true });
          }}
        />
      )}
      {pending && (
        <ChangeTimesDialog
          shift={pending.shift}
          onClose={() => setPending(null)}
          onConfirm={async () => {
            const problem = await change(pending.shift, pending.values);
            if (problem) throw new Error(problem);
            toast.confirm(text("days.change.done"));
          }}
        />
      )}
      {addingRole && (
        <ShiftRoleDialog
          projectId={project.id}
          shift={addingRole}
          roles={roleList}
          onClose={() => setAddingRole(null)}
          onConfirm={async (needs) => {
            if (!(await changeNeeds(addingRole.id, needs))) return false;
            setAddingRole(null);
            toast.confirm(
              text("days.shift.role.done", { count: needs.length, roles: formatList(needs.map((n) => roleName(n.roleId))), shift: addingRole.name }),
            );
            return true;
          }}
        />
      )}
      {copying && (
        <CopyShiftsDialog
          day={copying}
          shifts={plan.shifts}
          days={days}
          roleName={roleName}
          onClose={() => setCopying(null)}
          onConfirm={async (ids, to) => {
            const result = await copyShifts(ids, to);
            if (!result.ok) return false;
            await refresh();
            setCopying(null);
            openDays(to);
            toast.confirm(text("days.copy.done", { count: result.data.made, days: formatList(to.map(shortDay)) }));
            return true;
          }}
        />
      )}
      {removing && (
        <RemoveShiftDialog
          shift={removing}
          onClose={() => setRemoving(null)}
          onConfirm={async () => {
            const result = await removeShift(removing.id);
            if (!result.ok) throw new Error(result.error.reason ?? result.error.code);
            toast.confirm(text("days.remove.done"));
            await refresh();
          }}
        />
      )}
      <ConfirmDialog
        open={outside}
        onClose={() => setOutside(false)}
        title={text("days.outside.title")}
        body={<p className="m-0">{text("days.outside.body", { from: formatDay(plan.startsOn), to: formatDay(plan.endsOn) })}</p>}
        confirmVerb={text("days.outside.confirm")}
        onConfirm={async () => {
          void navigate(href("projectEdit", { id: project.id }));
        }}
      />
    </Card>
  );
}
