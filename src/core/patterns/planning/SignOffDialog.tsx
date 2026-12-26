import { useState } from "react";
import { useText } from "~/core/i18n/useText";
import { Button, Checkbox, InlineNotice, Modal } from "~/core/ui";
import { ShiftLine, type ShiftLineProps } from "./ShiftLine";

export interface SignOffDialogProps {
  open: boolean;
  onClose: () => void;
  /** Only shifts that have not begun. One shift: no choice, the title names it. */
  shifts: Array<{ id: string; line: ShiftLineProps }>;
  /** Through a crew supplier: the supplier chooses who takes over (job.signOff.crew). */
  body?: string;
  /** Throws or returns false when it did not go. */
  onConfirm: (ids: string[]) => Promise<boolean>;
}

/**
 * Afmelden, for one or more shifts (COMPONENTS 4.17). There is no field for a reason: Kordis keeps nothing about
 * health (ARCHITECTUUR 3.90).
 */
export function SignOffDialog({
  open,
  onClose,
  shifts,
  body,
  onConfirm,
}: SignOffDialogProps) {
  const text = useText();
  const [chosen, setChosen] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<"choose" | "failed" | null>(null);
  const one = shifts.length === 1 ? shifts[0] : null;

  async function confirm() {
    const ids = one ? [one.id] : chosen;
    if (ids.length === 0) return setError("choose");
    setBusy(true);
    setError(null);
    const done = await onConfirm(ids).catch(() => false);
    setBusy(false);
    if (!done) return setError("failed");
    setChosen([]);
    onClose();
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={
        one
          ? text("shift.signOff.title", { shift: one.line.name ?? "" })
          : text("shift.signOff.many.title")
      }
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            {text("common.cancel")}
          </Button>
          <Button
            variant="danger"
            loading={busy}
            onClick={() => void confirm()}
          >
            {text("shift.signOff.confirm")}
          </Button>
        </>
      }
    >
      <div data-sign-off className="flex flex-col gap-4">
        <p className="m-0 text-[15px] leading-6">
          {body ?? text("shift.signOff.body")}
        </p>
        {one ? (
          <ShiftLine {...one.line} />
        ) : (
          <>
            <p className="m-0 text-[14px] leading-[21px] text-text-secondary">
              {text("shift.signOff.choose")}
            </p>
            <ul className="m-0 flex list-none flex-col gap-2 p-0">
              {shifts.map((s) => (
                <li key={s.id}>
                  <Checkbox
                    name={`sign-off-${s.id}`}
                    checked={chosen.includes(s.id)}
                    onChange={(value) =>
                      setChosen((list) =>
                        value
                          ? [...list, s.id]
                          : list.filter((id) => id !== s.id),
                      )
                    }
                  >
                    <ShiftLine {...s.line} />
                  </Checkbox>
                </li>
              ))}
            </ul>
          </>
        )}
        {error && (
          <div role="alert">
            <InlineNotice
              variant="alert"
              title={text(
                error === "choose"
                  ? "shift.signOff.choose.error"
                  : "common.error.generic",
              )}
            />
          </div>
        )}
      </div>
    </Modal>
  );
}
