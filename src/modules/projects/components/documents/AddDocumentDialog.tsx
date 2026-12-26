// Document toevoegen (E4.2 4): a name, the pdf, and ter informatie or everyone signs. The note on gezag
// stands at the choice: a document that tells a zzp'er how to do his work does not belong here.
import { useState } from "react";
import "~/core/i18n/upload";
import { useText } from "~/core/i18n/useText";
import {
  Button,
  ChoiceGroup,
  Field,
  FileDropzone,
  InlineNotice,
  Modal,
  TextInput,
  useToast,
} from "~/core/ui";
import {
  addProjectDocument,
  documentMaxBytes,
} from "~/modules/projects/documents";

type Mode = "info" | "sign";

export function AddDocumentDialog({
  orgId,
  projectId,
  onClose,
  onDone,
}: {
  orgId: string;
  projectId: string;
  onClose: () => void;
  onDone: () => void;
}) {
  const text = useText();
  const toast = useToast();
  const [name, setName] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [mode, setMode] = useState<Mode>("sign");
  const [errors, setErrors] = useState<{ name?: boolean; file?: boolean }>({});
  const [busy, setBusy] = useState(false);

  async function submit() {
    const missing = { name: !name.trim(), file: !file };
    if (missing.name || missing.file) return setErrors(missing);
    setBusy(true);
    const result = await addProjectDocument({
      orgId,
      projectId,
      title: name,
      file: file!,
      sign: mode === "sign",
    });
    setBusy(false);
    if (!result.ok) {
      if (result.error.code === "invalid_input")
        return setErrors(
          result.error.field === "name" ? { name: true } : { file: true },
        );
      return toast.problem(text("common.state.failed.title"));
    }
    toast.confirm(
      mode === "sign"
        ? text("projectDocs.added", { count: result.data.requested })
        : text("projectDocs.addedInfo"),
    );
    onDone();
    onClose();
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={text("projectDocs.form.title")}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            {text("common.cancel")}
          </Button>
          <Button loading={busy} onClick={() => void submit()}>
            {text("projectDocs.form.submit")}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <Field
          label={text("projectDocs.form.name")}
          error={errors.name ? text("projectDocs.form.error.name") : undefined}
        >
          <TextInput
            name="project-document-name"
            value={name}
            onChange={(value) => {
              setName(value);
              if (value.trim()) setErrors((e) => ({ ...e, name: false }));
            }}
          />
        </Field>
        <Field
          label={text("projectDocs.form.file")}
          error={errors.file ? text("projectDocs.form.error.file") : undefined}
        >
          <FileDropzone
            chooseLabel={file ? text("upload.replace") : text("upload.choose")}
            dropLabel={text("upload.drop")}
            formatsLabel={text("projectDocs.form.formats")}
            accept={["application/pdf"]}
            maxBytes={documentMaxBytes}
            disabled={busy}
            invalid={Boolean(errors.file)}
            onReject={() => setErrors((e) => ({ ...e, file: true }))}
            onSelect={(chosen) => {
              setFile(chosen);
              setErrors((e) => ({ ...e, file: false }));
            }}
          />
          {file && (
            <p className="m-0 mt-2 text-[13px] text-text-secondary">
              {text("upload.done")}
            </p>
          )}
        </Field>
        <ChoiceGroup<Mode>
          name="project-document-mode"
          value={mode}
          onChange={setMode}
          options={[
            {
              value: "sign",
              label: text("projectDocs.form.mode.sign"),
              description: text("projectDocs.form.later"),
            },
            { value: "info", label: text("projectDocs.form.mode.info") },
          ]}
        />
        <InlineNotice variant="neutral" title={text("projectDocs.form.note")} />
      </div>
    </Modal>
  );
}
