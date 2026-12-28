// J1 Dagen, the lower half of the tab Project (ARCHITECTUUR 3.98): per day of the project the shifts, and per shift how many people per role. Start with a day and copy
// it to the others. Every day of the period stands there already. Changes go through save-shift, copy-shifts and
// remove-shift, which notify whoever stands on a shift (ARCHITECTUUR 3.94). Archived or without a subscription:
// everything readable, nothing changeable. A shift has no price (J1 8).
import { useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { useActiveParty } from "~/core/auth/activeParty";
import type { FunctionError } from "~/core/data/callFunction";
import { dayOfWeek, formatDay, weekdayName } from "~/core/i18n/format";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import {
  Button,
  ConfirmDialog,
  ErrorState,
  InlineNotice,
  Skeleton,
  useToast,
} from "~/core/ui";
import { DayCard } from "~/modules/projects/components/days/DayCard";
import { PickDaysDialog } from "~/modules/projects/components/days/PickDaysDialog";
import { ChangeTimesDialog } from "~/modules/projects/components/days/ChangeTimesDialog";
import { RemoveShiftDialog } from "~/modules/projects/components/days/RemoveShiftDialog";
import {
  ShiftForm,
  shiftKinds,
} from "~/modules/projects/components/days/ShiftForm";
import { useProjectOutlet } from "~/modules/projects/pages/ProjectPage";
import {
  copyShifts,
  periodDays,
  planningTotals,
  type PlanningShift,
  removeShift,
  saveShift,
} from "~/modules/projects/planning";
import { createRole } from "~/modules/projects/roles";
import type { ShiftValues } from "~/modules/projects/shiftSchema";
import { projectKey } from "~/modules/projects/useProject";
import { planningKey, usePlanning } from "~/modules/projects/usePlanning";
import { useProjectRoles } from "~/modules/projects/useRoles";

type Editing = { day: string; shift: PlanningShift | null };

function problemOf(error: FunctionError): TextKey {
  if (error.code === "rate_limited") return "common.error.tooMany";
  if (error.code === "locked") return "days.closed";
  return "common.error.generic";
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
  const [editing, setEditing] = useState<Editing | null>(null);
  const [pending, setPending] = useState<{
    values: ShiftValues;
    editing: Editing;
  } | null>(null);
  const [copying, setCopying] = useState<{
    from: string;
    shifts: PlanningShift[];
  } | null>(null);
  const [everyDay, setEveryDay] = useState<PlanningShift | null>(null);
  const [removing, setRemoving] = useState<PlanningShift | null>(null);
  const [outside, setOutside] = useState(false);

  const roleList = useMemo(
    () =>
      (roles.data ?? []).map((r) => ({
        id: r.id,
        name: r.name,
        headcount: r.headcount,
      })),
    [roles.data],
  );
  const roleNames = useMemo(
    () => new Map(roleList.map((r) => [r.id, r.name])),
    [roleList],
  );

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: planningKey(project.id) });
    await queryClient.invalidateQueries({ queryKey: projectKey(project.id) });
  };

  if (planning.isError || roles.isError) {
    return (
      <ErrorState
        title={text("common.state.failed.title")}
        body={text("common.state.failed.body")}
        onRetry={() => void Promise.all([planning.refetch(), roles.refetch()])}
      />
    );
  }
  if (!planning.data || !roles.data || !orgId) {
    return (
      <div aria-hidden="true" className="flex flex-col gap-3">
        <Skeleton shape="text" />
        <Skeleton shape="card" />
        <Skeleton shape="card" />
      </div>
    );
  }

  const plan = planning.data;
  const canEdit = plan.open;
  const days = periodDays(plan.startsOn, plan.endsOn);
  const totals = planningTotals(plan);
  const shiftsOn = (day: string) => plan.shifts.filter((s) => s.day === day);
  const dayTitle = (day: string) =>
    text("days.day.title", {
      weekday: weekdayName(dayOfWeek(day)),
      date: formatDay(day),
    });

  const createNamedRole = async (name: string) => {
    const id = await createRole(project.id, orgId, "new", null, {
      name,
      headcount: 1,
      startsOn: project.startsOn,
      endsOn: project.endsOn,
      countryCode: project.countryCode,
      certificates: [],
    });
    await queryClient.invalidateQueries({
      queryKey: ["projectRoles", project.id],
    });
    return { id };
  };

  const save = async (
    values: ShiftValues,
    at: Editing,
  ): Promise<TextKey | null> => {
    const result = await saveShift({
      projectId: project.id,
      shiftId: at.shift?.id ?? null,
      day: at.day,
      ...values,
    });
    if (!result.ok) {
      if (result.error.reason === "outside_period") {
        setEditing(null);
        setOutside(true);
        return null;
      }
      return problemOf(result.error);
    }
    if (!at.shift || at.shift.people.length === 0)
      toast.confirm(text("days.shift.save.done"));
    setEditing(null);
    await refresh();
    return null;
  };

  return (
    <div data-tab="days" className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
          {text("days.lead")}
        </p>
        <p className="m-0 text-[14px] leading-5 font-medium" data-days-count="">
          {totals.shifts === 0
            ? text("days.count.none")
            : text("days.count", {
                days: text("days.count.days", { count: totals.days }),
                shifts: text("shift.count", { count: totals.shifts }),
                slots: text("days.count.slots", { count: totals.slots }),
              })}
        </p>
      </div>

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
      {plan.confirmedAt && (
        <InlineNotice variant="neutral" title={text("days.confirmedChange")} />
      )}
      {canEdit && totals.shifts === 0 && (
        <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
          {text("days.empty")}
        </p>
      )}
      {canEdit && roleList.length === 0 && (
        <InlineNotice variant="neutral" title={text("days.noRoles")} />
      )}

      <div className="flex flex-col gap-3">
        {days.map((day) => (
          <DayCard
            key={day}
            day={day}
            shifts={shiftsOn(day)}
            roleNames={roleNames}
            canEdit={canEdit}
            onAdd={() => setEditing({ day, shift: null })}
            onCopy={() => setCopying({ from: day, shifts: shiftsOn(day) })}
            onEdit={(shift) => setEditing({ day, shift })}
            onEveryDay={setEveryDay}
            onRemove={setRemoving}
          />
        ))}
      </div>

      {editing && (
        <ShiftForm
          key={`${editing.day}-${editing.shift?.id ?? "new"}`}
          open
          onClose={() => setEditing(null)}
          title={editing.shift ? text("common.edit") : text("days.shift.add")}
          shift={editing.shift}
          roles={roleList}
          onCreateRole={createNamedRole}
          earlier={shiftKinds(planning.data?.shifts ?? [])}
          onSave={async (values, timesChanged) => {
            if (
              timesChanged &&
              editing.shift &&
              editing.shift.people.length > 0
            ) {
              setPending({ values, editing });
              setEditing(null);
              return null;
            }
            return save(values, editing);
          }}
        />
      )}
      {pending?.editing.shift && (
        <ChangeTimesDialog
          shift={pending.editing.shift}
          onClose={() => setPending(null)}
          onConfirm={async () => {
            const problem = await save(pending.values, pending.editing);
            if (problem) throw new Error(problem);
            toast.confirm(text("days.change.done"));
            setPending(null);
          }}
        />
      )}
      {copying && (
        <PickDaysDialog
          title={text("days.copy.title", { date: dayTitle(copying.from) })}
          body={text("days.copy.body")}
          confirmVerb={text("days.copy.confirm")}
          days={days.filter((d) => d !== copying.from)}
          allLabel={text("days.shift.everyDay.all")}
          onClose={() => setCopying(null)}
          onConfirm={async (chosen) => {
            const result = await copyShifts(
              copying.shifts.map((s) => s.id),
              chosen,
            );
            if (!result.ok) return false;
            toast.confirm(text("days.copy.done", { count: chosen.length }));
            setCopying(null);
            await refresh();
            return true;
          }}
        />
      )}
      {everyDay && (
        <PickDaysDialog
          title={text("days.shift.everyDay.title")}
          body={text("days.shift.everyDay.body")}
          confirmVerb={text("days.shift.everyDay.confirm")}
          days={days.filter((d) => d !== everyDay.day)}
          allLabel={text("days.shift.everyDay.all")}
          onClose={() => setEveryDay(null)}
          onConfirm={async (chosen) => {
            const result = await copyShifts([everyDay.id], chosen);
            if (!result.ok) return false;
            toast.confirm(
              text("days.shift.everyDay.done", { count: chosen.length }),
            );
            setEveryDay(null);
            await refresh();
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
            if (!result.ok)
              throw new Error(result.error.reason ?? result.error.code);
            toast.confirm(text("days.remove.done"));
            await refresh();
          }}
        />
      )}
      <ConfirmDialog
        open={outside}
        onClose={() => setOutside(false)}
        title={text("days.outside.title")}
        body={
          <p className="m-0">
            {text("days.outside.body", {
              from: formatDay(plan.startsOn),
              to: formatDay(plan.endsOn),
            })}
          </p>
        }
        confirmVerb={text("days.outside.confirm")}
        onConfirm={async () => {
          void navigate(href("projectEdit", { id: project.id }));
        }}
      />
    </div>
  );
}
