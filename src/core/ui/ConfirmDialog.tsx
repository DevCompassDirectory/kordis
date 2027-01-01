import { type ReactNode, useState } from "react";
import { useText } from "~/core/i18n/useText";
import { Button } from "./Button";
import { Field } from "./Field";
import { InlineNotice } from "./InlineNotice";
import { Modal } from "./Modal";
import { TextInput } from "./TextInput";

export interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  /** A question with the verb: Dossier vastleggen? */
  title: string;
  body: ReactNode;
  /** The verb of the title, on the button: Vastleggen, never Bevestigen or OK (KORDIS-DESIGN 4.9). */
  confirmVerb: string;
  variant?: "default" | "danger";
  /**
   * For what cannot be undone and has a name, such as a project: the handling stays off until the name is typed,
   * Typ Festival Zuid om te bevestigen (O.10).
   */
  confirmText?: string;
  /** The handling stays off while something else must happen first; the body says what. */
  disabled?: boolean;
  onConfirm: () => Promise<void>;
}

/**
 * The confirmation of something that cannot be undone. While it runs both buttons wait. If it fails,
 * the dialog stays open and says so inside (COMPONENTS 6.2); on success it closes.
 */
export function ConfirmDialog({
  open,
  onClose,
  title,
  body,
  confirmVerb,
  variant = "default",
  confirmText,
  disabled = false,
  onConfirm,
}: ConfirmDialogProps) {
  const t = useText();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [typed, setTyped] = useState("");
  const matches = !confirmText || typed.trim() === confirmText.trim();

  // A failure is shown until the dialog closes, so it opens clean the next time.
  const close = () => {
    setFailed(false);
    setTyped("");
    onClose();
  };

  const confirm = async () => {
    setBusy(true);
    setFailed(false);
    try {
      await onConfirm();
      close();
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={() => {
        if (!busy) close();
      }}
      title={title}
      footer={
        <>
          <Button onClick={close} disabled={busy}>
            {t("common.cancel")}
          </Button>
          <Button
            variant={variant === "danger" ? "danger" : "primary"}
            loading={busy}
            disabled={!matches || disabled}
            onClick={() => void confirm()}
          >
            {confirmVerb}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <div>{body}</div>
        {confirmText && (
          <Field label={t("common.confirm.type", { name: confirmText })}>
            <TextInput
              name="confirm-text"
              value={typed}
              onChange={setTyped}
              autoComplete="off"
            />
          </Field>
        )}
        {failed && (
          <div role="alert">
            <InlineNotice variant="alert" title={t("common.error.generic")} />
          </div>
        )}
      </div>
    </Modal>
  );
}
