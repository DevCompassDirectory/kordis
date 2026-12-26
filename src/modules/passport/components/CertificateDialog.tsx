// Adding or renewing a certificate (F1 4, ARCHITECTUUR 3.57). A kind from the list or Anders with an own
// name, who issued it, the number, the dates and the file. The file goes up first; what was typed stays
// when something fails.
import { useState } from "react";
import "~/core/i18n/passport";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { UploadField } from "~/core/patterns";
import {
  Button,
  Checkbox,
  DateInput,
  Field,
  InlineNotice,
  Modal,
  Select,
  TextInput,
} from "~/core/ui";
import {
  addCertificate,
  type Certificate,
  type CertificateType,
  UploadError,
  uploadFile,
} from "~/modules/passport/passport";

export interface CertificateDialogProps {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  profileId: string;
  types: CertificateType[];
  /** Renewing: the certificate that goes to the archive. */
  renewing?: Certificate;
}

interface Problems {
  type?: string;
  otherName?: string;
  expiresOn?: string;
  file?: string;
  save?: string;
}

/** The expiry a kind usually has, from the day of issue or today; empty when the kind has none. */
export function typicalExpiry(
  type: CertificateType | undefined,
  issuedOn: string | null,
  today: string,
): string | null {
  if (!type?.typicalValidityMonths) return null;
  const from = new Date(`${issuedOn ?? today}T00:00:00Z`);
  from.setUTCMonth(from.getUTCMonth() + type.typicalValidityMonths);
  return from.toISOString().slice(0, 10);
}

export function CertificateDialog({
  open,
  onClose,
  onSaved,
  profileId,
  types,
  renewing,
}: CertificateDialogProps) {
  const text = useText();
  const [typeKey, setTypeKey] = useState<string | null>(
    renewing?.typeKey ?? null,
  );
  const [otherName, setOtherName] = useState(renewing?.customName ?? "");
  const [issuer, setIssuer] = useState(renewing?.issuer ?? "");
  const [number, setNumber] = useState("");
  const [issuedOn, setIssuedOn] = useState<string | null>(null);
  const [validUntil, setValidUntil] = useState<string | null>(null);
  const [prefilled, setPrefilled] = useState(false);
  const [noExpiry, setNoExpiry] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [problems, setProblems] = useState<Problems>({});
  const isOther = typeKey === "other";

  function chooseType(key: string) {
    setTypeKey(key);
    const suggested = typicalExpiry(
      types.find((t) => t.key === key),
      issuedOn,
      new Date().toISOString().slice(0, 10),
    );
    if (suggested && (validUntil === null || prefilled)) {
      setValidUntil(suggested);
      setPrefilled(true);
    }
  }

  async function save() {
    const found: Problems = {};
    if (!typeKey) found.type = text("passport.certificate.chooseType");
    if (isOther && otherName.trim() === "")
      found.otherName = text("passport.certificate.otherName.error");
    if (!noExpiry && !validUntil)
      found.expiresOn = text("passport.certificate.expiresOn.error");
    if (!file) found.file = text("passport.certificate.file.error");
    setProblems(found);
    if (Object.keys(found).length > 0 || !typeKey || !file) return;
    setBusy(true);
    try {
      const filePath = await uploadFile("certificates", profileId, file);
      await addCertificate({
        typeKey,
        customName: isOther ? otherName.trim() : null,
        issuer: issuer.trim() || null,
        number: number.trim() || null,
        issuedOn,
        validUntil: noExpiry ? null : validUntil,
        filePath,
        replaces: renewing?.id,
      });
      onSaved();
    } catch (error) {
      const key: TextKey =
        error instanceof UploadError
          ? error.reason === "connection"
            ? "upload.failed.connection"
            : "passport.upload.failed"
          : "common.error.generic";
      setProblems({ save: text(key) });
    } finally {
      setBusy(false);
    }
  }

  const options = types.map((t) => ({
    value: t.key,
    label: t.key === "other" ? text("passport.certificate.type.other") : t.name,
    group: text(`passport.group.${t.group}`),
  }));
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={text(
        renewing
          ? "passport.certificate.renew.title"
          : "passport.certificate.form.title",
      )}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {text("common.cancel")}
          </Button>
          <Button variant="primary" loading={busy} onClick={() => void save()}>
            {text("passport.certificate.save")}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4" data-form="certificate">
        {renewing && (
          <p className="m-0 text-[14px] text-text-secondary">
            {text("passport.certificate.renew.note")}
          </p>
        )}
        <Field label={text("passport.certificate.type")} error={problems.type}>
          <Select
            name="type"
            value={typeKey}
            onChange={chooseType}
            options={options}
          />
        </Field>
        {isOther && (
          <Field
            label={text("passport.certificate.type.otherName")}
            hint={text("passport.certificate.type.otherNote")}
            error={problems.otherName}
          >
            <TextInput
              name="otherName"
              value={otherName}
              onChange={setOtherName}
            />
          </Field>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={text("passport.certificate.issuer")} optional>
            <TextInput name="issuer" value={issuer} onChange={setIssuer} />
          </Field>
          <Field label={text("passport.certificate.number")} optional>
            <TextInput name="number" value={number} onChange={setNumber} />
          </Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={text("passport.certificate.issuedOn")} optional>
            <DateInput
              name="issuedOn"
              value={issuedOn}
              onChange={setIssuedOn}
            />
          </Field>
          {!noExpiry && (
            <Field
              label={text("passport.certificate.expiresOn")}
              hint={
                prefilled
                  ? text("passport.certificate.expiresOn.hint")
                  : undefined
              }
              error={problems.expiresOn}
            >
              <DateInput
                name="validUntil"
                value={validUntil}
                onChange={(value) => {
                  setValidUntil(value);
                  setPrefilled(false);
                }}
              />
            </Field>
          )}
        </div>
        <Checkbox name="noExpiry" checked={noExpiry} onChange={setNoExpiry}>
          {text("passport.certificate.noExpiry")}
        </Checkbox>
        <UploadField
          label={text("passport.certificate.file")}
          reason={{ kind: "passport" }}
          uploading={busy}
          error={problems.file}
          onSelect={setFile}
        />
        {file && !problems.file && (
          <p className="m-0 text-[13px] text-text-secondary">
            {text("upload.done")}
          </p>
        )}
        {problems.save && (
          <InlineNotice variant="alert" title={problems.save} />
        )}
      </div>
    </Modal>
  );
}
