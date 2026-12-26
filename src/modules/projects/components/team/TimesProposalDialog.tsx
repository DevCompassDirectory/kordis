// Bekijk voorstel (J2, TEKSTEN-APP-MPA 3): what a zzp'er proposes on days and times, next to what was asked, with
// Akkoord or Afwijzen. A proposal on the price or the terms goes through Persoon inhuren. A counter-proposal of
// the company on times comes later (ARCHITECTUUR 3.103).
import "~/core/i18n/jobs";
import { useState } from "react";
import { formatShortDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { TimesChange } from "~/core/patterns";
import { Button, InlineNotice, Modal } from "~/core/ui";
import { respondToTimes, type WorkerProposal } from "~/modules/projects/team";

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
  const [busy, setBusy] = useState<"accept" | "decline" | null>(null);
  const [failed, setFailed] = useState(false);
  if (!proposal) return null;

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
        <>
          <Button
            variant="ghost"
            disabled={busy !== null}
            onClick={() => void answer(false)}
          >
            {text("team.proposal.decline")}
          </Button>
          <Button
            variant="primary"
            loading={busy === "accept"}
            disabled={busy !== null}
            onClick={() => void answer(true)}
          >
            {text("team.proposal.accept")}
          </Button>
        </>
      }
    >
      <div
        data-times-proposal={proposal.proposal.id}
        className="flex flex-col gap-4"
      >
        <ul className="m-0 flex list-none flex-col gap-3 p-0">
          {proposal.proposal.lines.map((l) => (
            <li key={l.shiftId} className="flex flex-col gap-1">
              <span className="text-[14px] leading-[22px] font-medium">
                {formatShortDay(l.day)} {l.name}
              </span>
              {l.kind === "times" && l.startsAt && l.endsAt ? (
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
            </li>
          ))}
        </ul>
        <p className="m-0 text-[13px] leading-5 text-text-secondary">
          {text("team.proposal.terms")}
        </p>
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
