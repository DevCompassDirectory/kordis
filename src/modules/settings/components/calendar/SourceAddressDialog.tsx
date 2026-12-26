// Agenda toevoegen and Adres vervangen (H6 10): a name and an address, or only a new address. Kordis fetches the
// calendar once and says whether it works; when it does not, it says why and nothing is kept. The address field
// starts empty every time: Kordis never shows an address again, also not the one it has (calendar.source.hidden).
import { type FormEvent, useState } from "react";
import "~/core/i18n/calendar";
import { useText } from "~/core/i18n/useText";
import { Button, Field, InlineNotice, Modal, TextInput } from "~/core/ui";
import {
  saveCalendarSource,
  saveErrorKey,
} from "~/modules/settings/calendarSources";

export interface SourceAddressDialogProps {
  open: boolean;
  onClose: () => void;
  /** Replacing the address of this calendar; without it a new calendar is added. */
  replacing?: { id: string; name: string } | null;
  onSaved: (sourceId: string) => void;
}

export function SourceAddressDialog({
  open,
  onClose,
  replacing = null,
  onSaved,
}: SourceAddressDialogProps) {
  const text = useText();
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [errors, setErrors] = useState<{ name?: string; address?: string }>({});
  const [failed, setFailed] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const formId = replacing ? "replace-calendar-source" : "add-calendar-source";

  function close() {
    setName("");
    setAddress("");
    setErrors({});
    setFailed(null);
    onClose();
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const next = {
      name:
        !replacing && !name.trim()
          ? text("calendar.source.name.error")
          : undefined,
      address: !address.trim()
        ? text("calendar.source.address.error")
        : undefined,
    };
    setErrors(next);
    setFailed(null);
    if (next.name || next.address) return;
    setBusy(true);
    const result = await saveCalendarSource(
      replacing
        ? { sourceId: replacing.id, address }
        : { sourceId: null, name, address },
    );
    setBusy(false);
    if (result.ok) {
      setName("");
      setAddress("");
      onSaved(result.data.sourceId);
      return;
    }
    // The address stays in the field, so he can correct it; it was not kept anywhere.
    const error = result.error as {
      code: string;
      reason?: string;
      minutes?: number;
    };
    setFailed(
      error.code === "rate_limited" && error.minutes
        ? text("common.error.tooMany", { minutes: error.minutes })
        : text(saveErrorKey(error)),
    );
  }

  return (
    <Modal
      open={open}
      onClose={close}
      title={
        replacing
          ? text("calendar.source.replace.title", { name: replacing.name })
          : text("calendar.source.add.title")
      }
      footer={
        <>
          <Button onClick={close}>{text("common.cancel")}</Button>
          <Button variant="primary" loading={busy} type="submit" form={formId}>
            {text(
              replacing
                ? "calendar.source.replace.submit"
                : "calendar.source.add.submit",
            )}
          </Button>
        </>
      }
    >
      <form
        id={formId}
        noValidate
        onSubmit={(event) => void submit(event)}
        className="flex flex-col gap-4"
      >
        {replacing && (
          <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
            {text("calendar.source.replace.body")}
          </p>
        )}
        {!replacing && (
          <Field
            label={text("calendar.source.name")}
            hint={text("calendar.source.name.hint")}
            error={errors.name}
          >
            <TextInput
              name="calendar-name"
              autoComplete="off"
              value={name}
              onChange={setName}
            />
          </Field>
        )}
        <Field
          label={text("calendar.source.address")}
          hint={text("calendar.source.address.hint")}
          error={errors.address}
        >
          <TextInput
            name="calendar-address"
            autoComplete="off"
            value={address}
            onChange={setAddress}
          />
        </Field>
        <p
          data-calendar-checking=""
          aria-live="polite"
          className="m-0 text-[13px] leading-5 text-text-secondary"
        >
          {text("calendar.source.add.checking")}
        </p>
        {failed && (
          <div role="alert">
            <InlineNotice
              variant="alert"
              title={failed}
              body={text("calendar.source.error.nothingSaved")}
            />
          </div>
        )}
      </form>
    </Modal>
  );
}
