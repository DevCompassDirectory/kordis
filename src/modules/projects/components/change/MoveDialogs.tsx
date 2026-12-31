// Project verplaatsen and Dag verplaatsen (O.47b): one date, and under it what it does. Then the window with the people.
import { useState } from "react";
import { addDays, shortPeriod } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { shiftTimeOf } from "~/core/patterns";
import { Button, DateInput, Field, Modal } from "~/core/ui";
import { ChangeWindow } from "~/modules/projects/components/change/ChangeWindow";
import { longDay, shortDay, useShiftTimes } from "~/modules/projects/components/days/shiftText";
import { type Planning, shiftLike } from "~/modules/projects/planning";
import { dayMoved, projectMoved } from "~/modules/projects/schedule";

interface MoveProps {
  plan: Planning;
  onClose: () => void;
}

export function MoveProjectDialog({ plan, onClose }: MoveProps) {
  const text = useText();
  const [to, setTo] = useState<string | null>(addDays(plan.startsOn, 7));
  const [looking, setLooking] = useState(false);
  const change = to && to !== plan.startsOn ? projectMoved(plan, to) : null;
  const span = (from: string, until: string) => (from === until ? longDay(from) : text("common.periodShort", shortPeriod(from, until)));
  if (looking && change) {
    return (
      <ChangeWindow
        plan={plan}
        title={text("project.move.title")}
        was={span(plan.startsOn, plan.endsOn)}
        becomes={span(change.startsOn, change.endsOn)}
        change={change}
        verb="move"
        whole
        onBack={() => setLooking(false)}
        onClose={onClose}
      />
    );
  }
  return (
    <DateStep
      title={text("project.move.title")}
      body={text("project.move.body")}
      label={text("project.move.to")}
      value={to}
      onChange={setTo}
      hint={
        change
          ? [
              text("days.move.period", shortPeriod(change.startsOn, change.endsOn)),
              change.moves.length < plan.shifts.length ? text("project.move.begun") : "",
            ]
              .filter(Boolean)
              .join(" ")
          : text("days.move.other")
      }
      ready={change !== null}
      onNext={() => setLooking(true)}
      onClose={onClose}
    />
  );
}

export function MoveDayDialog({ plan, day, onClose, onMoved }: MoveProps & { day: string; onMoved: (to: string) => void }) {
  const text = useText();
  const times = useShiftTimes();
  const [to, setTo] = useState<string | null>(addDays(plan.endsOn, 1));
  const [looking, setLooking] = useState(false);
  const change = to && to !== day ? dayMoved(plan, day, to) : null;
  const double =
    change && to
      ? plan.shifts
          .filter((s) => s.day === day)
          .find((s) => shiftLike(plan.shifts, to, { name: s.name, startsAt: shiftTimeOf(s.startsAt), endsAt: shiftTimeOf(s.endsAt) }))
      : undefined;
  if (looking && change && to) {
    return (
      <ChangeWindow
        plan={plan}
        title={text("days.day.move")}
        was={longDay(day)}
        becomes={longDay(to)}
        change={change}
        verb="move"
        onBack={() => setLooking(false)}
        onClose={onClose}
        onDone={() => onMoved(to)}
      />
    );
  }
  return (
    <DateStep
      title={text("days.day.move.label", { day: longDay(day) })}
      body={text("days.day.move.body")}
      label={text("days.day.move.to")}
      value={to}
      onChange={setTo}
      hint={
        !change || !to
          ? text("days.move.other")
          : double
            ? text("days.day.move.taken", { shift: double.name, times: times(double), day: shortDay(to) })
            : to < plan.startsOn || to > plan.endsOn
              ? text("days.day.move.outside", shortPeriod(change.startsOn, change.endsOn))
              : text("days.day.move.inside", { day: longDay(to) })
      }
      ready={change !== null && !double}
      onNext={() => setLooking(true)}
      onClose={onClose}
    />
  );
}

function DateStep(props: {
  title: string;
  body: string;
  label: string;
  value: string | null;
  onChange: (day: string | null) => void;
  hint: string;
  ready: boolean;
  onNext: () => void;
  onClose: () => void;
}) {
  const text = useText();
  return (
    <Modal
      open
      onClose={props.onClose}
      title={props.title}
      footer={
        <>
          <Button onClick={props.onClose}>{text("common.cancel")}</Button>
          <Button variant="primary" onClick={props.onNext} disabled={!props.ready}>
            {text("days.move.look")}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4 pb-4">
        <p className="m-0 text-[14px] leading-5 text-text-secondary">{props.body}</p>
        <Field label={props.label} hint={props.hint}>
          <DateInput name="move-to" value={props.value} onChange={props.onChange} />
        </Field>
      </div>
    </Modal>
  );
}
