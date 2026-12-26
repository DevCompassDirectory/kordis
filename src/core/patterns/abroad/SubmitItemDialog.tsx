// Indienen or Is geregeld for an item abroad (E4.3 4, F4): an optional or required file and a reference.
// The page says how it is submitted (submitCountryItem in core/data). The zzp'er must add proof; the
// company may.
import { useState } from "react";
import "~/core/i18n/abroad";
import "~/core/i18n/upload";
import type { CountryItem } from "~/core/status/abroad";
import { formatDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import {
  Button,
  Field,
  FileDropzone,
  Modal,
  TextInput,
  useToast,
} from "~/core/ui";

/** Is geregeld, with an optional file and reference (E4.3 4). The company marks only its own items. */
export function SubmitItemDialog({
  item,
  submit: send,
  title,
  requireFile = false,
  onClose,
  onDone,
}: {
  item: CountryItem;
  submit: (
    file: File | null,
    reference: string,
  ) => Promise<{ ok: true } | { ok: false; error: { code: string } }>;
  title?: string;
  requireFile?: boolean;
  onClose: () => void;
  onDone: () => void;
}) {
  const text = useText();
  const toast = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [reference, setReference] = useState("");
  const [fileError, setFileError] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (requireFile && !file) return setFileError(true);
    setBusy(true);
    const result = await send(file, reference);
    setBusy(false);
    if (!result.ok) {
      if (result.error.code === "invalid_input") return setFileError(true);
      return toast.problem(text("common.state.failed.title"));
    }
    onDone();
    onClose();
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={title ?? item.name}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            {text("common.cancel")}
          </Button>
          <Button loading={busy} onClick={() => void submit()}>
            {requireFile
              ? text("job.abroad.submit")
              : text("abroad.own.markDone")}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        {item.dueOn && (
          <p className="m-0 text-[14px] text-text-secondary">
            {text("status.foreign.to_submit", { date: formatDay(item.dueOn) })}
          </p>
        )}
        <Field
          label={text("abroad.own.file")}
          optional={!requireFile}
          error={fileError ? text("upload.failed.type") : undefined}
        >
          <FileDropzone
            chooseLabel={file ? text("upload.replace") : text("upload.choose")}
            dropLabel={text("upload.drop")}
            formatsLabel={text("upload.formats")}
            accept={["application/pdf", "image/jpeg", "image/png"]}
            maxBytes={10 * 1024 * 1024}
            disabled={busy}
            invalid={fileError}
            onReject={() => setFileError(true)}
            onSelect={(chosen) => {
              setFile(chosen);
              setFileError(false);
            }}
          />
          {file && (
            <p className="m-0 mt-2 text-[13px] text-text-secondary">
              {text("upload.done")}
            </p>
          )}
        </Field>
        <Field label={text("job.abroad.reference")} optional>
          <TextInput
            name={`abroad-reference-${item.itemId}`}
            value={reference}
            onChange={setReference}
          />
        </Field>
      </div>
    </Modal>
  );
}
