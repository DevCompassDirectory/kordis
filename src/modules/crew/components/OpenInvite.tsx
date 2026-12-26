// An invitation that is still open (J10 5, Uitgenodigd): Herinner at most once a day (status.step.remindLimit,
// known before the click through remindedToday) and Uitnodiging intrekken, for the company that added.
import { useState } from "react";
import "~/core/i18n/crew";
import { useText } from "~/core/i18n/useText";
import { Button, ConfirmDialog, useToast } from "~/core/ui";
import { crewFailure, endSupplier, remindSupplier, type SupplierRow } from "~/modules/crew/crewAgreements";

export function OpenInvite({ row, open, onChanged }: { row: SupplierRow; open: boolean; onChanged: () => void }) {
  const text = useText();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [limit, setLimit] = useState(row.remindedToday);
  const [revoking, setRevoking] = useState(false);
  const email = row.inviteEmail ?? row.name;

  async function remind() {
    setBusy(true);
    const result = await remindSupplier(row.id);
    setBusy(false);
    if (!result.ok) {
      const key = crewFailure(result.error);
      if (key === "status.step.remindLimit") setLimit(true);
      return toast.problem(text(key === "crewAgreements.turn" ? "common.error.generic" : key));
    }
    setLimit(true);
    toast.confirm(text("crewAgreements.invite.reminded", { email }));
    onChanged();
  }

  return (
    <div data-open-invite={row.id} className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        {open && (
          <Button loading={busy} disabled={limit} onClick={() => void remind()}>
            {text("crewAgreements.invite.remind")}
          </Button>
        )}
        <Button variant="ghost" onClick={() => setRevoking(true)}>
          {text("crewAgreements.invite.revoke")}
        </Button>
      </div>
      {limit && <p className="m-0 text-[13px] leading-5 text-text-muted">{text("status.step.remindLimit")}</p>}
      <ConfirmDialog
        open={revoking}
        onClose={() => setRevoking(false)}
        title={text("crewAgreements.invite.revoke")}
        body={email}
        confirmVerb={text("crewAgreements.invite.revoke")}
        variant="danger"
        onConfirm={async () => {
          const result = await endSupplier(row.id);
          setRevoking(false);
          if (!result.ok) return toast.problem(text(crewFailure(result.error)));
          toast.confirm(text("crewAgreements.invite.revoked", { email }));
          onChanged();
        }}
      />
    </div>
  );
}
