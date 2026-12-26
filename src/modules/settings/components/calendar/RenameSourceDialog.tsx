// Naam wijzigen (H6 10): at once, the name is only for him. Through set_calendar_source with p_counts null.
import { type FormEvent, useState } from "react";
import "~/core/i18n/calendar";
import { useText } from "~/core/i18n/useText";
import { Button, Field, Modal, TextInput } from "~/core/ui";
import { renameSource } from "~/modules/settings/calendarSources";

export function RenameSourceDialog({
  source,
  onClose,
  onRenamed,
}: {
  source: { id: string; name: string };
  onClose: () => void;
  onRenamed: () => void;
}) {
  const text = useText();
  const [name, setName] = useState(source.name);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) return setError(text("calendar.source.name.error"));
    setBusy(true);
    setError(null);
    try {
      const result = await renameSource(source.id, name);
      if (result.code === "ok") return onRenamed();
      setError(
        text(
          result.code === "invalid"
            ? "calendar.source.name.error"
            : "common.error.notFound",
        ),
      );
    } catch {
      setError(text("common.error.generic"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={text("calendar.source.rename")}
      footer={
        <>
          <Button onClick={onClose}>{text("common.cancel")}</Button>
          <Button
            variant="primary"
            loading={busy}
            type="submit"
            form="rename-calendar-source"
          >
            {text("common.save")}
          </Button>
        </>
      }
    >
      <form
        id="rename-calendar-source"
        noValidate
        onSubmit={(event) => void submit(event)}
      >
        <Field
          label={text("calendar.source.name")}
          hint={text("calendar.source.name.hint")}
          error={error ?? undefined}
        >
          <TextInput
            name="calendar-name"
            autoComplete="off"
            value={name}
            onChange={setName}
          />
        </Field>
      </form>
    </Modal>
  );
}
