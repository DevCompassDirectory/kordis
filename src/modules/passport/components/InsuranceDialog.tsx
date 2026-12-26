// Adding an insurance (F1 4): kind, insurer, policy number, insured amount, expiry and the policy sheet.
// The file goes into the folder of the company.
import { useState } from "react";
import "~/core/i18n/passport";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { UploadField } from "~/core/patterns";
import {
  AmountInput,
  Button,
  DateInput,
  Field,
  InlineNotice,
  Modal,
  TextInput,
} from "~/core/ui";
import {
  addInsurance,
  UploadError,
  uploadFile,
} from "~/modules/passport/passport";

export interface InsuranceDialogProps {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  orgId: string;
}

export function InsuranceDialog({
  open,
  onClose,
  onSaved,
  orgId,
}: InsuranceDialogProps) {
  const text = useText();
  const [kind, setKind] = useState("");
  const [insurer, setInsurer] = useState("");
  const [policy, setPolicy] = useState("");
  const [amount, setAmount] = useState<number | null>(null);
  const [validUntil, setValidUntil] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [problems, setProblems] = useState<{
    kind?: string;
    file?: string;
    save?: string;
  }>({});

  async function save() {
    const found = {
      kind:
        kind.trim() === "" ? text("passport.insurance.kind.error") : undefined,
      file: file ? undefined : text("passport.certificate.file.error"),
    };
    setProblems(found);
    if (found.kind || found.file || !file) return;
    setBusy(true);
    try {
      const filePath = await uploadFile("insurances", orgId, file);
      await addInsurance({
        orgId,
        kind: kind.trim(),
        insurer: insurer.trim() || null,
        policyNumber: policy.trim() || null,
        amountCents: amount,
        validUntil,
        filePath,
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

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={text("passport.insurance.add")}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {text("common.cancel")}
          </Button>
          <Button variant="primary" loading={busy} onClick={() => void save()}>
            {text("passport.insurance.save")}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4" data-form="insurance">
        <Field label={text("passport.insurance.kind")} error={problems.kind}>
          <TextInput name="kind" value={kind} onChange={setKind} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={text("passport.insurance.insurer")} optional>
            <TextInput name="insurer" value={insurer} onChange={setInsurer} />
          </Field>
          <Field label={text("passport.insurance.policy")} optional>
            <TextInput name="policy" value={policy} onChange={setPolicy} />
          </Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={text("passport.insurance.amount")} optional>
            <AmountInput name="amount" value={amount} onChange={setAmount} />
          </Field>
          <Field label={text("passport.insurance.expiresOn")} optional>
            <DateInput
              name="validUntil"
              value={validUntil}
              onChange={setValidUntil}
            />
          </Field>
        </div>
        <UploadField
          label={text("passport.insurance.file")}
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
