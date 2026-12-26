// Niet te leveren, De rest kan ik niet leveren and Aanvraag afwijzen (J12 7). The slots open in the planning of the
// company, with a notification. A message is optional; it shows only on the page of the company, never in a mail
// (TEKSTEN-APP-MPB 15.5). Afwijzen can only while nobody stands on a slot: the database says so too (not_empty).
import { useState } from "react";
import "~/core/i18n/crewSupply";
import { useText } from "~/core/i18n/useText";
import { ConfirmDialog, Field, Textarea, useToast } from "~/core/ui";
import { declineCrewRequest, declineCrewSlots, lastShiftJobs, requestFailure } from "~/modules/crew/crewRequests";

export type DeclineMode = { kind: "slots"; slotIds: string[] } | { kind: "rest"; open: number } | { kind: "request" };

export interface DeclineDialogProps {
  requestId: string;
  orgName: string;
  mode: DeclineMode | null;
  onClose: () => void;
  onDone: () => void;
  /**
   * Niet te leveren on the last slot of a zzp'er (P.13b): the function names his job, J12 asks to cancel it and then
   * runs `again`.
   */
  onLastShift?: (bookingIds: string[], again: () => Promise<void>) => void;
}

export function DeclineDialog({ requestId, orgName, mode, onClose, onDone, onLastShift }: DeclineDialogProps) {
  const text = useText();
  const toast = useToast();
  const [message, setMessage] = useState("");
  if (!mode) return null;
  const count = mode.kind === "slots" ? mode.slotIds.length : mode.kind === "rest" ? mode.open : 0;
  const title =
    mode.kind === "slots" ? text("crewRequests.unavailable.title", { count }) : mode.kind === "rest" ? text("crewRequests.declineRest.title") : text("crewRequests.decline.title", { orgName });
  const body =
    mode.kind === "slots" ? text("crewRequests.unavailable.body", { orgName }) : mode.kind === "rest" ? text("crewRequests.declineRest.body", { count, orgName }) : text("crewRequests.decline.body", { orgName });
  const verb = mode.kind === "slots" ? text("crewRequests.unavailable.confirm") : mode.kind === "rest" ? text("crewRequests.declineRest.confirm") : text("crewRequests.decline.confirm");
  const close = () => {
    setMessage("");
    onClose();
  };

  async function confirm() {
    const result =
      mode!.kind === "request" ? await declineCrewRequest(requestId, message) : await declineCrewSlots(requestId, mode!.kind === "slots" ? mode!.slotIds : null, message);
    const jobs = !result.ok ? lastShiftJobs(result.error) : null;
    if (jobs && onLastShift && mode!.kind === "slots") {
      const slotIds = mode!.slotIds;
      const sent = message;
      onLastShift(jobs, async () => {
        const again = await declineCrewSlots(requestId, slotIds, sent);
        if (!again.ok) return toast.problem(text(requestFailure(again.error)));
        toast.confirm(text("crewRequests.unavailable.done", { count: slotIds.length, orgName }));
        onDone();
      });
      setMessage("");
      return;
    }
    if (!result.ok) {
      toast.problem(text(requestFailure(result.error)));
      return;
    }
    toast.confirm(
      mode!.kind === "slots"
        ? text("crewRequests.unavailable.done", { count, orgName })
        : mode!.kind === "rest"
          ? text("crewRequests.declineRest.done", { orgName })
          : text("crewRequests.decline.done", { orgName }),
    );
    setMessage("");
    onDone();
  }

  return (
    <ConfirmDialog
      open
      onClose={close}
      title={title}
      variant={mode.kind === "request" ? "danger" : "default"}
      confirmVerb={verb}
      onConfirm={confirm}
      body={
        <div className="flex flex-col gap-4">
          <p className="m-0">{body}</p>
          <Field label={text("crewRequests.unavailable.message", { orgName })} optional>
            <Textarea name="decline-message" value={message} onChange={setMessage} rows={3} />
          </Field>
        </div>
      }
    />
  );
}
