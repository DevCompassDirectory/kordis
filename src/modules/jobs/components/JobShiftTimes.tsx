// Andere dagen of tijden voorstellen (D2, F4, TEKSTEN-APP-MPA 12). Per shift: zoals gevraagd, andere tijden or
// kan ik niet. One proposal at a time: while one on the terms runs, this waits, and the other way round. His own
// proposal shows what was asked next to what he offers; one of the company before he accepted gets Akkoord or
// Afwijzen. A day he misses he adds with Een dag toevoegen, inside his job; it becomes a shift only when the company
// says Akkoord (P.21, ARCHITECTUUR 3.128). Not on a job of a crew supplier (ARCHITECTUUR 3.109).
import { useState } from "react";
import { formatShortDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { ShiftLine, shiftMoment, shiftTimeOf, TimesChange } from "~/core/patterns";
import { Button, ChoiceGroup, DateInput, Field, InlineNotice, TimeInput } from "~/core/ui";
import { type Job, type ShiftProposal, proposeShiftTimes, respondShiftProposal, type TimesLine } from "~/modules/jobs/jobs";
import { lineOf } from "~/modules/jobs/components/JobShifts";
import { jobBlock, jobBlockTitle } from "~/modules/jobs/components/block";

type Choice = "asked" | "other" | "cannot";
type AddedDay = { key: number; day: string; start: string; end: string };

function ProposalRows({ proposal, orgName }: { proposal: ShiftProposal; orgName: string }) {
  const text = useText();
  return (
    <ul className="m-0 flex list-none flex-col gap-3 p-0">
      {proposal.lines.map((l) => (
        <li key={l.lineId ?? l.shiftId} className="flex flex-col gap-1">
          <span className="text-[14px] leading-[21px] font-medium">
            {formatShortDay(l.day)} {l.kind === "day" ? text("job.times.row.added") : l.name}
          </span>
          {l.kind === "day" && l.startsAt && l.endsAt ? (
            <span className="text-[14px] leading-[21px] text-text-secondary">
              {text("job.times.row.other", { start: shiftTimeOf(l.startsAt), end: shiftTimeOf(l.endsAt) })}
            </span>
          ) : l.kind === "times" && l.startsAt && l.endsAt && l.askedStartsAt && l.askedEndsAt ? (
            <TimesChange
              before={{ startsAt: l.askedStartsAt, endsAt: l.askedEndsAt }}
              after={{ startsAt: l.startsAt, endsAt: l.endsAt }}
              beforeLabel={text("job.times.asked")}
              afterLabel={text(proposal.side === "worker" ? "job.times.offered" : "job.times.back.theirs", { orgName })}
            />
          ) : (
            <span className="text-[14px] leading-[21px] text-text-secondary">
              {text(l.kind === "cannot" ? "job.times.option.cannot" : "job.times.row.added")}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

/** With inCard, inside the card of Je shifts: a line above instead of a card of its own (D.8). */
export function JobShiftTimes({ job, onChanged, inCard = false }: { job: Job; onChanged: () => void; inCard?: boolean }) {
  const block = inCard ? "flex min-w-0 flex-col gap-3 border-t border-border-subtle pt-4" : jobBlock;
  const text = useText();
  const [open, setOpen] = useState(false);
  const [choices, setChoices] = useState<Record<string, Choice>>({});
  const [times, setTimes] = useState<Record<string, { start: string; end: string }>>({});
  const [error, setError] = useState<"time" | "end" | "same" | "failed" | null>(null);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [days, setDays] = useState<AddedDay[]>([]);
  const [nextKey, setNextKey] = useState(1);

  const mine = job.shiftProposals.find((p) => p.side === "worker");
  const theirs = job.state === "sent" ? job.shiftProposals.find((p) => p.side === "hiring_org") : undefined;
  const open_ = job.shifts.filter((s) => (s.state === "invited" || s.state === "accepted") && !s.started);
  // A crew job (P.13b): his opdrachtgever is the supplier, who answers the company; there is nothing to propose here.
  if (job.crewJob || job.takenAlong || job.shifts.length === 0 || job.past || (job.state !== "sent" && job.state !== "accepted")) return null;

  async function respond(accept: boolean) {
    if (!theirs) return;
    setBusy(true);
    const result = await respondShiftProposal(theirs.id, accept);
    setBusy(false);
    if (!result.ok) return setError("failed");
    onChanged();
  }

  async function submit() {
    const lines: TimesLine[] = [];
    for (const s of open_) {
      const choice = choices[s.shiftId] ?? "asked";
      if (choice === "cannot") lines.push({ shiftId: s.shiftId, kind: "cannot" });
      if (choice === "other") {
        const t = times[s.shiftId];
        if (!t?.start || !t.end) return setError("time");
        if (t.start === t.end) return setError("end");
        const starts = shiftMoment(s.day, t.start);
        lines.push({ shiftId: s.shiftId, kind: "times", starts, ends: shiftMoment(s.day, t.end, starts) });
      }
    }
    for (const d of days) {
      if (!d.day || !d.start || !d.end) return setError("time");
      if (d.start === d.end) return setError("end");
      const starts = shiftMoment(d.day, d.start);
      lines.push({ kind: "day", day: d.day, starts, ends: shiftMoment(d.day, d.end, starts) });
    }
    if (lines.length === 0) return setError("same");
    setBusy(true);
    setError(null);
    const result = await proposeShiftTimes(job.id, lines);
    setBusy(false);
    if (!result.ok) return setError("failed");
    setSent(true);
    setOpen(false);
    onChanged();
  }

  const failure = error && (
    <div role="alert">
      <InlineNotice variant="alert" title={error === "failed" ? text("common.error.generic") : text(`job.times.error.${error}`)} />
    </div>
  );

  if (theirs) {
    return (
      <section data-job-block="times-back" className={block}>
        <h2 className={jobBlockTitle}>{text("job.times.back.title", { orgName: job.orgName })}</h2>
        <ProposalRows proposal={theirs} orgName={job.orgName} />
        <div className="flex flex-wrap gap-3">
          <Button variant="primary" loading={busy} onClick={() => void respond(true)}>
            {text("job.times.back.accept")}
          </Button>
          <Button variant="ghost" disabled={busy} onClick={() => void respond(false)}>
            {text("job.times.back.decline")}
          </Button>
        </div>
        {failure}
      </section>
    );
  }

  if (mine) {
    return (
      <section data-job-block="times-pending" className={block}>
        <h2 className={jobBlockTitle}>{text("job.times.pending.title")}</h2>
        {sent && <InlineNotice title={text(job.state === "accepted" ? "job.times.sent.accepted" : "job.times.sent", { orgName: job.orgName })} />}
        <ProposalRows proposal={mine} orgName={job.orgName} />
      </section>
    );
  }

  if (job.proposal || job.counter) {
    return <p className="m-0 text-[14px] leading-[21px] text-text-secondary">{text("job.times.busy")}</p>;
  }

  if (!open) {
    return (
      <div>
        <Button disabled={open_.length === 0} onClick={() => setOpen(true)}>
          {text("job.times.propose")}
        </Button>
      </div>
    );
  }

  return (
    <section data-job-block="times" className={block}>
      <h2 className={jobBlockTitle}>{text("job.times.title", { orgName: job.orgName })}</h2>
      <p className="m-0 text-[14px] leading-[21px] text-text-secondary">{text("job.times.lead")}</p>
      <p className="m-0 text-[14px] leading-[21px] text-text-secondary">{text("job.times.terms")}</p>
      <ul className="m-0 flex list-none flex-col gap-4 p-0">
        {open_.map((s) => {
          const choice = choices[s.shiftId] ?? "asked";
          const t = times[s.shiftId] ?? { start: shiftTimeOf(s.startsAt), end: shiftTimeOf(s.endsAt) };
          return (
            <li key={s.shiftId} data-times-shift={s.shiftId} className="flex flex-col gap-2">
              <ShiftLine {...lineOf(s)} />
              <ChoiceGroup
                name={`times-${s.shiftId}`}
                value={choice}
                onChange={(value) => setChoices((all) => ({ ...all, [s.shiftId]: value as Choice }))}
                options={[
                  { value: "asked", label: text("job.times.option.asked") },
                  { value: "other", label: text("job.times.option.other") },
                  { value: "cannot", label: text("job.times.option.cannot") },
                ]}
              />
              {choice === "other" && (
                <div className="flex flex-wrap gap-3">
                  <Field label={text("job.times.start")}>
                    <TimeInput
                      name={`start-${s.shiftId}`}
                      value={t.start}
                      onChange={(start) => setTimes((all) => ({ ...all, [s.shiftId]: { ...t, start } }))}
                    />
                  </Field>
                  <Field label={text("job.times.end")}>
                    <TimeInput name={`end-${s.shiftId}`} value={t.end} onChange={(end) => setTimes((all) => ({ ...all, [s.shiftId]: { ...t, end } }))} />
                  </Field>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {days.length > 0 && (
        <ul className="m-0 flex list-none flex-col gap-4 p-0">
          {days.map((d) => {
            const set = (change: Partial<AddedDay>) => setDays((all) => all.map((x) => (x.key === d.key ? { ...x, ...change } : x)));
            return (
              <li key={d.key} data-times-day={d.key} className="flex flex-col gap-2">
                <span className="text-[14px] leading-[21px] font-medium">{text("job.times.row.added")}</span>
                <div className="flex flex-wrap items-end gap-3">
                  <Field label={text("job.times.addDay.date")}>
                    <DateInput name={`day-${d.key}`} value={d.day} min={job.startsOn} max={job.endsOn} onChange={(day) => set({ day: day ?? "" })} />
                  </Field>
                  <Field label={text("job.times.start")}>
                    <TimeInput name={`day-start-${d.key}`} value={d.start} onChange={(start) => set({ start })} />
                  </Field>
                  <Field label={text("job.times.end")}>
                    <TimeInput name={`day-end-${d.key}`} value={d.end} onChange={(end) => set({ end })} />
                  </Field>
                  <Button variant="ghost" onClick={() => setDays((all) => all.filter((x) => x.key !== d.key))}>
                    {text("job.times.addDay.remove")}
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <div>
        <Button
          onClick={() => {
            setDays((all) => [...all, { key: nextKey, day: job.startsOn, start: "", end: "" }]);
            setNextKey((k) => k + 1);
          }}
        >
          {text("job.times.addDay")}
        </Button>
      </div>
      {failure}
      <div className="flex flex-wrap gap-3">
        <Button variant="primary" loading={busy} onClick={() => void submit()}>
          {text("job.propose.submit")}
        </Button>
        <Button variant="ghost" disabled={busy} onClick={() => setOpen(false)}>
          {text("common.cancel")}
        </Button>
      </div>
    </section>
  );
}
