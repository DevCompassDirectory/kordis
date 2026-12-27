// Bevestigen of Alle voorkeuren bevestigen (J12 5, U.6). One preference that can not, or of whom Kordis does not know,
// is confirmed only with that line in view; Kordis stops no one. All of them: someone in service goes on at once, for
// each zzp'er Persoon inhuren opens after it, one after another.
import "~/core/i18n/crewAsk";
import { useText } from "~/core/i18n/useText";
import { ConfirmDialog } from "~/core/ui";
import type { Preferred } from "~/modules/crew/crewRequests";

export type ConfirmPreferred = { kind: "one"; preferred: Preferred; slotIds: string[] } | { kind: "all"; count: number };

export interface ConfirmPreferredDialogProps {
  confirm: ConfirmPreferred | null;
  onClose: () => void;
  onConfirm: (confirm: ConfirmPreferred) => Promise<void>;
}

export function ConfirmPreferredDialog({ confirm, onClose, onConfirm }: ConfirmPreferredDialogProps) {
  const text = useText();
  if (!confirm) return <ConfirmDialog open={false} onClose={onClose} title="" body="" confirmVerb="" onConfirm={async () => undefined} />;
  const name = confirm.kind === "one" ? confirm.preferred.name : "";
  return (
    <ConfirmDialog
      open
      onClose={onClose}
      title={confirm.kind === "all" ? text("crewAsk.preferred.confirmAll.title", { count: confirm.count }) : text("crewAsk.preferred.confirm")}
      body={
        confirm.kind === "all"
          ? text("crewAsk.preferred.confirmAll.body")
          : confirm.preferred.answer === "busy"
            ? text("crewAsk.preferred.busy", { name })
            : text("crewAsk.preferred.unknown", { name })
      }
      confirmVerb={confirm.kind === "all" ? text("crewAsk.preferred.confirmAll.confirm") : text("crewAsk.preferred.confirm")}
      onConfirm={() => onConfirm(confirm)}
    />
  );
}
