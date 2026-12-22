// De relatie beeindigen (E12 8, F9 6): a confirmation that says what changes. What is recorded stays.
import { useState } from "react";
import { useText } from "~/core/i18n/useText";
import { Button, ConfirmDialog, useToast } from "~/core/ui";
import { endConnection } from "~/modules/network/network";

export function EndConnection({ connectionId, label, title, body, done, onEnded }: { connectionId: string; label: string; title: string; body: string; done: string; onEnded: () => void }) {
  const text = useText();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="ghost" onClick={() => setOpen(true)}>
        {label}
      </Button>
      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        title={title}
        body={body}
        confirmVerb={label}
        variant="danger"
        onConfirm={async () => {
          try {
            await endConnection(connectionId);
            toast.confirm(done);
            setOpen(false);
            onEnded();
          } catch {
            toast.problem(text("common.error.generic"));
          }
        }}
      />
    </>
  );
}
