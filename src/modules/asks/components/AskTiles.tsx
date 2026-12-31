// The four tiles of Lopend (J16, O.49a, as in the proef): whom you asked, what came back, what waits on you, and the
// open places nobody is asked for yet. Kordis counts; it ranks and proposes nobody.
import "~/core/i18n/ask";
import { HelpTip } from "~/core/content/HelpTip";
import { formatShortDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { StatCard, StatRow } from "~/core/patterns";
import { Button } from "~/core/ui";
import type { AskRecipient, Place, RunFigures } from "~/modules/asks/asks";

export interface AskTilesProps {
  figures: RunFigures;
  /** Owner or planner decides on terms; for a project lead nothing waits here. */
  manager: boolean;
  onShow: (recipient: AskRecipient) => void;
  /** Asks for the open places nobody is asked for. Left out when he may not ask. */
  onAsk?: (places: Place[]) => void;
}

export function AskTiles({ figures: f, manager, onShow, onAsk }: AskTilesProps) {
  const text = useText();
  const waiting = manager ? f.terms : [];
  const first = f.unasked[0];
  const asked = [
    ...(f.workers > 0 ? [text("ask.run.asked.workers", { count: f.workers })] : []),
    ...(f.crews > 0 ? [text("ask.run.asked.crew", { count: f.crews })] : []),
  ].join(", ");
  return (
    <StatRow>
      <StatCard label={text("ask.run.asked")} value={String(f.workers + f.crews)} note={asked} />
      <StatCard
        label={text("ask.run.yes")}
        value={String(f.yes)}
        note={
          <>
            {f.people > 0 && <span className="block">{text("ask.run.people", { count: f.people })}</span>}
            {f.lapsing.length > 0 && f.firstDay && (
              <span className="block">
                {text("ask.run.lapsing", { count: f.lapsing.length })}{" "}
                <HelpTip
                  article="vast-tot"
                  text={[
                    ...f.lapsing.map((l) => text("ask.run.lapsing.name", { name: l.name, date: formatShortDay(l.date) })),
                    text("ask.run.lapsing.tip", { date: formatShortDay(f.firstDay) }),
                  ].join(" ")}
                />
              </span>
            )}
          </>
        }
      />
      <StatCard
        label={text("ask.run.wait")}
        value={String(waiting.length)}
        note={
          waiting.length === 0
            ? text("ask.run.none")
            : waiting.map((r) => (
                <span key={r.recipientId} className="block">
                  <Button variant="link" className="py-0! whitespace-normal!" onClick={() => onShow(r)}>
                    {r.name}
                  </Button>{" "}
                  {text("ask.run.wait.terms")}
                </span>
              ))
        }
      />
      <StatCard
        label={text("ask.run.open")}
        tip={<HelpTip text={text("ask.run.open.tip")} article="uitvraag-versturen" />}
        value={String(f.unaskedCount)}
        note={
          first ? (
            <>
              <span className="block">
                {formatShortDay(first.day)}
                {first.shiftName && `, ${first.shiftName}`} · {first.roleName}
              </span>
              {f.unaskedCount > first.open && <span className="block">{text("ask.run.open.more", { count: f.unaskedCount - first.open })}</span>}
              {onAsk && (
                <span className="mt-2 block">
                  <Button size="sm" onClick={() => onAsk(f.unasked)}>
                    {text("ask.run.open.ask")}
                  </Button>
                </span>
              )}
            </>
          ) : (
            text("ask.run.none")
          )
        }
      />
    </StatRow>
  );
}
