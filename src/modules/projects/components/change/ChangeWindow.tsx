// Wat verandert er voor wie (O.47b, proef project-wijzigen.html): the one window every change of a day or a time goes
// through. First was and becomes, then the people in groups, then the button that says how many are asked or told.
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { type ReactNode, useState } from "react";
import type { FunctionError } from "~/core/data/callFunction";
import { formatList, shortPeriod } from "~/core/i18n/format";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { Button, cx, ErrorState, Field, InlineNotice, Modal, Skeleton, TextInput, useToast } from "~/core/ui";
import type { Planning } from "~/modules/projects/planning";
import { changeSchedule, fetchImpact, type ImpactPerson, type ScheduleChange } from "~/modules/projects/schedule";

export interface ChangeWindowProps {
  plan: Planning;
  title: string;
  was: string;
  becomes: string;
  change: ScheduleChange;
  verb: "move" | "edit" | "drop";
  /** The whole project moves: was and becomes are the period already. */
  whole?: boolean;
  /** To the step before this one. */
  onBack?: () => void;
  onClose: () => void;
  onDone?: () => void;
}

interface Group {
  key: string;
  of: (p: ImpactPerson) => boolean;
  /** What asks the most of the planner. */
  big?: boolean;
}

const moveGroups: Group[] = [
  { key: "move.worker", of: (p) => p.group === "worker", big: true },
  { key: "move.invited", of: (p) => p.group === "invited" },
  { key: "move.crew", of: (p) => p.group === "crew" },
  { key: "move.yes", of: (p) => p.group === "yes" },
  { key: "move.no", of: (p) => p.group === "no" },
  { key: "move.open", of: (p) => p.group === "open" },
  { key: "move.staff", of: (p) => p.group === "staff" },
];
const onJob = (p: ImpactPerson) => p.group === "worker" || p.group === "invited";
const dropGroups: Group[] = [
  { key: "drop.last", of: (p) => p.last, big: true },
  { key: "drop.worker", of: (p) => onJob(p) && !p.last },
  { key: "drop.staff", of: (p) => p.group === "staff" },
  { key: "drop.crew", of: (p) => p.group === "crew" },
  { key: "drop.asked", of: (p) => p.group === "yes" || p.group === "open" },
];

const distinct = (people: ImpactPerson[]) => [...new Map(people.map((p) => [p.id, p])).values()];

function problemOf(error: FunctionError): TextKey {
  if (error.reason === "started") return "days.impact.error.started";
  if (error.reason === "exists") return "days.impact.error.exists";
  if (error.reason === "outside_period") return "days.impact.error.outside";
  if (error.reason === "last_shift") return "days.impact.error.changed";
  if (error.code === "rate_limited") return "common.error.tooMany";
  if (error.code === "locked") return "days.closed";
  return "common.error.generic";
}

export function ChangeWindow({ plan, title, was, becomes, change, verb, whole = false, onBack, onClose, onDone }: ChangeWindowProps) {
  const text = useText();
  const toast = useToast();
  const queryClient = useQueryClient();
  const drop = verb === "drop";
  // Always read again: an answer can have come in since.
  const impact = useQuery({ queryKey: ["changeImpact", plan.projectId, change], queryFn: () => fetchImpact(plan.projectId, change), gcTime: 0 });
  const [note, setNote] = useState("");
  const [problem, setProblem] = useState<TextKey | null>(null);
  const [busy, setBusy] = useState(false);

  const people = impact.data ?? [];
  const count = distinct(people).length;
  const asked = drop ? 0 : distinct(people.filter((p) => p.group !== "staff")).length;
  const signed = distinct(people.filter((p) => p.signed && !p.last));
  const names = (list: ImpactPerson[]) => formatList(distinct(list).map((p) => p.name ?? ""));
  const says = text(`days.impact.verb.${verb}`);
  const go =
    count === 0
      ? says
      : drop
        ? text("days.impact.go.tell", { verb: says, count })
        : asked > 0
          ? text("days.impact.go.ask", { verb: says, count: asked })
          : text("days.impact.go.send", { verb: says });
  const stretched = !whole && (change.startsOn !== plan.startsOn || change.endsOn !== plan.endsOn);

  async function save() {
    setBusy(true);
    setProblem(null);
    const cancel = [...new Set(people.filter((p) => p.last && p.bookingId).map((p) => p.bookingId!))];
    const result = await changeSchedule(plan.projectId, change, cancel, note.trim());
    if (!result.ok) {
      setProblem(problemOf(result.error));
      setBusy(false);
      if (result.error.reason === "last_shift") void impact.refetch();
      return;
    }
    // The days, the head, the places and the asks all read what just changed.
    await queryClient.invalidateQueries({ predicate: (q) => q.queryKey[0] !== "changeImpact" });
    const done = text(`days.impact.done.${verb}`);
    toast.confirm(count > 0 ? text("days.impact.done.people", { done, count }) : done);
    onDone?.();
    onClose();
  }

  return (
    <Modal
      open
      onClose={onClose}
      size="list"
      title={title}
      footer={
        <>
          {onBack && (
            <Button variant="ghost" className="mr-auto -ml-3.5" onClick={onBack} disabled={busy}>
              {text("common.back")}
            </Button>
          )}
          <Button onClick={onClose}>{text("common.cancel")}</Button>
          <Button variant="primary" className="max-sm:w-full" onClick={() => void save()} loading={busy} disabled={!impact.isSuccess}>
            {go}
          </Button>
        </>
      }
    >
      <div data-change-window="" className="flex flex-col gap-4 pb-4 text-[13.5px] leading-5 text-text-primary">
        <dl className="m-0 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3.5 gap-y-1 rounded-lg bg-surface-sunken px-3.5 py-3">
          <Line label={text("days.impact.was")}>{was}</Line>
          <Line label={text("days.impact.becomes")}>
            <span className="font-semibold">{becomes}</span>
          </Line>
          {stretched && <Line label={text("days.impact.project")}>{text("days.impact.period", shortPeriod(change.startsOn, change.endsOn))}</Line>}
        </dl>
        {impact.isError ? (
          <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={() => void impact.refetch()} />
        ) : !impact.data ? (
          <Skeleton shape="card" />
        ) : count === 0 ? (
          <p className="m-0 text-text-secondary">{text("days.impact.nobody")}</p>
        ) : (
          <>
            <section aria-label={text("days.impact.title")} className="flex flex-col gap-2.5">
              <h3 className="m-0 text-[13px] leading-5 font-medium">{text("days.impact.title")}</h3>
              {(drop ? dropGroups : moveGroups).map((g) => {
                const list = people.filter(g.of);
                return list.length > 0 ? (
                  <Box
                    key={g.key}
                    big={g.big}
                    title={text(`days.impact.${g.key}` as TextKey)}
                    names={names(list)}
                    body={text(`days.impact.${g.key}.body` as TextKey)}
                  />
                ) : null;
              })}
              {signed.length > 0 && (
                <Box title={text("days.impact.signed")} names={names(signed)} body={text(drop ? "days.impact.signed.drop" : "days.impact.signed.move")} />
              )}
            </section>
            <Field label={text("days.impact.note")} hint={text("days.impact.note.hint")}>
              <TextInput name="change-note" value={note} onChange={setNote} />
            </Field>
          </>
        )}
        {problem && (
          <div role="alert">
            <InlineNotice variant="alert" title={text(problem)} />
          </div>
        )}
      </div>
    </Modal>
  );
}

function Line({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <dt className="text-text-secondary">{label}</dt>
      <dd className="m-0 min-w-0 [overflow-wrap:anywhere]">{children}</dd>
    </>
  );
}

function Box({ title, names, body, big = false }: { title: string; names: string; body: string; big?: boolean }) {
  return (
    <div data-impact={title} className={cx("rounded-lg border px-3.5 py-2.5", big ? "border-interactive bg-interactive-subtle" : "border-border-subtle")}>
      <div className="text-[14px] font-semibold">{title}</div>
      <div className="mt-0.5 [overflow-wrap:anywhere]">{names}</div>
      <div className="mt-0.5 text-[12.5px] text-text-secondary">{body}</div>
    </div>
  );
}
