// Bekijk voorstel (J2, TEKSTEN-APP-MPA 3): what a zzp'er proposes on days and times, next to what was asked, with
// Akkoord, Afwijzen or Ander voorstel: other times of the company per shift, filled with what he proposed (with
// what was asked where he said Kan ik niet). A proposal on the price or the terms goes through Persoon inhuren
// (ARCHITECTUUR 3.127).
import "~/core/i18n/jobs";
import { useState } from "react";
import { formatShortDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { shiftMoment, shiftTimeOf, TimesChange } from "~/core/patterns";
import { Button, Field, InlineNotice, Modal, TimeInput } from "~/core/ui";
import {
  counterTimes,
  respondToTimes,
  type WorkerProposal,
  type WorkerProposalLine,
} from "~/modules/projects/team";

type Times = Record<string, { start: string; end: string }>;

/** What the counter starts from: his times, or what was asked where he cannot. */
function startTimes(lines: WorkerProposalLine[]): Times {
  return Object.fromEntries(
    lines.map((l) => [
      l.shiftId!,
      {
        start: shiftTimeOf(
          l.kind === "times" && l.startsAt ? l.startsAt : l.askedStartsAt!,
        ),
        end: shiftTimeOf(
          l.kind === "times" && l.endsAt ? l.endsAt : l.askedEndsAt!,
        ),
      },
    ]),
  );
}

export function TimesProposalDialog({
  proposal,
  onClose,
  onDone,
}: {
  proposal: WorkerProposal | null;
  onClose: () => void;
  onDone: (message: string) => void;
}) {
  const text = useText();
  const [busy, setBusy] = useState<"accept" | "decline" | "counter" | null>(
    null,
  );
  const [failed, setFailed] = useState(false);
  const [error, setError] = useState<"time" | "end" | null>(null);
  const [times, setTimes] = useState<Times | null>(null);
  if (!proposal) return null;
  // A shift he wants to add has no place of his yet; the company answers it with Akkoord or Afwijzen only.
  // A day he adds has no shift yet either (P.21): Akkoord makes it one; a counter leaves it out (ARCHITECTUUR 3.128).
  const counterable = proposal.proposal.lines.filter(
    (l) => (l.kind === "times" || l.kind === "cannot") && l.shiftId,
  );

  async function counter() {
    if (!times) return;
    const lines = [];
    for (const l of counterable) {
      const t = times[l.shiftId!];
      if (!t?.start || !t.end) return setError("time");
      if (t.start === t.end) return setError("end");
      const starts = shiftMoment(l.day, t.start);
      lines.push({
        shiftId: l.shiftId!,
        kind: "times" as const,
        starts,
        ends: shiftMoment(l.day, t.end, starts),
      });
    }
    setError(null);
    setFailed(false);
    setBusy("counter");
    const result = await counterTimes(proposal!.proposal.id, lines);
    setBusy(null);
    if (!result.ok) return setFailed(true);
    onDone(text("team.proposal.counter.done"));
  }

  async function answer(accept: boolean) {
    setBusy(accept ? "accept" : "decline");
    setFailed(false);
    const result = await respondToTimes(proposal!.proposal.id, accept);
    setBusy(null);
    if (!result.ok) return setFailed(true);
    onDone(
      text(
        accept ? "team.proposal.accept.done" : "team.proposal.decline.done",
        { name: proposal!.name },
      ),
    );
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={text("team.proposal.title", { name: proposal.name })}
      footer={
        times ? (
          <>
            <Button
              variant="ghost"
              disabled={busy !== null}
              onClick={() => {
                setTimes(null);
                setError(null);
              }}
            >
              {text("common.cancel")}
            </Button>
            <Button
              variant="primary"
              loading={busy === "counter"}
              disabled={busy !== null}
              onClick={() => void counter()}
            >
              {text("job.propose.submit")}
            </Button>
          </>
        ) : (
          <>
            <Button
              variant="ghost"
              disabled={busy !== null}
              onClick={() => void answer(false)}
            >
              {text("team.proposal.decline")}
            </Button>
            {counterable.length > 0 && (
              <Button
                disabled={busy !== null}
                onClick={() => setTimes(startTimes(counterable))}
              >
                {text("team.proposal.counter")}
              </Button>
            )}
            <Button
              variant="primary"
              loading={busy === "accept"}
              disabled={busy !== null}
              onClick={() => void answer(true)}
            >
              {text("team.proposal.accept")}
            </Button>
          </>
        )
      }
    >
      <div
        data-times-proposal={proposal.proposal.id}
        className="flex flex-col gap-4"
      >
        <ul className="m-0 flex list-none flex-col gap-3 p-0">
          {proposal.proposal.lines.map((l) => (
            <li key={l.lineId ?? l.shiftId} className="flex flex-col gap-1">
              <span className="text-[14px] leading-[22px] font-medium">
                {formatShortDay(l.day)}{" "}
                {l.kind === "day" ? text("job.times.row.added") : l.name}
              </span>
              {l.kind === "day" && l.startsAt && l.endsAt ? (
                <span className="text-[14px] leading-[22px] text-text-secondary">
                  {text("job.times.row.other", {
                    start: shiftTimeOf(l.startsAt),
                    end: shiftTimeOf(l.endsAt),
                  })}
                </span>
              ) : l.kind === "times" &&
                l.startsAt &&
                l.endsAt &&
                l.askedStartsAt &&
                l.askedEndsAt ? (
                <TimesChange
                  before={{ startsAt: l.askedStartsAt, endsAt: l.askedEndsAt }}
                  after={{ startsAt: l.startsAt, endsAt: l.endsAt }}
                  beforeLabel={text("team.proposal.asked")}
                  afterLabel={text("team.proposal.offered")}
                />
              ) : (
                <span className="text-[14px] leading-[22px] text-text-secondary">
                  {text(
                    l.kind === "cannot"
                      ? "job.times.option.cannot"
                      : "job.times.row.added",
                  )}
                </span>
              )}
              {times && l.shiftId && times[l.shiftId] && (
                <div className="mt-1 flex flex-wrap gap-3">
                  <Field label={text("job.times.start")}>
                    <TimeInput
                      name={`counter-start-${l.shiftId}`}
                      value={times[l.shiftId!]!.start}
                      onChange={(start) =>
                        setTimes((all) => ({
                          ...all,
                          [l.shiftId!]: { ...all![l.shiftId!]!, start },
                        }))
                      }
                    />
                  </Field>
                  <Field label={text("job.times.end")}>
                    <TimeInput
                      name={`counter-end-${l.shiftId}`}
                      value={times[l.shiftId!]!.end}
                      onChange={(end) =>
                        setTimes((all) => ({
                          ...all,
                          [l.shiftId!]: { ...all![l.shiftId!]!, end },
                        }))
                      }
                    />
                  </Field>
                </div>
              )}
            </li>
          ))}
        </ul>
        <p className="m-0 text-[13px] leading-5 text-text-secondary">
          {text("team.proposal.terms")}
        </p>
        {error && (
          <div role="alert">
            <InlineNotice
              variant="alert"
              title={text(`job.times.error.${error}`)}
            />
          </div>
        )}
        {failed && (
          <div role="alert">
            <InlineNotice
              variant="alert"
              title={text("common.error.generic")}
            />
          </div>
        )}
      </div>
    </Modal>
  );
}
