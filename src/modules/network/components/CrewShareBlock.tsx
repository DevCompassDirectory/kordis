// In de crew van {orgName} (F9, U.6): a zzp'er in the crew of a client that supplies crew chooses himself whether his
// name and availability are shared with the clients of that supplier. Off by default; leaving the crew turns it off.
// It works at once, with a toast and no dialog.
import { useState } from "react";
import "~/core/i18n/crewAsk";
import { useText } from "~/core/i18n/useText";
import { Card, Switch, useToast } from "~/core/ui";
import { type ClientDetail, setCrewShare } from "~/modules/network/network";

export interface CrewShareBlockProps {
  orgName: string;
  crew: NonNullable<ClientDetail["crew"]>;
  onChanged: () => void;
}

export function CrewShareBlock({ orgName, crew, onChanged }: CrewShareBlockProps) {
  const text = useText();
  const toast = useToast();
  const [on, setOn] = useState(crew.shared);
  const [busy, setBusy] = useState(false);

  async function change(next: boolean) {
    if (busy) return;
    setBusy(true);
    setOn(next);
    const result = await setCrewShare(crew.memberId, next);
    setBusy(false);
    if (!result.ok) {
      setOn(!next);
      return toast.problem(text("crewAsk.share.failed"));
    }
    toast.confirm(text(next ? "crewAsk.share.turnedOn" : "crewAsk.share.turnedOff", { orgName }));
    onChanged();
  }

  return (
    <Card title={text("crewAsk.share.title", { orgName })}>
      <div data-crew-share={crew.ended ? "ended" : on ? "on" : "off"} className="flex flex-col gap-3">
        <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text("crewAsk.share.lead", { orgName })}</p>
        {crew.ended ? (
          <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text("crewAsk.share.ended", { orgName })}</p>
        ) : (
          <>
            <Switch name="crew-share" checked={on} onChange={(v) => void change(v)} label={text("crewAsk.share.label", { orgName })} />
            <p className="m-0 text-[14px] leading-[22px] text-text-muted">{text(on ? "crewAsk.share.on" : "crewAsk.share.off", { orgName })}</p>
            <p className="m-0 text-[13px] leading-5 text-text-muted">{text("crewAsk.share.never")}</p>
          </>
        )}
      </div>
    </Card>
  );
}
