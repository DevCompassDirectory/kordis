// Je shifts (D2, F4, TEKSTEN-APP-MPA 12): the shifts of the job with their state. While the invitation waits,
// he ticks the shifts he does; the page's Accepteren says how many. After accepting: shifts added later to
// answer, a changed shift to answer (Akkoord or Kan ik niet), and what only he sees about a clash.
import { type ReactNode, useState } from "react";
import { dayOfWeek, formatDay, formatMomentDate, formatTime, weekdayName } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { ShiftAnswer, ShiftLine, type ShiftLineProps, shiftDayOf, shiftTimeZone, TimesChange } from "~/core/patterns";
import type { ShiftState } from "~/core/status/slot";
import type { TextKey } from "~/core/i18n/resources";
import { Button, ConfirmDialog, InlineNotice, Pill } from "~/core/ui";
import { answerShiftChange, answerShifts, type Job, type JobShift } from "~/modules/jobs/jobs";
import { jobBlock, jobBlockHead, jobBlockTitle, jobRows } from "~/modules/jobs/components/block";

/** The word of a shift for whoever stands on it (status.shift). */
export function shiftWord(job: Job, s: JobShift): ShiftState {
  if (s.state === "invited") {
    const proposed = job.shiftProposals.some((p) => p.side === "worker" && p.lines.some((l) => l.shiftId === s.shiftId));
    return proposed ? "proposal_sent" : "waiting";
  }
  if (s.state === "accepted") return s.confirmed ? "confirmed" : "unconfirmed";
  return s.state;
}

export const lineOf = (s: JobShift, state?: ShiftState): ShiftLineProps => ({
  day: s.day,
  startsAt: s.startsAt,
  endsAt: s.endsAt,
  name: s.name,
  roleName: s.roleName,
  ...(state ? { state } : {}),
  ...(s.removedAt ? { removedOn: s.removedAt.slice(0, 10) } : {}),
});

function ClashNote({ job, shift }: { job: Job; shift: JobShift }) {
  const text = useText();
  if (!shift.clash) return null;
  const words = shift.clash.kind === "job" ? text("job.shifts.clash.job", { orgName: shift.clash.orgName }) : text("job.shifts.clash.block");
  return (
    <p className="m-0 text-[13px] leading-5 text-text-secondary" data-clash={shift.clash.kind}>
      {words} {text("job.shifts.clash.note", { orgName: job.orgName })}
    </p>
  );
}

/** A shift the company changed after he accepted (job.change). */
function ShiftChange({ job, shift, onDone }: { job: Job; shift: JobShift; onDone: () => void }) {
  const text = useText();
  const [busy, setBusy] = useState<"accept" | "cannot" | null>(null);
  const [asking, setAsking] = useState(false);
  const [failed, setFailed] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const holding = job.shifts.filter((s) => s.state === "accepted" || s.state === "awaiting_times");
  const last = holding.length === 1;
  const becomes = shift.newStartsAt ?? shift.startsAt;
  const date = formatDay(shiftDayOf(becomes));

  async function answer(accept: boolean) {
    setBusy(accept ? "accept" : "cannot");
    setFailed(false);
    const result = await answerShiftChange(shift.id, accept);
    setBusy(null);
    setAsking(false);
    if (!result.ok) {
      setFailed(true);
      return;
    }
    setDone(text(accept ? "job.change.accept.done" : "job.change.cannot.done", { orgName: job.orgName }));
    onDone();
  }

  if (done) return <InlineNotice title={done} />;
  if (shift.started) return <InlineNotice title={text("job.change.lapsed", { shift: shift.name, orgName: job.orgName })} />;
  return (
    <div data-shift-change={shift.id} className="flex flex-col gap-3 rounded-md border border-border-subtle bg-surface p-3">
      <p className="m-0 text-[15px] leading-6 font-medium">{text("job.change.title", { shift: shift.name, date })}</p>
      <p className="m-0 text-[14px] leading-[21px] text-text-secondary">{text("job.change.lead", { orgName: job.orgName })}</p>
      <TimesChange
        before={{ startsAt: shift.startsAt, endsAt: shift.endsAt }}
        after={{ startsAt: becomes, endsAt: shift.newEndsAt ?? shift.endsAt }}
        beforeLabel={text("job.change.was")}
        afterLabel={text("job.change.becomes")}
        actions={
          <>
            <Button variant="primary" loading={busy === "accept"} disabled={busy !== null} onClick={() => void answer(true)}>
              {text("job.change.accept")}
            </Button>
            <Button disabled={busy !== null} onClick={() => setAsking(true)}>
              {text("job.change.cannot")}
            </Button>
          </>
        }
      />
      <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("job.change.until", { date, time: formatTime(becomes, shiftTimeZone) })}</p>
      {failed && (
        <div role="alert">
          <InlineNotice variant="alert" title={text("common.error.generic")} />
        </div>
      )}
      {asking && last && (
        <InlineNotice
          title={text("job.change.cannot.last.title", { projectName: job.projectName })}
          body={text("job.change.cannot.last.body", { orgName: job.orgName })}
        />
      )}
      <ConfirmDialog
        open={asking && !last}
        onClose={() => setAsking(false)}
        title={text("job.change.cannot.title", { shift: shift.name })}
        body={text("job.change.cannot.body")}
        confirmVerb={text("job.change.cannot.confirm")}
        variant="danger"
        onConfirm={() => answer(false)}
      />
    </div>
  );
}

/** Shifts the company added after he accepted (job.shifts.added). */
function AddedShifts({ job, shifts, onDone }: { job: Job; shifts: JobShift[]; onDone: () => void }) {
  const text = useText();
  const [unchecked, setUnchecked] = useState<string[]>([]);
  const [busy, setBusy] = useState<"accept" | "decline" | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  async function send(all: "accept" | "decline") {
    const take = all === "accept" ? shifts.filter((s) => !unchecked.includes(s.shiftId)).map((s) => s.shiftId) : [];
    const drop = shifts.map((s) => s.shiftId).filter((id) => !take.includes(id));
    setBusy(all);
    setFailed(false);
    const answer = await answerShifts(job.id, take, drop);
    setBusy(null);
    if (!answer.ok) return setFailed(true);
    setResult(take.length > 0 ? text("job.shifts.added.accepted", { count: take.length }) : text("job.shifts.added.declined", { orgName: job.orgName }));
    onDone();
  }

  if (result) return <InlineNotice title={result} />;
  return (
    <div data-shifts-added className="flex flex-col gap-3">
      <p className="m-0 text-[15px] leading-6">{text("job.shifts.added", { orgName: job.orgName })}</p>
      <ShiftAnswer
        shifts={shifts.map((s) => ({ id: s.shiftId, line: lineOf(s), checked: !unchecked.includes(s.shiftId) }))}
        onToggle={(id, value) => setUnchecked((list) => (value ? list.filter((x) => x !== id) : [...list, id]))}
        onAll={() => setUnchecked([])}
      />
      <div className="flex flex-wrap gap-3">
        <Button
          variant="primary"
          loading={busy === "accept"}
          disabled={busy !== null || unchecked.length === shifts.length}
          onClick={() => void send("accept")}
        >
          {text("job.shifts.added.accept")}
        </Button>
        <Button variant="ghost" loading={busy === "decline"} disabled={busy !== null} onClick={() => void send("decline")}>
          {text("job.shifts.added.decline")}
        </Button>
      </div>
      {failed && (
        <div role="alert">
          <InlineNotice variant="alert" title={text("common.error.generic")} />
        </div>
      )}
    </div>
  );
}

export function JobShifts({
  job,
  picking,
  onChanged,
  footer,
}: {
  job: Job;
  /** At the bottom of the card, such as Andere dagen of tijden voorstellen (D.8). */
  footer?: ReactNode;
  /** While the invitation waits on his answer: the shifts he unticked. */
  picking?: { unchecked: string[]; setUnchecked: (ids: string[]) => void };
  onChanged: () => void;
}) {
  const text = useText();
  if (job.shifts.length === 0) return null;
  const waiting = job.shifts.filter((s) => s.state === "invited");
  const confirmedAt = job.shifts
    .map((s) => s.confirmedAt)
    .filter((d): d is string => Boolean(d))
    .sort()
    .at(-1);

  return (
    <section id="shifts" data-job-block="shifts" className={jobBlock}>
      <div className={jobBlockHead}>
        <h2 className={jobBlockTitle}>{text("job.shifts.title")}</h2>
        <Pill>{job.shifts.length}</Pill>
      </div>
      {picking && waiting.length > 0 ? (
        <>
          <p className="m-0 text-[15px] leading-6 text-text-secondary">{text("job.shifts.lead")}</p>
          <ShiftAnswer
            shifts={waiting.map((s) => ({
              id: s.shiftId,
              line: lineOf(s),
              checked: !picking.unchecked.includes(s.shiftId),
              note: s.clash
                ? text(s.clash.kind === "job" ? "job.shifts.clash.job" : "job.shifts.clash.block", s.clash.kind === "job" ? { orgName: s.clash.orgName } : {})
                : null,
            }))}
            onToggle={(id, value) => picking.setUnchecked(value ? picking.unchecked.filter((x) => x !== id) : [...picking.unchecked, id])}
            onAll={() => picking.setUnchecked([])}
          />
        </>
      ) : (
        <>
          {job.state === "accepted" && waiting.length > 0 && <AddedShifts job={job} shifts={waiting} onDone={onChanged} />}
          {/* Per day a head, then per shift the times, the place and the role with its stand (O.36, proef sven/klus). */}
          <div className="flex flex-col gap-4">
            {shiftDays(job.shifts.filter((s) => job.state !== "accepted" || s.state !== "invited")).map(([day, shifts]) => (
              <section key={day} data-job-day={day} aria-labelledby={`job-day-${day}`} className="flex flex-col gap-1">
                <h3 id={`job-day-${day}`} className="m-0 text-[14px] leading-[22px] font-semibold capitalize">
                  {text("job.shifts.day", { weekday: weekdayName(dayOfWeek(day)), date: formatDay(day) })}
                </h3>
                <ul className={jobRows}>
                  {shifts.map((s) => (
                    <li key={s.id} data-shift={s.shiftId} className="flex flex-col gap-1 py-2.5 first:pt-0 last:pb-0">
                      <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1">
                        <ShiftLine {...lineOf(s)} hideDay />
                        <span data-state={shiftWord(job, s)}>
                          <Pill tone={shiftTone(shiftWord(job, s))}>{text(`status.shift.${shiftWord(job, s)}` as TextKey)}</Pill>
                        </span>
                      </div>
                      <ClashNote job={job} shift={s} />
                      {job.state === "accepted" && s.state === "awaiting_times" && <ShiftChange job={job} shift={s} onDone={onChanged} />}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
          {confirmedAt && (
            <p className="m-0 text-[14px] leading-[21px] text-text-secondary">
              {text("job.shifts.confirmed", { orgName: job.orgName, date: formatMomentDate(confirmedAt) })}
            </p>
          )}
        </>
      )}
      {footer}
    </section>
  );
}

/** The shifts grouped by their day, in order of the day and then the start. */
function shiftDays(shifts: JobShift[]): Array<[string, JobShift[]]> {
  const days = new Map<string, JobShift[]>();
  for (const s of [...shifts].sort((a, b) => (a.day + (a.startsAt ?? "")).localeCompare(b.day + (b.startsAt ?? "")))) {
    days.set(s.day, [...(days.get(s.day) ?? []), s]);
  }
  return [...days.entries()];
}

/** The colour of a stand: bevestigd in the brand, what waits on him in sky, the rest neutral (D.8). */
function shiftTone(state: ShiftState): "brand" | "neutral" {
  if (state === "confirmed") return "brand";
  if (state === "waiting" || state === "awaiting_times" || state === "unconfirmed") return "neutral";
  return "neutral";
}
