// Akkoord geven (J2 5, U.9e): the bar under the places with how many are chosen, and the window that gives the
// akkoord on zzp'ers and names of a supplier together. One call per zzp'er and one per name; one that fails does not
// stop the others. Afterwards: on how many places it went through, or per person why it could not, a lapsed yes with
// Vraag opnieuw bij Uitvragen, and the free dossiers that are used up with the link to Modules en abonnement. Dit keer
// niet and Laten weten have their own windows (LetKnowDialog). Never a price in the melding.
import { useState } from "react";
import "~/core/i18n/ask";
import { href } from "~/core/routing/paths";
import { useText } from "~/core/i18n/useText";
import { Button, InlineNotice, Modal, useToast } from "~/core/ui";
import { approve, approveErrorText, type CanEntry, type RunOutcome } from "~/modules/asks/approve";

export interface ApproveBarProps {
  count: number;
  onSubmit: () => void;
  onClear: () => void;
}

/** The bar under the places while there is a choice (J2 5). */
export function ApproveBar({ count, onSubmit, onClear }: ApproveBarProps) {
  const text = useText();
  if (count === 0) return null;
  return (
    <div
      data-approve-bar=""
      className="sticky bottom-4 z-10 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border-subtle bg-surface-raised px-4 py-3 shadow-md"
    >
      <span className="text-[14px] leading-5 font-medium tabular-nums">{text("ask.approve.bar", { count })}</span>
      <span className="flex items-center gap-2">
        <Button variant="ghost" size="sm" onClick={onClear}>
          {text("team.select.clear")}
        </Button>
        <Button variant="primary" size="sm" onClick={onSubmit}>
          {text("ask.approve.bar.submit")}
        </Button>
      </span>
    </div>
  );
}

/** Per person that did not go through: why, as a notice. */
export function RunFailures({ outcome }: { outcome: RunOutcome }) {
  const text = useText();
  return (
    <>
      {outcome.failed.map((f) => {
        const t = approveErrorText(f.error, f.name);
        const lapsed = f.error.code === "conflict" && f.error.reason === "lapsed";
        const modules = "modulesLink" in t && t.modulesLink === true;
        return (
          <InlineNotice
            key={f.key || "all"}
            variant="alert"
            title={f.name ? `${f.name}: ${text(t.key, t.values)}` : text(t.key, t.values)}
            body={lapsed ? text("ask.approve.error.lapsed.hint", { name: f.name }) : undefined}
            action={
              modules ? (
                <Button size="sm" href={href("settingsModules")}>
                  {text("common.error.cannotHire.link")}
                </Button>
              ) : undefined
            }
          />
        );
      })}
    </>
  );
}

export interface ApproveDialogProps {
  projectId: string;
  /** The entries to give the akkoord on; empty closes. */
  entries: CanEntry[];
  onClose: () => void;
  /** After a run, done or partly: refetch. */
  onDone: (outcome: RunOutcome) => void;
}

export function ApproveDialog({ projectId, entries, onClose, onDone }: ApproveDialogProps) {
  const text = useText();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [outcome, setOutcome] = useState<RunOutcome | null>(null);
  const close = () => {
    if (busy) return;
    setOutcome(null);
    onClose();
  };
  const submit = async () => {
    setBusy(true);
    const result = await approve(projectId, entries);
    setBusy(false);
    onDone(result);
    if (result.failed.length === 0) {
      toast.confirm(text("ask.approve.done", { count: result.done }));
      setOutcome(null);
      onClose();
    } else setOutcome(result);
  };
  const count = entries.length;
  return (
    <Modal
      open={count > 0}
      onClose={close}
      title={text("ask.approve.confirm.title", { count })}
      footer={
        outcome ? (
          <Button variant="primary" onClick={close}>
            {text("common.close")}
          </Button>
        ) : (
          <>
            <Button onClick={close} disabled={busy}>
              {text("common.cancel")}
            </Button>
            <Button variant="primary" loading={busy} onClick={() => void submit()}>
              {text("ask.approve.confirm.submit")}
            </Button>
          </>
        )
      }
    >
      <div data-approve-dialog="" className="flex flex-col gap-4">
        {!outcome && (
          <>
            <p className="m-0 text-[14px] leading-[22px]">{text("ask.approve.confirm.body")}</p>
            <ul className="m-0 flex list-none flex-col gap-1 p-0 text-[14px] leading-5">
              {[...new Set(entries.map((a) => a.name))].map((name) => (
                <li key={name} className="font-medium">
                  {name}
                </li>
              ))}
            </ul>
            <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("ask.approve.confirm.note")}</p>
          </>
        )}
        {outcome && (
          <div role="alert" data-approve-partly="" className="flex flex-col gap-3">
            {outcome.done > 0 && (
              <p className="m-0 text-[14px] leading-[22px]">{text("ask.approve.partly", { done: outcome.done, total: outcome.total })}</p>
            )}
            <RunFailures outcome={outcome} />
          </div>
        )}
      </div>
    </Modal>
  );
}
