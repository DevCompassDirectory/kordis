// De relatie beeindigen (E12 4, F9 6): a confirmation that says what changes. What is recorded stays. Without
// open it is a ghost button of its own (F9); with open it is only the confirmation, opened from Meer (E12).
import { useState } from "react";
import { useText } from "~/core/i18n/useText";
import { Button, ConfirmDialog, useToast } from "~/core/ui";
import { endConnection } from "~/modules/network/network";

export function EndConnection({
  connectionId,
  label,
  title,
  body,
  done,
  onEnded,
  open: shown,
  onClose,
}: {
  connectionId: string;
  label: string;
  title: string;
  body: string;
  done: string;
  onEnded: () => void;
  /** Opened from a menu: then there is no button. */
  open?: boolean;
  onClose?: () => void;
}) {
  const text = useText();
  const toast = useToast();
  const [own, setOwn] = useState(false);
  const controlled = shown !== undefined;
  const open = controlled ? shown : own;
  const close = () => (controlled ? onClose?.() : setOwn(false));
  return (
    <>
      {!controlled && (
        <Button variant="ghost" onClick={() => setOwn(true)}>
          {label}
        </Button>
      )}
      <ConfirmDialog
        open={open}
        onClose={close}
        title={title}
        body={body}
        confirmVerb={label}
        variant="danger"
        onConfirm={async () => {
          try {
            await endConnection(connectionId);
            toast.confirm(done);
            close();
            onEnded();
          } catch {
            toast.problem(text("common.error.generic"));
          }
        }}
      />
    </>
  );
}
