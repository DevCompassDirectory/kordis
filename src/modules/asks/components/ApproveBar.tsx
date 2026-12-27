// Akkoord geven (J2 5, U.7): the bar under the places with how many are chosen, and the window that gives the
// akkoord. One call per zzp'er; one that fails does not stop the others. Afterwards: how many jobs stand ready, or
// Akkoord op {done} van {total} plekken with per person why it could not, a lapsed yes with Vraag opnieuw bij
// Uitvragen, and the free dossiers that are used up with the link to Modules en abonnement. Dit keer niet has its own
// window. Never a price in the melding.
import { useState } from "react";
import "~/core/i18n/ask";
import { href } from "~/core/routing/paths";
import { useText } from "~/core/i18n/useText";
import { Button, InlineNotice, Modal, useToast } from "~/core/ui";
import {
  approve,
  approveErrorText,
  type ApproveOutcome,
  notThisTime,
  type Provisional,
} from "~/modules/asks/approve";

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
      <span className="text-[14px] leading-5 font-medium tabular-nums">
        {text("ask.approve.bar", { count })}
      </span>
      <span className="flex items-center gap-2">
        <Button variant="ghost" size="sm" onClick={onClear}>
          {text("common.cancel")}
        </Button>
        <Button variant="primary" size="sm" onClick={onSubmit}>
          {text("ask.approve.bar.submit")}
        </Button>
      </span>
    </div>
  );
}

export interface ApproveDialogProps {
  projectId: string;
  /** The places to give the akkoord on; empty closes. */
  answers: Provisional[];
  onClose: () => void;
  /** After a run, done or partly: refetch. */
  onDone: (outcome: ApproveOutcome) => void;
}

export function ApproveDialog({ projectId, answers, onClose, onDone }: ApproveDialogProps) {
  const text = useText();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [outcome, setOutcome] = useState<ApproveOutcome | null>(null);
  const open = answers.length > 0;
  const close = () => {
    if (busy) return;
    setOutcome(null);
    onClose();
  };
  const run = async () => {
    setBusy(true);
    try {
      const result = await approve(projectId, answers);
      onDone(result);
      if (result.failed.length === 0) {
        toast.confirm(text("ask.approve.done", { count: result.done }));
        setOutcome(null);
        onClose();
      } else {
        setOutcome(result);
      }
    } catch {
      setOutcome({ done: 0, total: answers.length, failed: [{ recipientId: "", name: "", error: { code: "unavailable" } }], lapsed: [] });
    } finally {
      setBusy(false);
    }
  };
  const count = answers.length;
  return (
    <Modal
      open={open}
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
            <Button variant="primary" loading={busy} onClick={() => void run()}>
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
              {[...new Set(answers.map((a) => a.name))].map((name) => (
                <li key={name} className="font-medium">
                  {name}
                </li>
              ))}
            </ul>
          </>
        )}
        {outcome && (
          <div role="alert" data-approve-partly="" className="flex flex-col gap-3">
            {outcome.done > 0 && (
              <p className="m-0 text-[14px] leading-[22px]">
                {text("ask.approve.partly", { done: outcome.done, total: outcome.total })}
              </p>
            )}
            {outcome.failed.map((f) => {
              const t = approveErrorText(f.error, f.name);
              const lapsed = f.error.code === "conflict" && f.error.reason === "lapsed";
              const modules = "modulesLink" in t && t.modulesLink === true;
              return (
                <InlineNotice
                  key={f.recipientId || "all"}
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
          </div>
        )}
      </div>
    </Modal>
  );
}

export interface NotThisTimeDialogProps {
  projectId: string;
  /** The yes answers of one person to say Dit keer niet to; empty closes. */
  answers: Provisional[];
  onClose: () => void;
  onDone: () => void;
}

export function NotThisTimeDialog({ projectId, answers, onClose, onDone }: NotThisTimeDialogProps) {
  const text = useText();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  const name = answers[0]?.name ?? "";
  const close = () => {
    if (busy) return;
    setFailed(null);
    onClose();
  };
  const run = async () => {
    setBusy(true);
    setFailed(null);
    const res = await notThisTime(projectId, answers).catch(() => null);
    setBusy(false);
    if (res?.ok) {
      toast.confirm(text("ask.approve.notThisTime.done", { name }));
      onDone();
      onClose();
      return;
    }
    const t = approveErrorText(res && !res.ok ? res.error : null, name);
    setFailed(text(t.key, t.values));
  };
  return (
    <Modal
      open={answers.length > 0}
      onClose={close}
      title={text("ask.approve.notThisTime.title", { name })}
      footer={
        <>
          <Button onClick={close} disabled={busy}>
            {text("common.cancel")}
          </Button>
          <Button variant="danger" loading={busy} onClick={() => void run()}>
            {text("ask.approve.notThisTime.confirm")}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <p className="m-0 text-[14px] leading-[22px]">{text("ask.approve.notThisTime.body", { name })}</p>
        {failed && (
          <div role="alert">
            <InlineNotice variant="alert" title={failed} />
          </div>
        )}
      </div>
    </Modal>
  );
}
