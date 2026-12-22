// Groep maken (E10 5): a name, unique within the company. A group is for the company itself.
import { type FormEvent, useState } from "react";
import "~/core/i18n/network";
import { useText } from "~/core/i18n/useText";
import { Button, Field, Modal, TextInput, useToast } from "~/core/ui";
import { createGroup } from "~/modules/network/network";

export function GroupDialog({ orgId, open, onClose, onSaved }: { orgId: string; open: boolean; onClose: () => void; onSaved: () => void }) {
  const text = useText();
  const toast = useToast();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);

  function close() {
    setName("");
    setError(undefined);
    onClose();
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const value = name.trim();
    if (!value) return setError(text("common.field.required"));
    setBusy(true);
    try {
      const result = await createGroup(orgId, value);
      if (result === "exists") return setError(text("network.group.exists"));
      toast.confirm(text("network.group.saved", { name: value }));
      close();
      onSaved();
    } catch {
      setError(text("common.error.generic"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal open={open} onClose={close} title={text("network.group.add")}>
      <form id="group" noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
        <Field label={text("network.group.name")} hint={text("network.group.note")} error={error}>
          <TextInput name="group" autoComplete="off" value={name} onChange={setName} />
        </Field>
        <div className="flex gap-2">
          <Button type="submit" variant="primary" loading={busy}>
            {text("common.save")}
          </Button>
          <Button variant="ghost" onClick={close}>
            {text("common.cancel")}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
