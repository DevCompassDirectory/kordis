// Bekijk wijziging (J12 7): the company changed a shift. The old and the new times side by side, and per crewlid on
// that shift Kan, Bezet or Onbekend for the new times. Akkoord: someone in service gets the new times with a
// notification. Until then the old times hold for him (0084), and the company sees Wijziging bij de leverancier.
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import "~/core/i18n/crewSupply";
import "~/core/i18n/planning";
import { useText } from "~/core/i18n/useText";
import { ShiftAvailability, TimesChange } from "~/core/patterns";
import { Button, Modal, Skeleton, useToast } from "~/core/ui";
import { crewSupplyKeys, fetchCandidates, type RequestDetail, type RequestShift, requestFailure, respondToShiftChange } from "~/modules/crew/crewRequests";

export interface ChangeDialogProps {
  detail: RequestDetail;
  shift: RequestShift | null;
  onClose: () => void;
  onDone: () => void;
}

export function ChangeDialog({ detail, shift, onClose, onDone }: ChangeDialogProps) {
  const text = useText();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const slots = shift ? shift.slots.filter((s) => s.companyState === "crew_change" && s.crewMemberId) : [];
  const ids = slots.map((s) => s.id);
  const candidates = useQuery({ queryKey: crewSupplyKeys.candidates(detail.id, ids), queryFn: () => fetchCandidates(detail.id, ids), enabled: shift !== null && ids.length > 0 });
  if (!shift) return null;
  const was = detail.was[shift.id];

  async function accept() {
    setBusy(true);
    const result = await respondToShiftChange(detail.id, shift!.id);
    setBusy(false);
    if (!result.ok) return toast.problem(text(requestFailure(result.error)));
    toast.confirm(text("crewRequests.change.accept.done"));
    onDone();
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={text("crewRequests.change.title", { orgName: detail.clientName, shift: shift.name })}
      footer={
        <>
          <Button onClick={onClose} disabled={busy}>
            {text("common.cancel")}
          </Button>
          {detail.open && (
            <Button variant="primary" loading={busy} onClick={() => void accept()}>
              {text("crewRequests.change.accept")}
            </Button>
          )}
        </>
      }
    >
      <div data-change-dialog={shift.id} className="flex flex-col gap-4">
        <TimesChange
          before={was ?? { startsAt: shift.startsAt, endsAt: shift.endsAt }}
          after={{ startsAt: shift.startsAt, endsAt: shift.endsAt }}
          beforeLabel={text("terms.changes.was")}
          afterLabel={text("terms.changes.becomes")}
        />
        <h3 className="m-0 text-[15px] leading-[22px] font-semibold">{text("crewRequests.change.who")}</h3>
        {candidates.isPending && ids.length > 0 ? (
          <Skeleton shape="row" />
        ) : (
          <ShiftAvailability
            shifts={slots.map((slot) => {
              const c = candidates.data?.find((x) => x.id === slot.crewMemberId);
              const a = c?.availability.find((x) => x.shiftId === shift.id);
              return { shiftId: slot.id, label: <span className="font-medium">{slot.name}</span>, state: a?.answer ?? "unknown" };
            })}
          />
        )}
        <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text("crewRequests.change.body")}</p>
        <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text("crewRequests.change.company", { orgName: detail.clientName })}</p>
        <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text("crewRequests.change.cannot")}</p>
      </div>
    </Modal>
  );
}
